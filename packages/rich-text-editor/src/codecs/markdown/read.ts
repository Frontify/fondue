/* (c) Copyright Frontify Ltd., all rights reserved. */

// Markdown as a document, built from the token stream alone, never through the editor's schema.

import {
    DOCUMENT_VERSION,
    emptyDocument,
    PARAGRAPH,
    type RteBlockNode,
    type RteDocumentOf,
    type RteInlineNode,
    type RteTextNode,
} from '#/core/model';
import { ANY_LIST, type ContentModel, type ContentRegistry } from '#/core/schema';

import { matchToken } from './forms';
import {
    CLOSING,
    INLINE_TOKEN,
    type MarkdownTokenNode,
    OPENING,
    PARAGRAPH_OPEN,
    SELF_CLOSING,
    tokenize,
} from './markdownIt';
import { type NodeValue, type ReadContext, reportLoss } from './read/context';
import { codeInlinesOf, readInlines } from './read/inlines';

export type { MarkdownReadLoss, ReadContext } from './read/context';

const FENCE = 'fence';
const CODE_BLOCK = 'code_block';
const LIST_ITEM_OPEN = 'list_item_open';
const TASK_LIST_ITEM = 'task_list_item';
const REFERENCE_DEFINITION = 'reference_definition';

/** A GFM task marker at the start of an item: a checkbox of a space, `x` or `X`, then a space or tab. */
const TASK_MARKER = /^\[[ xX]\][ \t]/;

/** markdown-it gives a reference definition no token and no line, so it is reported at the first line. */
const REFERENCE_DEFINITION_LINE = 1;

// The header and body sections group rows without storing any state of their own.
const TABLE_SECTION_TOKENS = new Set(['thead_open', 'tbody_open']);

const LINE_SEPARATOR = '\n';

/** The one line break a block of code's token ends with. */
const TRAILING_NEWLINE = /\n$/;

/** The text without the newlines that end it. A loop, as a `\n+$` pattern backtracks on long runs. */
const withoutTrailingNewlines = (text: string): string => {
    let end = text.length;
    while (end > 0 && text[end - 1] === LINE_SEPARATOR) {
        end -= 1;
    }

    return text.slice(0, end);
};

/** A block as a plugin's form reads it from a token: its type and attributes. */
type ReadBlock = { type: string; attributes: NodeValue };

type FrameKind =
    | { kind: 'root' }
    /** A container no plugin reads, or one the place does not allow: its blocks go to the parent as they are. */
    | { kind: 'passthrough' }
    /** A block holding other blocks (a list, an item): its blocks become its children. */
    | { kind: 'container'; block: ReadBlock }
    /** A text block whose tokens hold one `inline` token (a paragraph, a heading). */
    | { kind: 'text'; block: ReadBlock }
    /** A text block's token that holds paragraphs (a quote): each becomes one block of its type. */
    | { kind: 'textContainer'; block: ReadBlock; source: Pick<MarkdownTokenNode, 'type' | 'line'> };

/** A container token still open; the frames link up through `parent` to the root, as a stack. */
type Frame = { blocks: RteBlockNode[] } & (
    | { kind: 'root'; parent: null }
    | ({ parent: Frame } & Exclude<FrameKind, { kind: 'root' }>)
);

type TextContainerFrame = Extract<Frame, { kind: 'textContainer' }>;

const PARAGRAPH_BLOCK: ReadBlock = { type: PARAGRAPH, attributes: {} };

const containerAllows = (content: ContentModel | undefined, type: string, registry: ContentRegistry): boolean => {
    if (typeof content !== 'object') {
        return false;
    }
    if ('items' in content) {
        return content.items === type;
    }
    if ('blocks' in content) {
        return (
            content.blocks.includes(type) || (content.blocks.includes(ANY_LIST) && registry.itemTypeByList.has(type))
        );
    }

    return content.parts.includes(type);
};

/** Whether the nearest block that holds blocks takes this type; an item is only ever held by a list. */
const allowedIn = (frame: Frame, type: string, context: ReadContext): boolean => {
    switch (frame.kind) {
        case 'root':
            return !context.forms.itemTypes.has(type);
        case 'container':
            return containerAllows(context.registry.blocks.get(frame.block.type)?.content, type, context.registry);
        case 'passthrough':
        case 'text':
        case 'textContainer':
            return allowedIn(frame.parent, type, context);
    }
};

