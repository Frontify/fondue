/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type RteBlockNode, type RteInlineElementNode, type RteInlineNode, type RteTextNode } from '#/core/model';
import { type MarkdownDelimiters, type MarkdownInlineOutput, type MarkdownMarkForm } from '#/core/schema';

import { sameValue } from '../canonical';
import { EMPTY_BLOCK_ENTITY } from '../emptyBlock';
import {
    entityOf,
    escapeClosingHashes,
    escapeText,
    escapeTrailingBang,
    type TextNeighbours,
    type TextPosition,
    type TextScope,
} from '../escape';
import { fixFlanking, isEmphasisDelimiter } from '../flanking';
import { type OverriddenForms } from '../forms';
import {
    type DelimiterPair,
    type DelimiterToken,
    encodeLineEdges,
    type InlineToken,
    isSpaceToken,
} from '../inlineTokens';
import {
    addInlineRun,
    addTextRun,
    appendRuns,
    type Lost,
    readBackOf,
    type ReadBackResult,
    readRuns,
    type Run,
    type RunMark,
} from '../readBack';

import {
    childrenOf,
    isNode,
    LINE_SEPARATOR,
    type MarkdownLoss,
    type NodeValue,
    type Path,
    reportLoss,
    samePath,
    typeNameOf,
    type WriteState,
} from './state';

const CARRIAGE_RETURN = '\r';
const HARD_BREAK = '\\\n';

const NO_PATH: Path = [];

export const PIPE = '|';
export const ESCAPED_PIPE = String.raw`\|`;

const SPACE = ' ';

const ASTERISK = '*';
const UNDERSCORE = '_';
const LINK_OPEN = '[';

/** Stands for the text a mark wraps, or for the text around a line break, when only the Markdown around it is read. */
const PROBE = '\uE000';

/** A heading or a table cell holds one line, so a break in it writes as a space. */
export type LineMode = 'multiline' | 'singleLine' | 'tableCell';

type CarriedMark = { name: string; value: NodeValue; form: MarkdownMarkForm };

/** What a text block's inlines are once the runs sharing a mark sit inside one piece, as the marks nest. */
type Piece =
    | { kind: 'text'; text: string }
    | { kind: 'output'; output: MarkdownInlineOutput; path: Path; type: string; value: NodeValue }
    | { kind: 'mark'; mark: CarriedMark; path: Path; paths: Path[]; pieces: Piece[] };

type OpenMark = Extract<Piece, { kind: 'mark' }>;

type OutputPiece = Extract<Piece, { kind: 'output' }>;

/** Whether the text a mark wraps is escaped, escaped as a link's text, or written as is (inline code). */
type TextMode = 'escaped' | 'linkText' | 'literal';

/** The delimiter a mark that writes `*` is written with: `*`, or `_` on the retry where `*` did not read back. */
type EmphasisDelimiter = '*' | '_';

type TokenContext = {
    /** Where the marks that give no delimiters are lost. */
    losses: MarkdownLoss[];
    emphasis: EmphasisDelimiter;
};

/** A stored mark value that puts the mark on: `false` and `null` say it is off, as if left out. */
const isCarried = (stored: unknown): boolean => stored !== undefined && stored !== null && stored !== false;

/** A mark lost is reported at every text it covered, as a mark with no form is. */
const reportMarkLoss = (losses: MarkdownLoss[], mark: string, paths: readonly Path[]): void => {
    for (const path of paths) {
        reportLoss(losses, { path, type: mark });
    }
};

const isTextRun = (inline: RteInlineNode): inline is RteTextNode => typeof inline.text === 'string';

const isInlineElement = (inline: RteInlineNode): inline is RteInlineElementNode =>
    inline.text === undefined && typeof inline.type === 'string';

const markValueOf = (stored: unknown): NodeValue => {
    if (typeof stored === 'object' && stored !== null) {
        return stored as NodeValue;
    }

    return {};
};

