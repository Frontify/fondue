/* (c) Copyright Frontify Ltd., all rights reserved. */

import { codeTextOf, PARAGRAPH, type RteBlockNode } from '#/core/model';
import {
    blockValueOf,
    type ContentRegistry,
    type GridRole,
    gridSpanOf,
    type MarkdownFence,
    type MarkdownLinePrefix,
} from '#/core/schema';

import { MAX_DEPTH } from '../canonical';
import { EMPTY_BLOCK_ENTITY } from '../emptyBlock';

import { ESCAPED_PIPE, type LineMode, PIPE, writeInlines } from './inlines';
import {
    childrenOf,
    isNode,
    LINE_SEPARATOR,
    type MarkdownLoss,
    type NodeValue,
    type Path,
    reportLoss,
    typeNameOf,
    type WriteState,
} from './state';

const NO_PREFIX: MarkdownLinePrefix = { first: '', rest: '' };

/** What goes between two blocks' lines: a blank line, except where a list item's list follows its paragraph. */
type BlockGap = 'blankLine' | 'itemChildren';

const BLANK_LINE: readonly string[] = [''];
const NO_LINES: readonly string[] = [];

/** How a block is written, from what its plugin declares or, for a block no plugin declares, what it holds. */
type BlockKind = 'text' | 'code' | 'list' | 'grid' | 'container' | 'void';

const isBlockLike = (child: unknown, registry: ContentRegistry): boolean => {
    if (!isNode<{ type?: unknown; children?: unknown }>(child)) {
        return false;
    }

    const { type, children } = child;

    return Array.isArray(children) || (typeof type === 'string' && registry.blocks.has(type));
};

/** A block no plugin declares: its text, its blocks, or nothing, by what its children are. */
const unknownKindOf = (block: RteBlockNode, registry: ContentRegistry): BlockKind => {
    const children = childrenOf(block);
    if (children.length === 0) {
        return 'void';
    }
    if (children.every((child) => isBlockLike(child, registry))) {
        return 'container';
    }

    return 'text';
};

const kindOf = (block: RteBlockNode, registry: ContentRegistry): BlockKind => {
    const definition = registry.blocks.get(block.type);
    if (definition === undefined) {
        return unknownKindOf(block, registry);
    }

    if (definition.gridRole === 'grid') {
        return 'grid';
    }

    const { content } = definition;
    if (content === 'text') {
        return 'text';
    }
    if (content === 'code') {
        return 'code';
    }
    if (content === undefined) {
        return 'void';
    }
    if ('items' in content) {
        return 'list';
    }

    return 'container';
};

const prefixed = (lines: readonly string[], prefix: MarkdownLinePrefix): string[] => {
    if (lines.length === 0) {
        const marker = prefix.first.trimEnd();
        if (marker === '') {
            return [];
        }

        return [marker];
    }

    // A block with no `rest` holds one line, so there is no later line to prefix.
    const rest = prefix.rest ?? '';

    return lines.map((line, index) => {
        if (index === 0) {
            return `${prefix.first}${line}`;
        }
        if (line === '') {
            return rest.trimEnd();
        }

        return `${rest}${line}`;
    });
};

/** The block's prefix, or null when the block has no form or its form has none for this value. */
const formPrefixOf = (block: RteBlockNode, state: WriteState): MarkdownLinePrefix | null => {
    const definition = state.registry.blocks.get(block.type);
    const form = state.forms.blocks.get(block.type);
    if (definition === undefined || form === undefined) {
        return null;
    }

    return form.write(blockValueOf(definition, block as NodeValue), { index: 0, alternate: false });
};

const isEmptyPrefix = (prefix: MarkdownLinePrefix): boolean =>
    prefix.first === '' && (prefix.rest === '' || prefix.rest === null);

