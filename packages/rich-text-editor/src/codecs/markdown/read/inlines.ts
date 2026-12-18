/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type RteInlineNode, type RteTextNode, type StoredMarkValue } from '#/core/model';

import { sameValue } from '../canonical';
import { EMPTY_BLOCK_ENTITY } from '../emptyBlock';
import { matchToken, type MarkRule, type ReadMatch, type TextReader } from '../forms';
import { CLOSING, type MarkdownTokenNode, OPENING, SELF_CLOSING } from '../markdownIt';

import { type NodeValue, type ReadContext, reportLoss } from './context';

const TEXT = 'text';
const TEXT_SPECIAL = 'text_special';
const SOFT_BREAK = 'softbreak';
const HARD_BREAK = 'hardbreak';
const LINK_OPEN = 'link_open';
const LINK_TITLE = 'link_title';

/** What a line break reads as when no plugin has a break. */
const LINE_BREAK_TEXT = ' ';

type MarkSet = Record<string, StoredMarkValue>;

/** A mark token still open: the mark it reads as, or none when no plugin has a form for it. */
type OpenMark = { kind: 'mark'; name: string; stored: StoredMarkValue } | { kind: 'ignored' };

type InlineState = {
    nodes: RteInlineNode[];
    open: OpenMark[];
    line: number;
};

type MarkSuffix = NonNullable<MarkRule['suffix']>;

type PatternHit = { index: number; length: number; node: RteInlineNode };

/** Where the reader is in its own copy of an inline token stream, so a suffix can be taken out of a later token. */
type InlineCursor = { tokens: MarkdownTokenNode[]; index: number };

const isTextNode = (node: RteInlineNode): node is RteTextNode => node.text !== undefined;

const marksOf = (open: readonly OpenMark[]): MarkSet => {
    const marks: MarkSet = {};
    for (const mark of open) {
        if (mark.kind === 'mark') {
            marks[mark.name] = mark.stored;
        }
    }

    return marks;
};

const sameMarks = (left: NodeValue, right: NodeValue): boolean => {
    const names = Object.keys(left);

    return (
        names.length === Object.keys(right).length &&
        names.every((name) => name in right && sameValue(left[name], right[name]))
    );
};

/** Adds the text to the run before it when both carry the same marks. */
const addText = (nodes: RteInlineNode[], text: string, marks: MarkSet): void => {
    if (text === '') {
        return;
    }

    const previous = nodes[nodes.length - 1];
    if (previous !== undefined && isTextNode(previous)) {
        const { text: previousText, ...previousMarks } = previous;
        if (sameMarks(previousMarks, marks)) {
            previous.text = `${previousText}${text}`;
            return;
        }
    }

    nodes.push({ text, ...marks });
};

/** A mark that carries nothing is stored as `true`. */
const storedMarkOf = (value: NodeValue): StoredMarkValue => {
    if (Object.keys(value).length === 0) {
        return true;
    }

    return value;
};

/** The index of the token that closes the one at `openIndex`, or past the end when none does. */
const closingIndexOf = (tokens: readonly MarkdownTokenNode[], openIndex: number): number => {
    let depth = 0;
    for (let index = openIndex; index < tokens.length; index++) {
        depth += tokens[index]?.nesting ?? SELF_CLOSING;
        if (depth === 0) {
            return index;
        }
    }

    return tokens.length;
};

/**
 * The mark's value with the suffix read off the start of the text token at `index`. The match is cut out of the
 * cursor's copy of that token; a value of null, or no text there, leaves both as they are.
 */
const suffixedValueOf = (
    match: ReadMatch<MarkRule>,
    suffix: MarkSuffix,
    cursor: InlineCursor,
    index: number,
): NodeValue => {
    const candidate = cursor.tokens[index];
    if (candidate?.type !== TEXT) {
        return match.value;
    }

    suffix.pattern.lastIndex = 0;
    const found = suffix.pattern.exec(candidate.content);
    if (found === null || found[0].length === 0) {
        return match.value;
    }

    const suffixed = suffix.value(match.value, found);
    if (suffixed === null) {
        return match.value;
    }

    cursor.tokens[index] = { ...candidate, content: candidate.content.slice(found[0].length) };

    return suffixed;
};