/** The marks a text run carries that have a form, outermost first. The rest are losses, and stay as their text. */
const carriedMarks = (text: RteTextNode, path: Path, state: WriteState): CarriedMark[] => {
    const carried: CarriedMark[] = [];
    for (const name of state.registry.marks.keys()) {
        if (!isCarried(text[name])) {
            continue;
        }

        const form = state.forms.marks.get(name);
        if (form === undefined) {
            reportLoss(state.losses, { path, type: name });
        } else {
            carried.push({ name, value: markValueOf(text[name]), form });
        }
    }

    for (const name of Object.keys(text)) {
        if (name !== 'text' && name !== 'type' && isCarried(text[name]) && !state.registry.marks.has(name)) {
            reportLoss(state.losses, { path, type: name });
        }
    }

    return carried;
};

const sameMark = (left: CarriedMark, right: CarriedMark): boolean =>
    left.name === right.name && sameValue(left.value, right.value);

/** How many of the open marks the run carries too, in the same order and with the same values. */
const sharedMarkCount = (open: readonly OpenMark[], marks: readonly CarriedMark[]): number => {
    let shared = 0;
    for (const [index, mark] of marks.entries()) {
        const opened = open[index];
        if (opened === undefined || !sameMark(opened.mark, mark)) {
            break;
        }
        shared++;
    }

    return shared;
};

const closeMarks = (root: Piece[], open: OpenMark[], keep: number): void => {
    while (open.length > keep) {
        const mark = open.pop();
        if (mark === undefined) {
            return;
        }

        (open[open.length - 1]?.pieces ?? root).push(mark);
    }
};

/** What an inline element writes, or null for one that has no Markdown form: a loss, written as nothing. */
const inlinePieceOf = (
    inline: RteInlineElementNode,
    path: Path,
    lineMode: LineMode,
    state: WriteState,
): Piece | null => {
    const { type, text: _text, ...value } = inline;
    const output = state.forms.inlines.get(type)?.write(value) ?? null;
    if (output === null) {
        reportLoss(state.losses, { path, type });

        return null;
    }
    if (output.kind === 'lineBreak' && lineMode !== 'multiline') {
        reportLoss(state.losses, { path, type });

        return { kind: 'text', text: SPACE };
    }

    return { kind: 'output', output, path, type, value };
};

/** A break that ends the block, or is followed only by breaks, would start a line that holds nothing: it is left out. */
const withoutTrailingBreaks = (pieces: Piece[], state: WriteState): Piece[] => {
    let end = pieces.length;
    while (end > 0) {
        const last = pieces[end - 1];
        if (last?.kind !== 'output' || last.output.kind !== 'lineBreak') {
            break;
        }
        end--;
    }

    for (const piece of pieces.slice(end)) {
        if (piece.kind === 'output') {
            reportLoss(state.losses, { path: piece.path, type: piece.type });
        }
    }

    return pieces.slice(0, end);
};

type AddTextPieceParams = {
    root: Piece[];
    open: OpenMark[];
    inline: RteTextNode;
    path: Path;
    state: WriteState;
};

const addTextPiece = ({ root, open, inline, path, state }: AddTextPieceParams): void => {
    const marks = carriedMarks(inline, path, state);
    const keep = sharedMarkCount(open, marks);

    closeMarks(root, open, keep);
    for (const mark of marks.slice(keep)) {
        open.push({ kind: 'mark', mark, path, paths: [], pieces: [] });
    }
    for (const mark of open) {
        mark.paths.push(path);
    }

    (open[open.length - 1]?.pieces ?? root).push({ kind: 'text', text: inline.text });
};

/**
 * A text block's inlines, with each mark opened once around the whole stretch of neighbours sharing it, as the
 * renderer does, so a bold link that is partly italic is still one link.
 */
const piecesOf = (inlines: readonly unknown[], parentPath: Path, lineMode: LineMode, state: WriteState): Piece[] => {
    const root: Piece[] = [];
    const open: OpenMark[] = [];

    for (const [index, inline] of inlines.entries()) {
        const path = [...parentPath, index];

        if (!isNode<RteInlineNode>(inline)) {
            reportLoss(state.losses, { path, type: typeNameOf(inline) });
            continue;
        }

        if (isInlineElement(inline)) {
            closeMarks(root, open, 0);
            const piece = inlinePieceOf(inline, path, lineMode, state);
            if (piece !== null) {
                root.push(piece);
            }
            continue;
        }

        if (!isTextRun(inline)) {
            reportLoss(state.losses, { path, type: typeNameOf(inline) });
            continue;
        }

        if (inline.text === '') {
            continue;
        }

        addTextPiece({ root, open, inline, path, state });
    }

    closeMarks(root, open, 0);

    return withoutTrailingBreaks(root, state);
};

