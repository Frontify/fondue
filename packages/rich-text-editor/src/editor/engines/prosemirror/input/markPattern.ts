/* (c) Copyright Frontify Ltd., all rights reserved. */

import { closeHistory, undo } from 'prosemirror-history';
import { type InputRule } from 'prosemirror-inputrules';
import { type Mark as PmMark, type MarkType as PmMarkType, type Node as PmNode, type Schema } from 'prosemirror-model';
import { type EditorState, Plugin, PluginKey, type Plugin as PmPlugin, type Transaction } from 'prosemirror-state';

import { INLINE_PLACEHOLDER, type PluginRegistry, type RteMarkPatternTrim, WORD_START_CONTEXT } from '#/core';

import { valueAttrsFor } from '../schema/documentConversion';

import {
    isInExcludedMark,
    type RuleContext,
    type RuleHandler,
    type RuleOfKind,
    ruleContext,
    toInputRule,
    withoutStateFlags,
} from './ruleContext';

const count = (text: string, character: string): number => text.split(character).length - 1;

const endsInUnbalancedBracket = (text: string, pairs: RteMarkPatternTrim['pairs']): boolean => {
    const closing = text.slice(-1);
    const opening = pairs[closing];
    if (opening === undefined) {
        return false;
    }
    return count(text, closing) > count(text, opening);
};

const trailingPunctuation = ({ punctuation }: RteMarkPatternTrim): RegExp =>
    new RegExp(`(?:${punctuation.source})$`, withoutStateFlags(punctuation));

/** A closing bracket is dropped only while the token holds no opening one for it. */
export const trimTrailingPunctuation = (token: string, trim: RteMarkPatternTrim): string => {
    const trailing = trailingPunctuation(trim);
    let trimmed = token;
    for (;;) {
        let next = trimmed.replace(trailing, '');
        if (endsInUnbalancedBracket(next, trim.pairs)) {
            next = next.slice(0, -1);
        }
        if (next === trimmed) {
            return trimmed;
        }
        trimmed = next;
    }
};