/** The block's prefix, or none and a loss when the block has no form or its form has none for this value. */
const prefixOf = (block: RteBlockNode, path: Path, state: WriteState): MarkdownLinePrefix => {
    const prefix = formPrefixOf(block, state);
    if (prefix !== null) {
        return prefix;
    }

    reportLoss(state.losses, { path, type: typeNameOf(block) });

    return NO_PREFIX;
};

/** A block attribute a text block carries (its alignment) has no Markdown form, so it is a loss. */
const reportBlockAttributes = (block: RteBlockNode, path: Path, state: WriteState): void => {
    for (const name of state.registry.blockAttributes.keys()) {
        const value = (block as NodeValue)[name];
        if (typeof value === 'string' && value !== '') {
            reportLoss(state.losses, { path, type: name });
        }
    }
};

const writeTextBlock = (block: RteBlockNode, path: Path, state: WriteState): string[] => {
    const prefix = prefixOf(block, path, state);
    reportBlockAttributes(block, path, state);

    let lineMode: LineMode = 'multiline';
    if (prefix.rest === null) {
        lineMode = 'singleLine';
    }

    const text = writeInlines(block, path, lineMode, state);

    return prefixed(text.split(LINE_SEPARATOR), prefix);
};

/** The block's fence, or null when the block has no code form or its form has no fence for this text. */
const formFenceOf = (block: RteBlockNode, text: string, state: WriteState): MarkdownFence | null => {
    const definition = state.registry.blocks.get(block.type);
    const form = state.forms.codeBlocks.get(block.type);
    if (definition === undefined || form === undefined) {
        return null;
    }

    return form.write(blockValueOf(definition, block as NodeValue), text);
};

/**
 * Writes code as literal text between the fences from its Markdown form.
 * If the form cannot provide a fence, writes an escaped paragraph and records a loss.
 *
 * @returns Lines before the caller adds a list or quote prefix.
 */
const writeCodeBlock = (block: RteBlockNode, path: Path, state: WriteState): string[] => {
    const text = codeTextOf(block.children);
    const fence = formFenceOf(block, text, state);
    if (fence === null) {
        reportLoss(state.losses, { path, type: typeNameOf(block) });

        return writeInlines(block, path, 'multiline', state).split(LINE_SEPARATOR);
    }

    let lines: string[] = [];
    if (text !== '') {
        lines = text.split(LINE_SEPARATOR);
    }

    return [fence.open, ...lines, fence.close];
};

/** A void block writes only its prefix; a form that writes no line, or children it cannot hold, are a loss. */
const writeVoidBlock = (block: RteBlockNode, path: Path, state: WriteState): string[] => {
    const lines = prefixed([], prefixOf(block, path, state));
    if (lines.length === 0 || childrenOf(block).length > 0) {
        reportLoss(state.losses, { path, type: typeNameOf(block) });
    }

    return lines;
};

/** The first number of an ordered list's marker, which decides whether the list can interrupt a paragraph. */
const ORDINAL_MARKER = /^(\d+)[.)]/;

const FIRST_ORDINAL = '1';

/** A bullet can; an ordered list can only when it starts at 1. */
const canInterruptParagraph = (firstLine: string): boolean => {
    const ordinal = ORDINAL_MARKER.exec(firstLine);

    return ordinal === null || ordinal[1] === FIRST_ORDINAL;
};

/** In a list item, a list follows its paragraph on the next line where it can interrupt it; any other two blocks keep the blank line. */
const linesBetween = (
    gap: BlockGap,
    previous: RteBlockNode,
    next: { block: RteBlockNode; lines: readonly string[] },
    state: WriteState,
): readonly string[] => {
    switch (gap) {
        case 'blankLine':
            return BLANK_LINE;
        case 'itemChildren':
            if (
                kindOf(next.block, state.registry) === 'list' &&
                kindOf(previous, state.registry) !== 'list' &&
                canInterruptParagraph(next.lines[0] ?? '')
            ) {
                return NO_LINES;
            }

            return BLANK_LINE;
    }
};