const isDropped = ({ mark, path }: OpenMark, dropped: readonly MarkdownLoss[]): boolean =>
    dropped.some((loss) => loss.type === mark.name && samePath(loss.path, path));

/** The text an inline element wrote when its form writes plain text, which reads back as text and not as the element. */
const plainTextOutputOf = (output: MarkdownInlineOutput): string | null => {
    if (output.kind === 'text') {
        return output.text;
    }

    return null;
};

const addReadRuns = (runs: Run[], read: readonly Run[], marks: readonly RunMark[]): void => {
    for (const run of read) {
        switch (run.kind) {
            case 'text':
                addTextRun(runs, run.text, [...marks, ...run.marks]);
                break;
            case 'inline':
                addInlineRun(runs, run.type, run.value, NO_PATH, run.written);
                break;
        }
    }
};

/** The runs some Markdown reads as on its own, read between two probes so its edge space and indent are kept. */
const runsBetweenProbesOf = (markdown: string, state: WriteState): Run[] => {
    const read = readRuns(`${PROBE}${markdown}${PROBE}`, state, state.tokenize) ?? [];
    const first = read[0];
    if (first?.kind === 'text') {
        read[0] = { ...first, text: first.text.slice(PROBE.length) };
    }

    const lastIndex = read.length - 1;
    const last = read[lastIndex];
    if (last?.kind === 'text') {
        read[lastIndex] = { ...last, text: last.text.slice(0, -PROBE.length) };
    }

    return read;
};

const lineBreakMarkdownOf = (state: WriteState): string => {
    if (state.breaks) {
        return LINE_SEPARATOR;
    }

    return HARD_BREAK;
};

/** What an inline element an override wrote reads back as on its own, so the reference holds that and never the element. */
const addOverrideRuns = (runs: Run[], { output }: OutputPiece, marks: readonly RunMark[], state: WriteState): void => {
    switch (output.kind) {
        case 'text':
            addTextRun(runs, output.text, marks);
            break;
        case 'markdown':
            addReadRuns(runs, runsBetweenProbesOf(output.markdown, state), marks);
            break;
        case 'lineBreak':
            addReadRuns(runs, runsBetweenProbesOf(lineBreakMarkdownOf(state), state), marks);
            break;
    }
};

type TrimmedRuns = { leading: string; runs: Run[]; trailing: string };

/** The runs without the first `start` and last `end` characters of their text, which a mark's delimiters leave outside. */
const trimmedBy = (runs: readonly Run[], start: number, end: number): TrimmedRuns => {
    const kept = [...runs];
    let leading = '';
    const first = kept[0];
    if (first?.kind === 'text') {
        leading = first.text.slice(0, start);
        kept[0] = { ...first, text: first.text.slice(start) };
    }

    let trailing = '';
    const lastIndex = kept.length - 1;
    const last = kept[lastIndex];
    if (last?.kind === 'text') {
        const keptLength = last.text.length - end;
        trailing = last.text.slice(keptLength);
        kept[lastIndex] = { ...last, text: last.text.slice(0, keptLength) };
    }

    return { leading, runs: kept, trailing };
};

/**
 * What a mark an override wrote reads back as on its own: the runs its delimiters read as around the text they wrap,
 * and the marks they put on that text. The delimiters sit where the writer put them, inside the edge whitespace.
 */