const textContainerOf = (frame: Frame): TextContainerFrame | null => {
    switch (frame.kind) {
        case 'textContainer':
            return frame;
        case 'passthrough':
        case 'text':
            return textContainerOf(frame.parent);
        case 'root':
        case 'container':
            return null;
    }
};

const resolveBlock = (token: MarkdownTokenNode, context: ReadContext): ReadBlock | null => {
    const match = matchToken(context.forms.blockReaders, token);
    if (match === null) {
        return null;
    }

    return { type: match.name, attributes: match.value };
};

const openFrame = (
    parent: Frame,
    token: MarkdownTokenNode,
    next: MarkdownTokenNode | undefined,
    context: ReadContext,
): Frame => {
    const holdsInline = next?.type === INLINE_TOKEN;
    const block = resolveBlock(token, context);

    if (block === null) {
        if (token.type !== PARAGRAPH_OPEN && !TABLE_SECTION_TOKENS.has(token.type)) {
            reportLoss(context, token.type, token.line);
        }

        // A heading, or a table cell, that no plugin reads is a paragraph.
        if (holdsInline) {
            return { kind: 'text', parent, block: PARAGRAPH_BLOCK, blocks: [] };
        }

        return { kind: 'passthrough', parent, blocks: [] };
    }

    const allowed = allowedIn(parent, block.type, context);
    if (!allowed) {
        reportLoss(context, token.type, token.line);
    }

    const content = context.registry.blocks.get(block.type)?.content;
    if (content === 'text') {
        if (holdsInline) {
            return { kind: 'text', parent, block, blocks: [] };
        }

        return { kind: 'textContainer', parent, block, source: token, blocks: [] };
    }
    if (typeof content === 'object' && allowed) {
        return { kind: 'container', parent, block, blocks: [] };
    }

    return { kind: 'passthrough', parent, blocks: [] };
};

/** A list item holds one or more blocks, so an item with none (`-` alone) holds one empty paragraph. */
const childrenOfContainer = (frame: Extract<Frame, { kind: 'container' }>, context: ReadContext): RteBlockNode[] => {
    if (frame.blocks.length === 0 && context.forms.itemTypes.has(frame.block.type)) {
        return [{ type: PARAGRAPH, children: [] }];
    }

    return frame.blocks;
};

const finishedBlocks = (frame: Frame, context: ReadContext): RteBlockNode[] => {
    switch (frame.kind) {
        case 'container':
            return [
                { type: frame.block.type, ...frame.block.attributes, children: childrenOfContainer(frame, context) },
            ];
        case 'root':
        case 'passthrough':
        case 'text':
        case 'textContainer':
            return frame.blocks;
    }
};

const closeFrame = (frame: Frame, context: ReadContext): Frame => {
    // Every closing token follows its opening one, so the root is never closed.
    if (frame.kind === 'root') {
        return frame;
    }

    if (frame.kind === 'textContainer' && allowedIn(frame.parent, frame.block.type, context)) {
        const [first, second] = frame.blocks;
        if (first?.type !== frame.block.type || second !== undefined || textContainerOf(frame.parent) !== null) {
            reportLoss(context, frame.source.type, frame.source.line);
        }
    }

    for (const block of finishedBlocks(frame, context)) {
        frame.parent.blocks.push(block);
    }

    return frame.parent;
};

/** Puts a text block in the frame, as the block its place makes of it. */
const emitText = (frame: Frame, block: ReadBlock, children: RteInlineNode[], context: ReadContext): void => {
    let placed = block;
    if (placed.type === PARAGRAPH) {
        const container = textContainerOf(frame);
        if (container !== null) {
            placed = container.block;
        }
    }
    // A list item holds paragraphs and lists only.
    if (!allowedIn(frame, placed.type, context)) {
        placed = PARAGRAPH_BLOCK;
    }

    frame.blocks.push({ type: placed.type, ...placed.attributes, children });
};