const openMark = (token: MarkdownTokenNode, line: number, context: ReadContext, cursor: InlineCursor): OpenMark => {
    const match = matchToken(context.forms.markReaders, token);
    if (match === null) {
        reportLoss(context, token.type, line);

        return { kind: 'ignored' };
    }

    const { title } = token.attrs;
    if (token.type === LINK_OPEN && title !== undefined && match.value.title !== title) {
        reportLoss(context, LINK_TITLE, line);
    }

    const { suffix } = match.rule;
    let value = match.value;
    if (suffix !== undefined) {
        value = suffixedValueOf(match, suffix, cursor, closingIndexOf(cursor.tokens, cursor.index) + 1);
    }

    return { kind: 'mark', name: match.name, stored: storedMarkOf(value) };
};

const patternHitsIn = (text: string, readers: readonly TextReader[]): PatternHit[] => {
    const hits: PatternHit[] = [];
    for (const { name, pattern, value } of readers) {
        for (const match of text.matchAll(pattern)) {
            const attributes = value(match);
            if (attributes !== null && match[0].length > 0) {
                hits.push({ index: match.index, length: match[0].length, node: { type: name, ...attributes } });
            }
        }
    }

    // A stable sort, so patterns that match at the same place keep registry order.
    return hits.sort((left, right) => left.index - right.index);
};

/** Text patterns split the text of a `text` token only: escaped characters and code are tokens of their own. */
const readText = (state: InlineState, text: string, readers: readonly TextReader[]): void => {
    const marks = marksOf(state.open);
    let cursor = 0;
    for (const hit of patternHitsIn(text, readers)) {
        if (hit.index >= cursor) {
            addText(state.nodes, text.slice(cursor, hit.index), marks);
            state.nodes.push(hit.node);
            cursor = hit.index + hit.length;
        }
    }

    addText(state.nodes, text.slice(cursor), marks);
};

/** What a token with no form keeps: its text, and a space for a hard break. */
const plainTextOf = (token: MarkdownTokenNode): string => {
    if (token.type === HARD_BREAK) {
        return LINE_BREAK_TEXT;
    }

    return token.content;
};

/** A token standing alone that is not text: an inline element, a mark on its own content (code), or its content. */
const readLeaf = (state: InlineState, token: MarkdownTokenNode, context: ReadContext): void => {
    const inline = matchToken(context.forms.inlineReaders, token);
    if (inline !== null) {
        state.nodes.push({ type: inline.name, ...inline.value });
        return;
    }

    const mark = matchToken(context.forms.markReaders, token);
    if (mark !== null) {
        addText(state.nodes, token.content, { ...marksOf(state.open), [mark.name]: storedMarkOf(mark.value) });
        return;
    }

    reportLoss(context, token.type, state.line);
    addText(state.nodes, plainTextOf(token), marksOf(state.open));
};

/** Reads the token as a hard break, so a plugin's break form matches it. */
const readHardBreak = (state: InlineState, token: MarkdownTokenNode, context: ReadContext): void => {
    readLeaf(state, { ...token, type: HARD_BREAK }, context);
};

const readSelfClosing = (state: InlineState, token: MarkdownTokenNode, context: ReadContext): void => {
    switch (token.type) {
        case TEXT:
            readText(state, token.content, context.forms.textReaders);
            break;
        case TEXT_SPECIAL:
            addText(state.nodes, token.content, marksOf(state.open));
            break;
        case SOFT_BREAK:
            if (context.breaks) {
                readHardBreak(state, token, context);
            } else {
                addText(state.nodes, LINE_BREAK_TEXT, marksOf(state.open));
            }
            break;
        default:
            readLeaf(state, token, context);
    }
};

export const readInlines = (inline: MarkdownTokenNode, context: ReadContext): RteInlineNode[] => {
    if (inline.content === EMPTY_BLOCK_ENTITY) {
        return [];
    }

    const state: InlineState = { nodes: [], open: [], line: inline.line };
    const copy = [...inline.children];
    for (let index = 0; index < copy.length; index++) {
        const token = copy[index];
        if (token === undefined) {
            continue;
        }

        const cursor: InlineCursor = { tokens: copy, index };
        switch (token.nesting) {
            case OPENING:
                state.open.push(openMark(token, state.line, context, cursor));
                break;
            case CLOSING:
                state.open.pop();
                break;
            case SELF_CLOSING:
                readSelfClosing(state, token, context);
                break;
        }
    }

    return state.nodes;
};

/** A block of code's lines as one paragraph's inlines, joined by breaks. */
export const codeInlinesOf = (
    lines: readonly string[],
    token: MarkdownTokenNode,
    context: ReadContext,
): RteInlineNode[] => {
    const state: InlineState = { nodes: [], open: [], line: token.line };
    for (const [index, line] of lines.entries()) {
        if (index > 0) {
            readHardBreak(state, token, context);
        }
        addText(state.nodes, line, {});
    }

    return state.nodes;
};