const addOverrideMarkRuns = (
    runs: Run[],
    piece: OpenMark,
    marks: readonly RunMark[],
    dropped: readonly MarkdownLoss[],
    state: WriteState,
): void => {
    const { mark, pieces } = piece;
    const inner: InlineToken[] = [];
    appendTokens(inner, pieces, 'escaped', { losses: [], emphasis: ASTERISK });
    const { start, end } = edgesOf(inner);
    const delimiters = mark.form.write(mark.value, { text: plainTextOf(pieces), marked: hasInnerMarkup(pieces) });
    let read: Run[] = [];
    if (delimiters !== null && start !== end) {
        read = readRuns(`${delimiters.open}${PROBE}${delimiters.close}`, state, state.tokenize) ?? [];
    }

    const index = read.findIndex((run) => run.kind === 'text' && run.text.includes(PROBE));
    const probed = read[index];
    if (probed?.kind !== 'text') {
        addRuns(runs, pieces, marks, dropped, state);

        return;
    }

    const at = probed.text.indexOf(PROBE);
    const probedMarks = [...marks, ...probed.marks];
    const wrapped: Run[] = [];
    addRuns(wrapped, pieces, probedMarks, dropped, state);
    const { leading, runs: inside, trailing } = trimmedBy(wrapped, start, inner.length - end);

    addTextRun(runs, leading, marks);
    addReadRuns(runs, read.slice(0, index), marks);
    addTextRun(runs, probed.text.slice(0, at), probedMarks);
    appendRuns(runs, inside);
    addTextRun(runs, probed.text.slice(at + PROBE.length), probedMarks);
    addReadRuns(runs, read.slice(index + 1), marks);
    addTextRun(runs, trailing, marks);
};

const addOutputPieceRuns = (runs: Run[], piece: OutputPiece, marks: readonly RunMark[], state: WriteState): void => {
    if (state.forms.overridden.inlines.has(piece.type)) {
        addOverrideRuns(runs, piece, marks, state);

        return;
    }

    addInlineRun(runs, piece.type, piece.value, piece.path, plainTextOutputOf(piece.output));
};

const addMarkPieceRuns = (
    runs: Run[],
    piece: OpenMark,
    marks: readonly RunMark[],
    dropped: readonly MarkdownLoss[],
    state: WriteState,
): void => {
    if (isDropped(piece, dropped)) {
        addRuns(runs, piece.pieces, marks, dropped, state);

        return;
    }

    if (state.forms.overridden.marks.has(piece.mark.name)) {
        addOverrideMarkRuns(runs, piece, marks, dropped, state);

        return;
    }

    addRuns(
        runs,
        piece.pieces,
        [...marks, { name: piece.mark.name, value: piece.mark.value, paths: piece.paths }],
        dropped,
        state,
    );
};

const addRuns = (
    runs: Run[],
    pieces: readonly Piece[],
    marks: readonly RunMark[],
    dropped: readonly MarkdownLoss[],
    state: WriteState,
) => {
    for (const piece of pieces) {
        switch (piece.kind) {
            case 'text':
                addTextRun(runs, piece.text, marks);
                break;
            case 'output':
                addOutputPieceRuns(runs, piece, marks, state);
                break;
            case 'mark':
                addMarkPieceRuns(runs, piece, marks, dropped, state);
                break;
        }
    }
};

/** What the document holds once the marks the writer reported lost are taken off: what its Markdown should read back as. */
const referenceOf = (pieces: readonly Piece[], dropped: readonly MarkdownLoss[], state: WriteState): Run[] => {
    const runs: Run[] = [];
    addRuns(runs, pieces, [], dropped, state);

    return runs;
};

/** The inline elements the pieces write, which are the ones a block's Markdown may not read back. */
const inlineElementsOf = (pieces: readonly Piece[]): MarkdownLoss[] => {
    const elements: MarkdownLoss[] = [];
    for (const piece of pieces) {
        switch (piece.kind) {
            case 'output':
                elements.push({ path: piece.path, type: piece.type });
                break;
            case 'mark':
                elements.push(...inlineElementsOf(piece.pieces));
                break;
            case 'text':
                break;
        }
    }

    return elements;
};

/** Whether the pieces hold a mark or an inline element, which the text of a run does not show. */
const hasInnerMarkup = (pieces: readonly Piece[]): boolean => pieces.some((piece) => piece.kind !== 'text');

/** The text a mark wraps, as the mark's form reads it to choose its delimiters. */
const plainTextOf = (pieces: readonly Piece[]): string => {
    let text = '';
    for (const piece of pieces) {
        switch (piece.kind) {
            case 'text':
                text += piece.text;
                break;
            case 'output':
                if (piece.output.kind === 'text') {
                    text += piece.output.text;
                }
                break;
            case 'mark':
                text += plainTextOf(piece.pieces);
                break;
        }
    }

    return text;
};