const readInline = (frame: Frame, token: MarkdownTokenNode, context: ReadContext): void => {
    let block = PARAGRAPH_BLOCK;
    if (frame.kind === 'text') {
        block = frame.block;
    }

    emitText(frame, block, readInlines(token, context), context);
};

/** The block of code's text, which has the line break the token ends with dropped, or no text at all when it is empty. */
const codeChildrenOf = (token: MarkdownTokenNode): RteTextNode[] => {
    const text = token.content.replace(TRAILING_NEWLINE, '');

    if (text === '') {
        return [];
    }

    return [{ text }];
};

/**
 * Adds a code block to the current frame if a plugin reads the token and the surrounding block allows it.
 * Otherwise, adds the code as a paragraph. The paragraph uses spaces between lines if no plugin reads line breaks.
 */
const readCode = (frame: Frame, token: MarkdownTokenNode, context: ReadContext): void => {
    const match = matchToken(context.forms.codeReaders, token);
    if (match !== null && allowedIn(frame, match.name, context)) {
        frame.blocks.push({ type: match.name, ...match.value, children: codeChildrenOf(token) });
        return;
    }

    reportLoss(context, token.type, token.line);

    const content = withoutTrailingNewlines(token.content);
    if (content === '') {
        return;
    }

    emitText(frame, PARAGRAPH_BLOCK, codeInlinesOf(content.split(LINE_SEPARATOR), token, context), context);
};

/** A token that a plugin reads as a block with no content is that block; any other is dropped. */
const readVoid = (frame: Frame, token: MarkdownTokenNode, context: ReadContext): void => {
    const block = resolveBlock(token, context);
    if (block === null) {
        reportLoss(context, token.type, token.line);

        return;
    }

    const definition = context.registry.blocks.get(block.type);
    if (definition === undefined || definition.content !== undefined || !allowedIn(frame, block.type, context)) {
        reportLoss(context, token.type, token.line);

        return;
    }

    frame.blocks.push({ type: block.type, ...block.attributes });
};

/** A token standing alone: its text, a block of code, or a block with no content. */
const readSelfClosingBlock = (frame: Frame, token: MarkdownTokenNode, context: ReadContext): void => {
    switch (token.type) {
        case INLINE_TOKEN:
            readInline(frame, token, context);
            break;
        case FENCE:
        case CODE_BLOCK:
            readCode(frame, token, context);
            break;
        default:
            readVoid(frame, token, context);
    }
};

/** The list item opened two tokens before the `inline` token, when that token is its first paragraph and starts with a task marker. */
const taskItemOf = (tokens: readonly MarkdownTokenNode[], index: number): MarkdownTokenNode | null => {
    const [item, paragraph, inline] = tokens.slice(index - 2, index + 1);
    if (item?.type !== LIST_ITEM_OPEN || paragraph?.type !== PARAGRAPH_OPEN || inline === undefined) {
        return null;
    }
    if (!TASK_MARKER.test(inline.content)) {
        return null;
    }

    return item;
};

const readBlocks = (tokens: readonly MarkdownTokenNode[], context: ReadContext): RteBlockNode[] => {
    let frame: Frame = { kind: 'root', parent: null, blocks: [] };
    for (const [index, token] of tokens.entries()) {
        if (token.type === INLINE_TOKEN) {
            const taskItem = taskItemOf(tokens, index);
            if (taskItem !== null) {
                reportLoss(context, TASK_LIST_ITEM, taskItem.line);
            }
        }

        switch (token.nesting) {
            case OPENING:
                frame = openFrame(frame, token, tokens[index + 1], context);
                break;
            case CLOSING:
                frame = closeFrame(frame, context);
                break;
            case SELF_CLOSING:
                readSelfClosingBlock(frame, token, context);
                break;
        }
    }

    return frame.blocks;
};

export const readDocument = (markdown: string, context: ReadContext): RteDocumentOf => {
    const { tokens, referenceLabels } = tokenize(markdown, { breaks: context.breaks });
    for (const _label of referenceLabels) {
        reportLoss(context, REFERENCE_DEFINITION, REFERENCE_DEFINITION_LINE);
    }

    const blocks = readBlocks(tokens, context);
    if (blocks.length === 0) {
        return emptyDocument();
    }

    return { version: DOCUMENT_VERSION, blocks };
};