type WrittenBlock = { block: RteBlockNode; alternate: boolean };

/** A list that directly follows a list of the same type writes with the other marker, and the one after it switches back. */
const isAlternate = (block: RteBlockNode, previous: WrittenBlock | null, state: WriteState): boolean => {
    if (previous?.block.type !== block.type || kindOf(block, state.registry) !== 'list') {
        return false;
    }

    return !previous.alternate;
};

export const writeBlocks = (
    blocks: readonly unknown[],
    parentPath: Path,
    gap: BlockGap,
    state: WriteState,
): string[] => {
    const lines: string[] = [];
    let previous: WrittenBlock | null = null;
    for (const [index, block] of blocks.entries()) {
        const path = [...parentPath, index];
        if (!isNode<RteBlockNode>(block)) {
            reportLoss(state.losses, { path, type: typeNameOf(block) });
            continue;
        }

        const alternate = isAlternate(block, previous, state);
        const blockLines = writeBlock(block, path, alternate, state);
        if (blockLines.length === 0) {
            continue;
        }
        if (previous !== null) {
            lines.push(...linesBetween(gap, previous.block, { block, lines: blockLines }, state));
        }
        for (const line of blockLines) {
            lines.push(line);
        }
        previous = { block, alternate };
    }

    return lines;
};

/** A block holding blocks: the prefix of its form on all their lines, or none and a loss without a form. */
const writeContainer = (block: RteBlockNode, path: Path, state: WriteState): string[] => {
    const prefix = prefixOf(block, path, state);
    let gap: BlockGap = 'blankLine';
    if (state.forms.itemTypes.has(block.type)) {
        gap = 'itemChildren';
    }

    return prefixed(writeBlocks(childrenOf(block), path, gap, state), prefix);
};

type ListItemLines = { item: unknown; prefix: MarkdownLinePrefix };

/** The prefix of every item, or null when the list or any of its items has none. */
const itemPrefixesOf = (
    block: RteBlockNode,
    items: readonly unknown[],
    alternate: boolean,
    state: WriteState,
): ListItemLines[] | null => {
    const definition = state.registry.blocks.get(block.type);
    const form = state.forms.blocks.get(block.type);
    if (definition === undefined || form === undefined) {
        return null;
    }

    const value = blockValueOf(definition, block as NodeValue);
    const entries: ListItemLines[] = [];
    for (const [index, item] of items.entries()) {
        const prefix = form.write(value, { index, alternate });
        if (prefix === null) {
            return null;
        }
        entries.push({ item, prefix });
    }

    return entries;
};

/** A list: each item's lines carry the item's own prefix. Without one for every item, the items are written as blocks. */
const writeList = (block: RteBlockNode, path: Path, alternate: boolean, state: WriteState): string[] => {
    const items = childrenOf(block);
    if (items.length === 0) {
        reportLoss(state.losses, { path, type: typeNameOf(block) });

        return [];
    }

    const entries = itemPrefixesOf(block, items, alternate, state);
    if (entries === null) {
        reportLoss(state.losses, { path, type: typeNameOf(block) });

        return writeBlocks(items, path, 'blankLine', state);
    }

    const lines: string[] = [];
    for (const [index, { item, prefix }] of entries.entries()) {
        if (!isNode<RteBlockNode>(item)) {
            reportLoss(state.losses, { path: [...path, index], type: typeNameOf(item) });
            continue;
        }

        // A bare marker would read as a setext underline under a paragraph line, so an item with no lines holds the empty block.
        let itemLines = writeBlock(item, [...path, index], false, state);
        if (itemLines.length === 0) {
            itemLines = [EMPTY_BLOCK_ENTITY];
        }

        for (const line of prefixed(itemLines, prefix)) {
            lines.push(line);
        }
    }

    return lines;
};