const appendAll = (tokens: InlineToken[], added: readonly InlineToken[]): void => {
    for (const token of added) {
        tokens.push(token);
    }
};

const scopeOf = (mode: TextMode): TextScope => {
    if (mode === 'linkText') {
        return 'linkText';
    }

    return 'text';
};

const appendChars = (tokens: InlineToken[], text: string, mode: TextMode): void => {
    for (const char of text) {
        // A line separator is a reference, so it never ends a line of the Markdown.
        const entity = mode !== 'literal' && (char === LINE_SEPARATOR || char === CARRIAGE_RETURN);
        tokens.push({ kind: 'char', char, entity, verbatim: mode === 'literal', scope: scopeOf(mode) });
    }
};

const appendOutput = (tokens: InlineToken[], { output, type }: OutputPiece, mode: TextMode): void => {
    switch (output.kind) {
        case 'text':
            appendChars(tokens, output.text, mode);
            break;
        case 'markdown':
            if (output.markdown !== '') {
                tokens.push({ kind: 'literal', text: output.markdown, type });
            }
            break;
        case 'lineBreak':
            tokens.push({ kind: 'break', type });
            break;
    }
};

/**
 * The delimiters the mark's form writes, except that a mark writing `*` and `*` is written with `_` and `_` on the
 * retry, where `*` did not read back.
 */
const delimitersOf = (written: MarkdownDelimiters, emphasis: EmphasisDelimiter): MarkdownDelimiters => {
    if (emphasis === UNDERSCORE && written.open === ASTERISK && written.close === ASTERISK) {
        return { open: UNDERSCORE, close: UNDERSCORE };
    }

    return written;
};

const delimiterOf = (text: string, open: boolean, pair: DelimiterPair, literal: boolean): InlineToken => ({
    kind: 'delimiter',
    text,
    open,
    pair,
    emphasis: !literal && isEmphasisDelimiter(text),
});

/** Where a mark's tokens start and end once the whitespace at their edges, which goes outside the delimiters, is left out. */
const edgesOf = (inner: readonly InlineToken[]): { start: number; end: number } => {
    let start = 0;
    while (start < inner.length && isSpaceToken(inner[start])) {
        start++;
    }
    let end = inner.length;
    while (end > start && isSpaceToken(inner[end - 1])) {
        end--;
    }

    return { start, end };
};

const appendMark = (tokens: InlineToken[], piece: OpenMark, mode: TextMode, context: TokenContext): void => {
    const { mark, paths, pieces } = piece;
    const written = mark.form.write(mark.value, { text: plainTextOf(pieces), marked: hasInnerMarkup(pieces) });
    if (written === null) {
        reportMarkLoss(context.losses, mark.name, paths);
        appendTokens(tokens, pieces, mode, context);

        return;
    }

    const literal = written.literal === true;
    let innerMode = mode;
    if (literal) {
        innerMode = 'literal';
    } else if (written.linkText === true && mode === 'escaped') {
        innerMode = 'linkText';
    }

    const inner: InlineToken[] = [];
    appendTokens(inner, pieces, innerMode, context);

    const { start, end } = edgesOf(inner);
    if (start === end) {
        appendAll(tokens, inner);

        return;
    }

    const delimiters = delimitersOf(written, context.emphasis);
    const pair: DelimiterPair = { mark: mark.name, paths };
    appendAll(tokens, inner.slice(0, start));
    tokens.push(delimiterOf(delimiters.open, true, pair, literal));
    appendAll(tokens, inner.slice(start, end));
    tokens.push(delimiterOf(delimiters.close, false, pair, literal));
    if (written.suffix !== undefined && written.suffix !== '') {
        tokens.push({ kind: 'delimiter', text: written.suffix, open: false, pair, emphasis: false });
    }
    appendAll(tokens, inner.slice(end));
};

const appendTokens = (tokens: InlineToken[], pieces: readonly Piece[], mode: TextMode, context: TokenContext): void => {
    for (const piece of pieces) {
        switch (piece.kind) {
            case 'text':
                appendChars(tokens, piece.text, mode);
                break;
            case 'output':
                appendOutput(tokens, piece, mode);
                break;
            case 'mark':
                appendMark(tokens, piece, mode, context);
                break;
        }
    }
};

