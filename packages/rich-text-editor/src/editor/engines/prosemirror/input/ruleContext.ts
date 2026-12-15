/* (c) Copyright Frontify Ltd., all rights reserved. */

import { InputRule } from 'prosemirror-inputrules';
import { type MarkType as PmMarkType, type Node as PmNode, type Schema } from 'prosemirror-model';
import { type EditorState } from 'prosemirror-state';

import { type PluginRegistry, type RteInputRule } from '#/core';

export type RuleHandler = Exclude<ConstructorParameters<typeof InputRule>[1], string>;

type RulePattern = { pattern: RegExp; handler: RuleHandler };

/** What every kind's translation needs: the schema, the registry, and the marks that opt out of rules. */
export type RuleContext = {
    schema: Schema;
    registry: PluginRegistry;
    excludedMarks: readonly PmMarkType[];
};

export type RuleOfKind<Kind extends RteInputRule['kind']> = Extract<RteInputRule, { kind: Kind }>;

export const ruleContext = (registry: PluginRegistry, schema: Schema): RuleContext => {
    const excludedMarks = [...registry.marks]
        .filter(([, definition]) => definition.excludesInputRules === true)
        .flatMap(([type]) => schema.marks[type] ?? []);
    return { schema, registry, excludedMarks };
};

/** Text carrying a mark that opts out (inline code) is typed as is: the rule steps aside. */
export const isInExcludedMark = (state: EditorState, excluded: readonly PmMarkType[], position: number): boolean => {
    const marks = state.storedMarks ?? state.doc.resolve(position).marks();
    return excluded.some((markType) => markType.isInSet(marks));
};

/**
 * Whether text a rule would delete or replace carries a mark that opts out: a non-inclusive mark such as code ends at the caret, but a match may still reach back into it.
 */
export const touchesExcludedMark = (doc: PmNode, excluded: readonly PmMarkType[], from: number, to: number): boolean =>
    excluded.some((markType) => doc.rangeHasMark(from, to, markType));

const unlessInExcludedMark =
    (excluded: readonly PmMarkType[], handler: RuleHandler): RuleHandler =>
    (state, match, start, end, text) => {
        if (isInExcludedMark(state, excluded, end)) {
            return null;
        }
        return handler(state, match, start, end, text);
    };

/**
 * A text rule leaves text alone when any of it carries a mark that opts out of rules (inline code).
 */
export const unlessRangeHasExcludedMark =
    (excluded: readonly PmMarkType[], handler: RuleHandler): RuleHandler =>
    (state, match, start, end, text) => {
        if (touchesExcludedMark(state.doc, excluded, start, end)) {
            return null;
        }
        return handler(state, match, start, end, text);
    };

export const withoutStateFlags = (pattern: RegExp): string => pattern.flags.replaceAll(/[gy]/g, '');

export const toInputRule = ({ pattern, handler }: RulePattern, { excludedMarks }: RuleContext): InputRule =>
    new InputRule(pattern, unlessInExcludedMark(excludedMarks, handler));