type GridCell = { cell: RteBlockNode; path: Path; paragraph: RteBlockNode; paragraphPath: Path };

type GridRow = { row: RteBlockNode; path: Path; cells: GridCell[] };

type GridShape = { rows: GridRow[]; losses: MarkdownLoss[] };

const CELL_SEPARATOR = ' | ';
const ROW_EDGE = '|';
const DELIMITER_CELL = '---';

const roleOf = (block: RteBlockNode, state: WriteState): GridRole | undefined =>
    state.registry.blocks.get(block.type)?.gridRole;

const isSlotRole = (role: GridRole | undefined): boolean => role === 'slot' || role === 'headerSlot';

/** The cell's paragraph, or null when the cell holds anything else. */
const cellParagraphOf = (cell: RteBlockNode): RteBlockNode | null => {
    const children = childrenOf(cell);
    const [only] = children;
    if (children.length !== 1 || !isNode<RteBlockNode>(only) || only.type !== PARAGRAPH) {
        return null;
    }

    if (only.children !== undefined && !Array.isArray(only.children)) {
        return null;
    }

    return only;
};

/** Whether the cell reaches past its own column or row, which a GFM cell cannot. */
const isMerged = (cell: RteBlockNode, state: WriteState): boolean => {
    const definition = state.registry.blocks.get(cell.type);
    if (definition === undefined) {
        return false;
    }

    const { colspan, rowspan } = blockValueOf(definition, cell as NodeValue);

    return gridSpanOf(colspan) > 1 || gridSpanOf(rowspan) > 1;
};

/** The cells of a row; a cell that GFM cannot hold is reported in `losses`. */
const gridCellsOf = (row: RteBlockNode, rowPath: Path, losses: MarkdownLoss[], state: WriteState): GridCell[] => {
    const cells: GridCell[] = [];
    for (const [index, cell] of childrenOf(row).entries()) {
        const path = [...rowPath, index];
        if (!isNode<RteBlockNode>(cell)) {
            losses.push({ path, type: typeNameOf(cell) });
            continue;
        }

        // A block that is no slot cannot be a cell, so the table falls back; a slot in the wrong row stays in the table and `reportMisplacedCells` reports it.
        const paragraph = cellParagraphOf(cell);
        if (!isSlotRole(roleOf(cell, state)) || paragraph === null || isMerged(cell, state)) {
            losses.push({ path, type: typeNameOf(cell) });
            continue;
        }

        cells.push({ cell, path, paragraph, paragraphPath: [...path, 0] });
    }

    return cells;
};

/** The rows and cells of a table that GFM holds, and what it cannot hold. */
const gridShapeOf = (table: RteBlockNode, path: Path, state: WriteState): GridShape => {
    const rows: GridRow[] = [];
    const losses: MarkdownLoss[] = [];
    const prefix = formPrefixOf(table, state);
    // A table has many lines, so its form needs a prefix for every line; none, or one for a single line, falls back.
    if (typeof prefix?.rest !== 'string') {
        losses.push({ path, type: typeNameOf(table) });
    }

    for (const [index, row] of childrenOf(table).entries()) {
        const rowPath = [...path, index];
        if (!isNode<RteBlockNode>(row) || roleOf(row, state) !== 'row') {
            losses.push({ path: rowPath, type: typeNameOf(row) });
            continue;
        }

        // A row with no cell has no column to write.
        if (childrenOf(row).length === 0) {
            losses.push({ path: rowPath, type: typeNameOf(row) });
            continue;
        }

        const cells = gridCellsOf(row, rowPath, losses, state);
        rows.push({ row, path: rowPath, cells });
    }

    return { rows, losses };
};