/** What is escaped as one stretch of text, or written as is, or the end of a line. */
type Segment = { kind: 'text'; text: string; scope: TextScope } | { kind: 'written'; text: string } | { kind: 'break' };

const writtenTextOf = (token: Exclude<InlineToken, { kind: 'break' }>): string => {
    switch (token.kind) {
        case 'char':
            if (token.entity) {
                return entityOf(token.char);
            }

            return token.char;
        case 'literal':
        case 'delimiter':
            return token.text;
    }
};

const segmentsOf = (tokens: readonly InlineToken[]): Segment[] => {
    const segments: Segment[] = [];
    let text = '';
    let scope: TextScope = 'text';
    for (const token of tokens) {
        if (token.kind === 'char' && !token.entity && !token.verbatim) {
            if (text !== '' && token.scope !== scope) {
                segments.push({ kind: 'text', text, scope });
                text = '';
            }
            scope = token.scope;
            text += token.char;
            continue;
        }

        if (text !== '') {
            segments.push({ kind: 'text', text, scope });
            text = '';
        }
        if (token.kind === 'break') {
            segments.push({ kind: 'break' });
        } else {
            segments.push({ kind: 'written', text: writtenTextOf(token) });
        }
    }

    if (text !== '') {
        segments.push({ kind: 'text', text, scope });
    }

    return segments;
};

const writtenTextNextTo = (segment: Segment | undefined): string => {
    if (segment?.kind === 'written') {
        return segment.text;
    }

    return '';
};

/** The Markdown a segment writes, with its text not yet escaped. */
const unescapedMarkdownOf = (segment: Segment): string => {
    switch (segment.kind) {
        case 'text':
        case 'written':
            return segment.text;
        case 'break':
            return HARD_BREAK;
    }
};

type WriteTextSegmentParams = {
    segment: Extract<Segment, { kind: 'text' }>;
    segments: readonly Segment[];
    index: number;
    preceding: string;
    following: string;
    atLineStart: boolean;
    lineMode: LineMode;
};

/** A text segment escaped for where it sits: its line position, the written text beside it and in every other segment, and a table cell's pipes. */
const writeTextSegment = ({
    segment,
    segments,
    index,
    preceding,
    following,
    atLineStart,
    lineMode,
}: WriteTextSegmentParams): string => {
    let position: TextPosition = 'inline';
    if (atLineStart) {
        position = 'lineStart';
    }

    const previous = segments[index - 1];
    const next = segments[index + 1];
    const neighbours: TextNeighbours = {
        before: writtenTextNextTo(previous),
        after: writtenTextNextTo(next),
        preceding,
        following,
    };

    let text = escapeText(segment.text, position, segment.scope, neighbours);
    if (lineMode === 'tableCell') {
        text = text.replaceAll(PIPE, ESCAPED_PIPE);
    }
    if (next?.kind === 'written' && next.text.startsWith(LINK_OPEN)) {
        text = escapeTrailingBang(text);
    }

    return text;
};

const writeSegments = (segments: readonly Segment[], lineMode: LineMode, state: WriteState): string => {
    const unescaped = segments.map(unescapedMarkdownOf).join('');
    let offset = 0;
    let written = '';
    let atLineStart = true;
    for (const [index, segment] of segments.entries()) {
        const offsetBeforeSegment = offset;
        offset += unescapedMarkdownOf(segment).length;

        switch (segment.kind) {
            case 'text':
                written += writeTextSegment({
                    segment,
                    segments,
                    index,
                    preceding: unescaped.slice(0, offsetBeforeSegment),
                    following: unescaped.slice(offset),
                    atLineStart,
                    lineMode,
                });
                atLineStart = false;
                break;
            case 'written':
                written += segment.text;
                atLineStart = false;
                break;
            case 'break':
                // A bare newline at a line start would make a blank line, so it is the hard break.
                if (state.breaks && !atLineStart) {
                    written += LINE_SEPARATOR;
                } else {
                    written += HARD_BREAK;
                }
                atLineStart = true;
                break;
        }
    }

    return written;
};