/** `WORD_START_CONTEXT` with brackets escaped, so it compiles under the `v` flag. */
const WORD_START_CLASS_BODY = WORD_START_CONTEXT.replaceAll(/[([{]/g, String.raw`\$&`);

const TOKEN_OPENERS = `${WORD_START_CLASS_BODY}${INLINE_PLACEHOLDER}`;

/** How much text before the caret a rule reads, as the engine's input rules do. */
const MAX_MATCH = 500;

/** The range a token covers, and the mark it gets. */
type MarkRange = { from: number; to: number; mark: PmMark };

type MarkPatternMatcher = {
    markType: PmMarkType;
    pattern: RegExp;
    /** The range to mark and the mark, or null when the token is no match, already carries a mark, or the rule refuses it. */
    find: (doc: PmNode, match: RegExpMatchArray, start: number) => MarkRange | null;
};

/**
 * What typing a space and pressing Enter share: the pattern that finds a token
 * before the caret, and where it sits once found. The pattern ends in the
 * terminator being typed, which is not in the document yet. An inline element
 * ends a token as whitespace does.
 */
const markPatternMatcher = (rule: RuleOfKind<'markPattern'>, context: RuleContext): MarkPatternMatcher | null => {
    const markType = context.schema.marks[rule.mark];
    if (!markType) {
        return null;
    }
    const flags = withoutStateFlags(rule.pattern);
    const token = new RegExp(`^(?:${rule.pattern.source})$`, flags);
    const pattern = new RegExp(String.raw`(?:^|[${TOKEN_OPENERS}])((?:${rule.pattern.source}))\s$`, flags);

    const find = (doc: PmNode, match: RegExpMatchArray, start: number): MarkRange | null => {
        // A token pattern may match across an inline element: only what follows the last one counts.
        const typed = match[1]?.split(INLINE_PLACEHOLDER).pop();
        if (!typed) {
            return null;
        }
        let trimmed = typed;
        if (rule.trim !== undefined) {
            trimmed = trimTrailingPunctuation(typed, rule.trim);
        }
        if (!token.test(trimmed)) {
            return null;
        }
        // The match is the token plus the terminator, and maybe the whitespace before the token.
        const from = start + (match[0].length - 1 - typed.length);
        const to = from + trimmed.length;
        if ([markType, ...context.excludedMarks].some((type) => doc.rangeHasMark(from, to, type))) {
            return null;
        }
        const value = rule.value(trimmed);
        if (value === null) {
            return null;
        }
        return { from, to, mark: markType.create(valueAttrsFor(value)) };
    };
    return { markType, pattern, find };
};

/**
 * `https://example.com ` -> the token carries the mark, the space does not.
 * Punctuation right before the space is left out of the mark. A token that
 * already carries the mark, or one that opts out of rules, stays as typed.
 */
export const markPatternRule = (rule: RuleOfKind<'markPattern'>, context: RuleContext): InputRule | null => {
    const matcher = markPatternMatcher(rule, context);
    if (!matcher) {
        return null;
    }
    const { markType, pattern, find } = matcher;
    const handler: RuleHandler = (state, match, start, end, text) => {
        // The typed text, one character or several at once, is not in the document yet;
        // after a composition it already is and `text` is empty.
        const transaction = state.tr.insertText(text, start + match[0].length - text.length, end);
        const found = find(transaction.doc, match, start);
        if (!found) {
            return null;
        }

        const matchEnd = start + match[0].length;
        // The match's last character, typed or composed whitespace, becomes one space.
        return transaction
            .addMark(found.from, found.to, found.mark)
            .replaceWith(matchEnd - 1, matchEnd, state.schema.text(' '))
            .removeStoredMark(markType);
    };
    return toInputRule({ pattern, handler }, context);
};

/** A token found before the caret, with the text it had then. */
type PendingMark = MarkRange & { text: string };

/** What reading a token before the caret needs. */
type TokenSearch = {
    matchers: readonly MarkPatternMatcher[];
    excludedMarks: readonly PmMarkType[];
};

const markPatternOnEnterKey = new PluginKey<boolean>('markPatternOnEnter');

const pendingMarkBeforeCaret = (
    state: EditorState,
    { matchers, excludedMarks }: TokenSearch,
    composing: boolean,
): PendingMark | null => {
    const { $from, empty } = state.selection;
    if (!empty || !$from.parent.isTextblock || composing) {
        return null;
    }
    if (isInExcludedMark(state, excludedMarks, $from.pos)) {
        return null;
    }
    const textBefore = $from.parent.textBetween(
        Math.max(0, $from.parentOffset - MAX_MATCH),
        $from.parentOffset,
        undefined,
        INLINE_PLACEHOLDER,
    );
    for (const { pattern, find } of matchers) {
        const match = pattern.exec(`${textBefore} `);
        if (!match) {
            continue;
        }
        const found = find(state.doc, match, $from.pos - (match[0].length - 1));
        if (found) {
            return { ...found, text: state.doc.textBetween(found.from, found.to) };
        }
    }
    return null;
};

/** The mark as its own history step, so the first undo takes back the mark and keeps the new line. */
const markTransaction = (state: EditorState, pendingMark: PendingMark, focused: boolean): Transaction | null => {
    if (
        pendingMark.to > state.doc.content.size ||
        state.doc.textBetween(pendingMark.from, pendingMark.to) !== pendingMark.text
    ) {
        return null;
    }
    // Backspace takes the mark back only while the author is still in the editor.
    return closeHistory(state.tr.addMark(pendingMark.from, pendingMark.to, pendingMark.mark)).setMeta(
        markPatternOnEnterKey,
        focused,
    );
};

/**
 * Enter and Shift-Enter end a token as a space does: the keypress carries on
 * (always "not handled") to split the block or break the line, and the token
 * before the caret is marked right after, as its own history step. Backspace
 * right after takes the mark back and keeps the text.
 */
export const markPatternOnEnter = (registry: PluginRegistry, schema: Schema): PmPlugin[] => {
    const context = ruleContext(registry, schema);
    const matchers = registry.inputRules.flatMap((rule) => {
        if (rule.kind !== 'markPattern') {
            return [];
        }
        return markPatternMatcher(rule, context) ?? [];
    });
    if (matchers.length === 0) {
        return [];
    }
    const search: TokenSearch = { matchers, excludedMarks: context.excludedMarks };

    // Set only by the key handler and its fallback: a state can be applied and thrown away (`blocks.setType`).
    let pending: { pendingMark: PendingMark; doc: PmNode } | null = null;

    const plugin = new Plugin<boolean>({
        key: markPatternOnEnterKey,
        state: {
            init: () => false,
            // True while nothing has happened since the mark was added.
            apply: (transaction, justMarked) => {
                const meta: unknown = transaction.getMeta(markPatternOnEnterKey);
                if (typeof meta === 'boolean') {
                    return meta;
                }
                if (transaction.docChanged || transaction.selectionSet || transaction.storedMarksSet) {
                    return false;
                }
                return justMarked;
            },
        },
        props: {
            handleDOMEvents: {
                blur: (view) => {
                    if (markPatternOnEnterKey.getState(view.state) === true) {
                        view.dispatch(view.state.tr.setMeta(markPatternOnEnterKey, false));
                    }
                    return false;
                },
            },
            handleKeyDown: (view, event) => {
                const modified = event.altKey || event.ctrlKey || event.metaKey;
                if (
                    event.key === 'Backspace' &&
                    !modified &&
                    !event.shiftKey &&
                    markPatternOnEnterKey.getState(view.state) === true
                ) {
                    return undo(view.state, view.dispatch);
                }
                if (event.key !== 'Enter' || modified) {
                    return false;
                }
                const pendingMark = pendingMarkBeforeCaret(view.state, search, view.composing);
                if (!pendingMark) {
                    return false;
                }
                const { doc } = view.state;
                pending = { pendingMark, doc };
                // A key that changes nothing (Enter that blurs a single-line editor) still marks.
                queueMicrotask(() => {
                    if (pending?.pendingMark !== pendingMark) {
                        return;
                    }
                    pending = null;
                    if (view.isDestroyed || view.state.doc !== doc) {
                        return;
                    }
                    const transaction = markTransaction(view.state, pendingMark, view.hasFocus());
                    if (transaction) {
                        view.dispatch(transaction);
                    }
                });
                return false;
            },
        },
        appendTransaction: (transactions, oldState, newState) => {
            // Only the key's own change: later ones start from another document.
            if (pending === null || pending.doc !== oldState.doc) {
                return null;
            }
            if (!transactions.some((transaction) => transaction.docChanged)) {
                return null;
            }
            const { pendingMark } = pending;
            let { from, to } = pendingMark;
            for (const transaction of transactions) {
                from = transaction.mapping.map(from, 1);
                to = transaction.mapping.map(to, -1);
            }
            return markTransaction(newState, { ...pendingMark, from, to }, true);
        },
    });
    return [plugin];
};