/** A cell's text on one line, with each pipe escaped once more, which GFM's cell splitter removes on read. */
const writeGridCell = ({ paragraph, paragraphPath }: GridCell, state: WriteState): string => {
    reportGridForm(paragraph, paragraphPath, state);
    reportBlockAttributes(paragraph, paragraphPath, state);

    const text = writeInlines(paragraph, paragraphPath, 'tableCell', state);
    if (text === EMPTY_BLOCK_ENTITY) {
        return '';
    }

    return text.replaceAll(PIPE, ESCAPED_PIPE);
};

const gridLineOf = (cells: readonly string[]): string => `${ROW_EDGE} ${cells.join(CELL_SEPARATOR)} ${ROW_EDGE}`;

/** A GFM row, cell or cell paragraph carries no prefix, so a form with none, or a non-empty one, is a loss. */
const reportGridForm = (block: RteBlockNode, path: Path, state: WriteState): void => {
    if (!isEmptyPrefix(prefixOf(block, path, state))) {
        reportLoss(state.losses, { path, type: typeNameOf(block) });
    }
};

const reportGridForms = (rows: readonly GridRow[], state: WriteState): void => {
    for (const { row, path, cells } of rows) {
        reportGridForm(row, path, state);

        for (const cell of cells) {
            reportGridForm(cell.cell, cell.path, state);
        }
    }
};

/** The first row holds header cells and every later row body cells, as GFM reads them. */
const reportMisplacedCells = (rows: readonly GridRow[], state: WriteState): void => {
    for (const [rowIndex, { cells }] of rows.entries()) {
        let expected: GridRole = 'slot';
        if (rowIndex === 0) {
            expected = 'headerSlot';
        }

        for (const { cell, path } of cells) {
            if (roleOf(cell, state) !== expected) {
                reportLoss(state.losses, { path, type: typeNameOf(cell) });
            }
        }
    }
};

/** A table as GFM lines, or, where the table has no GFM form, the blocks of its cells with a loss. */
const writeGrid = (block: RteBlockNode, path: Path, state: WriteState): string[] => {
    if (childrenOf(block).length === 0) {
        reportLoss(state.losses, { path, type: typeNameOf(block) });

        return [];
    }

    const { rows, losses } = gridShapeOf(block, path, state);
    if (losses.length > 0) {
        reportLoss(state.losses, { path, type: typeNameOf(block) });
        for (const loss of losses) {
            reportLoss(state.losses, loss);
        }

        return writeBlocks(childrenOf(block), path, 'blankLine', state);
    }

    reportGridForms(rows, state);
    reportMisplacedCells(rows, state);

    let columns = 0;
    for (const { cells } of rows) {
        columns = Math.max(columns, cells.length);
    }

    const lines: string[] = [];
    for (const [rowIndex, { row, cells, path: rowPath }] of rows.entries()) {
        const written = cells.map((cell) => writeGridCell(cell, state));
        if (written.length < columns) {
            reportLoss(state.losses, { path: rowPath, type: typeNameOf(row) });
        }
        while (written.length < columns) {
            written.push('');
        }

        lines.push(gridLineOf(written));
        if (rowIndex === 0) {
            lines.push(gridLineOf(Array.from({ length: columns }, () => DELIMITER_CELL)));
        }
    }

    return prefixed(lines, prefixOf(block, path, state));
};

const writeBlock = (block: RteBlockNode, path: Path, alternate: boolean, state: WriteState): string[] => {
    if (path.length > MAX_DEPTH) {
        reportLoss(state.losses, { path, type: typeNameOf(block) });

        return [];
    }

    if (block.children !== undefined && !Array.isArray(block.children)) {
        reportLoss(state.losses, { path, type: typeNameOf(block) });
    }

    switch (kindOf(block, state.registry)) {
        case 'text':
            return writeTextBlock(block, path, state);
        case 'code':
            return writeCodeBlock(block, path, state);
        case 'list':
            return writeList(block, path, alternate, state);
        case 'grid':
            return writeGrid(block, path, state);
        case 'container':
            return writeContainer(block, path, state);
        case 'void':
            return writeVoidBlock(block, path, state);
    }
};