/** One way of writing a text block's inlines, and whether the Markdown reads back as they were meant to. */
type Attempt = {
    text: string;
    /** What the attempt lost that the pieces did not: a mark whose form gave no delimiters, or no reference could fix. */
    losses: MarkdownLoss[];
    /** The marks written with delimiters. */
    marks: DelimiterPair[];
    /** Whether a mark is written with `*` and `*`, which the retry writes with `_`. */
    writesAsterisks: boolean;
    readBack: ReadBackResult;
};

const isOpeningDelimiter = (token: InlineToken): token is DelimiterToken => token.kind === 'delimiter' && token.open;

/** Only the emphasis delimiters decide: a suffix is a delimiter token of the pair too, and is never `*`. */
const isAsteriskPair = (tokens: readonly InlineToken[], pair: DelimiterPair): boolean => {
    const emphasis = tokens.filter((token) => token.kind === 'delimiter' && token.pair === pair && token.emphasis);

    return emphasis.length > 0 && emphasis.every((token) => token.kind === 'delimiter' && token.text === ASTERISK);
};

const attemptOf = (
    pieces: readonly Piece[],
    emphasis: EmphasisDelimiter,
    lineMode: LineMode,
    state: WriteState,
): Attempt => {
    const losses: MarkdownLoss[] = [];
    const laidOut: InlineToken[] = [];
    appendTokens(laidOut, pieces, 'escaped', { losses, emphasis });
    encodeLineEdges(laidOut);

    const { tokens, dropped } = fixFlanking(laidOut);
    for (const { paths, mark } of dropped) {
        reportMarkLoss(losses, mark, paths);
    }
    const marks = tokens.filter(isOpeningDelimiter).map(({ pair }) => pair);
    const writesAsterisks = marks.some((pair) => isAsteriskPair(tokens, pair));

    // A block with no text at all is the empty block, which is its only spelling.
    let text = EMPTY_BLOCK_ENTITY;
    if (tokens.length > 0) {
        text = writeSegments(segmentsOf(tokens), lineMode, state);
        if (lineMode !== 'multiline') {
            text = escapeClosingHashes(text);
        }
    }

    return {
        text,
        losses,
        marks,
        writesAsterisks,
        readBack: readBackOf(text, referenceOf(pieces, losses, state), state, state.tokenize),
    };
};

type UnreadableLossesParams = {
    lost: readonly Lost[];
    marks: readonly DelimiterPair[];
    inlineElements: readonly MarkdownLoss[];
    block: RteBlockNode;
    path: Path;
    overridden: OverriddenForms;
};

/** What a block lost when its Markdown does not read back: what differs where known, else its marks and inline elements, else the block itself. */
const unreadableLosses = ({
    lost,
    marks,
    inlineElements,
    block,
    path,
    overridden,
}: UnreadableLossesParams): MarkdownLoss[] => {
    if (lost.length > 0) {
        return [...lost];
    }

    // What an override wrote is the host's to answer for, so it is never listed.
    const lostMarks = marks.filter(({ mark }) => !overridden.marks.has(mark));
    const lostElements = inlineElements.filter(({ type }) => !overridden.inlines.has(type));

    const losses: MarkdownLoss[] = [];
    for (const { mark, paths } of lostMarks) {
        reportMarkLoss(losses, mark, paths);
    }
    losses.push(...lostElements);
    if (losses.length === 0) {
        return [{ path, type: typeNameOf(block) }];
    }

    return losses;
};

export const writeInlines = (block: RteBlockNode, path: Path, lineMode: LineMode, state: WriteState): string => {
    const pieces = piecesOf(childrenOf(block), path, lineMode, state);
    const first = attemptOf(pieces, ASTERISK, lineMode, state);
    let chosen = first;
    if (first.readBack.kind === 'differs' && first.writesAsterisks) {
        const retry = attemptOf(pieces, UNDERSCORE, lineMode, state);
        if (retry.readBack.kind === 'same') {
            chosen = retry;
        }
    }

    for (const loss of chosen.losses) {
        reportLoss(state.losses, loss);
    }
    if (chosen.readBack.kind === 'differs') {
        const unreadable = unreadableLosses({
            lost: chosen.readBack.lost,
            marks: chosen.marks,
            inlineElements: inlineElementsOf(pieces),
            block,
            path,
            overridden: state.forms.overridden,
        });
        for (const loss of unreadable) {
            reportLoss(state.losses, loss);
        }
    }

    return chosen.text;
};
