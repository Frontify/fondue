/* (c) Copyright Frontify Ltd., all rights reserved. */

import { readAlignment } from './alignment';
import { copyValue, createCopyBudget, isCopyBudgetExhausted, isDeepEqual, setOwn } from './copyValue';
import { isLegacyText } from './legacyNode';
import { MAX_COPIED_VALUES, MAX_DEPTH } from './limits';
import { appendInlineElement } from './mapLegacyInline';
import {
    type MappingContext,
    type OpenNode,
    type TextStyleSource,
    appendTextLeaf,
    keepWhole,
    mergeAdjacentText,
    report,
} from './mapLegacyText';
import {
    type ConvertLegacyRichTextOptions,
    type LegacyElement,
    type LegacyNode,
    type LegacyRichTextPath,
    type LegacyRichTextReaderDiagnostic,
    type LegacyRichTextTree,
    type LegacyText,
    type OpenBlock,
    type OpenInline,
    type TextStyleName,
} from './types';
import {
    ACTIVE_COLUMN_BREAK,
    BASE_CHECK_INDENT,
    BLOCK_KEYS,
    INACTIVE_COLUMN_BREAK,
    KEPT_WHOLE_TYPES,
    MAX_INDENT_STEP,
    LEGACY_ALIGN_KEY,
    LEGACY_BREAK_AFTER_COLUMN_KEY,
    LEGACY_BULLET_LIST_TYPE,
    LEGACY_CHECKBOX_ITEM_TYPE,
    LEGACY_CHECKED_KEY,
    LEGACY_INDENT_KEY,
    LEGACY_LIST_ITEM_PARAGRAPH_TYPE,
    LEGACY_LIST_ITEM_TYPE,
    LEGACY_NUMBERED_LIST_TYPE,
    LEGACY_PARAGRAPH_TYPE,
    LEGACY_QUOTE_TYPE,
    LEGACY_SAME_LINE_TYPES,
    LEGACY_TEXT_STYLE_KEY,
    RESERVED_BLOCK_KEYS,
    RESERVED_CHECK_ITEM_KEYS,
    TEXT_STYLE_NAME_LIST,
    isCheckListTextStyle,
} from './vocabulary';

type FromLegacyTreeOptions = Pick<ConvertLegacyRichTextOptions, 'resolveMention'>;
type FromLegacyTreeResult =
    | { status: 'mapped'; blocks: OpenBlock[]; diagnostics: LegacyRichTextReaderDiagnostic[] }
    | { status: 'limit-exceeded' }
    | { status: 'reserved-type'; path: LegacyRichTextPath };

type BlockPosition = 'topLevel' | 'nested';
/** Where a legacy block sits: at the top level, inside a list item, or as a child of a list. */
export type LegacyBlockPosition = BlockPosition | 'listChild';
/** The parts of an element that decide whether the reader keeps it whole. */
type WholeCandidate = { type: string; children: readonly unknown[] };
type TextBlockSpec = { type: 'paragraph' } | { type: 'quote' } | { type: 'textStyle'; style: TextStyleName };
type ListType = 'bulletList' | 'numberedList';
type BlockEntry = { positions: readonly BlockPosition[] } & (
    | { kind: 'text'; spec: TextBlockSpec }
    | { kind: 'list'; listType: ListType }
);

type BlockOptions = { path: LegacyRichTextPath; position: BlockPosition; context: MappingContext };
type InlineOptions = {
    parentPath: LegacyRichTextPath;
    firstIndex: number;
    blockStyle: string;
    styleSource: TextStyleSource;
    context: MappingContext;
};
type UndeclaredPropertiesOptions = {
    element: LegacyElement;
    acceptedKeys: readonly string[];
    reservedKeys: readonly string[];
    target: object;
    path: LegacyRichTextPath;
    context: MappingContext;
};

type CheckItem = { node: OpenNode; children: OpenBlock[]; indent: number; breaksColumn: boolean };
type CheckListFrame = { items: OpenBlock[]; itemChildren: OpenBlock[]; indent: number };
type CheckPlacementOptions = {
    frames: CheckListFrame[];
    item: CheckItem;
    path: LegacyRichTextPath;
    context: MappingContext;
};
type CheckItemPlacement = 'placed' | 'limit-exceeded';
type CheckRunMapping = { status: 'mapped'; blocks: OpenBlock[]; nextIndex: number } | { status: 'limit-exceeded' };
type TopLevelMapping = { status: 'mapped'; blocks: OpenBlock[] } | { status: 'limit-exceeded' };
type ListItemChild = { kind: 'inline' } | { kind: 'element'; element: LegacyElement };
type ColumnBreakReading = 'starts-column' | 'starts-column-kept' | 'no-break' | 'unread';
/** The paths of the active column breaks on list item paragraphs; a list does not split across columns, so they move after the list. */
type ListBreakPaths = LegacyRichTextPath[];
type MappedBlocks = { blocks: OpenBlock[]; listBreaks: ListBreakPaths };
type MappedNode = { node: OpenBlock; listBreaks: ListBreakPaths };

const DEFAULT_BLOCK_STYLE = LEGACY_PARAGRAPH_TYPE;
const QUOTE_BLOCK_STYLE = LEGACY_QUOTE_TYPE;

const TOP_LEVEL_ONLY: readonly BlockPosition[] = ['topLevel'];
const NESTED_ONLY: readonly BlockPosition[] = ['nested'];
const TOP_LEVEL_AND_NESTED: readonly BlockPosition[] = ['topLevel', 'nested'];

// A Map, because a stored type such as `constructor` must not find a member of Object.prototype.
const BLOCK_ENTRIES = new Map<string, BlockEntry>([
    [LEGACY_PARAGRAPH_TYPE, { positions: TOP_LEVEL_ONLY, kind: 'text', spec: { type: 'paragraph' } }],
    [LEGACY_QUOTE_TYPE, { positions: TOP_LEVEL_ONLY, kind: 'text', spec: { type: 'quote' } }],
    [LEGACY_LIST_ITEM_PARAGRAPH_TYPE, { positions: NESTED_ONLY, kind: 'text', spec: { type: 'paragraph' } }],
    [LEGACY_BULLET_LIST_TYPE, { positions: TOP_LEVEL_AND_NESTED, kind: 'list', listType: 'bulletList' }],
    [LEGACY_NUMBERED_LIST_TYPE, { positions: TOP_LEVEL_AND_NESTED, kind: 'list', listType: 'numberedList' }],
    ...TEXT_STYLE_NAME_LIST.map((style): [string, BlockEntry] => {
        return [style, { positions: TOP_LEVEL_ONLY, kind: 'text', spec: { type: 'textStyle', style } }];
    }),
]);

const copyUndeclaredProperties = (options: UndeclaredPropertiesOptions): void => {
    const { element, acceptedKeys, reservedKeys, target, path, context } = options;

    for (const key of Object.keys(element)) {
        if (acceptedKeys.includes(key)) {
            continue;
        }

        report(context, 'unknown-property', path);
        if (!reservedKeys.includes(key)) {
            setOwn(target, key, copyValue(element[key], context.copyBudget));
        }
    }
};

// Fondue's align is a string union, so a value of another type is reported and left out.
const readNonStringAlignKeys = (element: LegacyElement): string[] => {
    if (typeof element[LEGACY_ALIGN_KEY] === 'string') {
        return [];
    }

    return [LEGACY_ALIGN_KEY];
};

// Legacy marks the blocks past the last column inactive when the column count goes down, and draws no break for them.
const readStoredColumnBreak = (element: LegacyElement): ColumnBreakReading => {
    switch (element[LEGACY_BREAK_AFTER_COLUMN_KEY]) {
        case ACTIVE_COLUMN_BREAK:
            return 'starts-column';
        case INACTIVE_COLUMN_BREAK:
            return 'no-break';
        default:
            return 'unread';
    }
};

const readColumnBreak = (element: LegacyElement, position: BlockPosition): ColumnBreakReading => {
    if (position === 'nested') {
        return 'unread';
    }

    return readStoredColumnBreak(element);
};

// Whether a list ends in a paragraph, where the writer puts the break that follows the list.
const endsInParagraph = (items: readonly OpenBlock[]): boolean => {
    const content = items[items.length - 1]?.children;
    if (!Array.isArray(content)) {
        return false;
    }

    return content[content.length - 1]?.type === 'paragraph';
};

// A list that ends in a paragraph keeps an active break on the list itself, so the writer puts it back there and not on the paragraph.
const readListColumnBreak = (
    element: LegacyElement,
    position: BlockPosition,
    items: readonly OpenBlock[],
): ColumnBreakReading => {
    const reading = readColumnBreak(element, position);
    if (reading === 'starts-column' && endsInParagraph(items)) {
        return 'starts-column-kept';
    }

    return reading;
};

/** Accepts the column break legacy reads on a block, and keeps an inactive one, or one the writer would not place there, so it is written back unchanged. */
const acceptColumnBreak = (reading: ColumnBreakReading, target: object, acceptedKeys: string[]): void => {
    switch (reading) {
        case 'starts-column':
            acceptedKeys.push(LEGACY_BREAK_AFTER_COLUMN_KEY);
            break;
        case 'starts-column-kept':
            acceptedKeys.push(LEGACY_BREAK_AFTER_COLUMN_KEY);
            setOwn(target, LEGACY_BREAK_AFTER_COLUMN_KEY, ACTIVE_COLUMN_BREAK);
            break;
        case 'no-break':
            acceptedKeys.push(LEGACY_BREAK_AFTER_COLUMN_KEY);
            setOwn(target, LEGACY_BREAK_AFTER_COLUMN_KEY, INACTIVE_COLUMN_BREAK);
            break;
        case 'unread':
            break;
    }
};

/** Accepts the text style legacy's check list button leaves on a block, and keeps it so it is written back unchanged. */
const acceptCheckListTextStyle = (element: LegacyElement, target: object, acceptedKeys: string[]): void => {
    if (!isCheckListTextStyle(element[LEGACY_TEXT_STYLE_KEY])) {
        return;
    }

    acceptedKeys.push(LEGACY_TEXT_STYLE_KEY);
    setOwn(target, LEGACY_TEXT_STYLE_KEY, LEGACY_CHECKBOX_ITEM_TYPE);
};

// Legacy draws a list item's text in its text's style, and the text of a block in the style of the block.
const readStyleSource = (position: BlockPosition): TextStyleSource => {
    switch (position) {
        case 'topLevel':
            return 'block';
        case 'nested':
            return 'item';
    }
};

const mapInline = (nodes: LegacyNode[], options: InlineOptions): OpenInline[] => {
    const { parentPath, firstIndex, blockStyle, styleSource, context } = options;
    const inlines: OpenInline[] = [];

    for (let index = 0; index < nodes.length; index++) {
        const node = nodes[index]!;
        const path = [...parentPath, firstIndex + index];

        if (isLegacyText(node)) {
            appendTextLeaf(inlines, node, { path, blockStyle, styleSource, context });
        } else {
            appendInlineElement(inlines, node, { path, blockStyle, styleSource, context });
        }
    }

    return mergeAdjacentText(inlines);
};

const mapTextBlock = (element: LegacyElement, spec: TextBlockSpec, options: BlockOptions): OpenNode => {
    const { path, position, context } = options;
    const node: OpenNode = { type: spec.type };
    const acceptedKeys = [...BLOCK_KEYS];
    let blockStyle = DEFAULT_BLOCK_STYLE;
    let styleSource: TextStyleSource = 'block';

    // Only a list item's text is nested-only, so a nested text block is drawn in its text's style.
    if (position === 'nested') {
        styleSource = 'item';
    }

    switch (spec.type) {
        case 'paragraph':
            acceptCheckListTextStyle(element, node, acceptedKeys);
            break;
        case 'quote':
            blockStyle = QUOTE_BLOCK_STYLE;
            break;
        case 'textStyle':
            node.style = spec.style;
            blockStyle = spec.style;
            break;
    }

    const align = readAlignment(element[LEGACY_ALIGN_KEY]);
    if (align !== undefined) {
        node.align = align;
        acceptedKeys.push(LEGACY_ALIGN_KEY);
    }

    acceptColumnBreak(readStoredColumnBreak(element), node, acceptedKeys);

    copyUndeclaredProperties({
        element,
        acceptedKeys,
        reservedKeys: [...RESERVED_BLOCK_KEYS, ...readNonStringAlignKeys(element)],
        target: node,
        path,
        context,
    });
    node.children = mapInline(element.children, {
        parentPath: path,
        firstIndex: 0,
        blockStyle,
        styleSource,
        context,
    });

    return node;
};

const mapStrayText = (text: LegacyText, options: InlineOptions): OpenNode => {
    report(options.context, 'unknown-element', [...options.parentPath, options.firstIndex]);

    return { type: 'paragraph', children: mapInline([text], options) };
};

const readListItemChild = (node: LegacyNode): ListItemChild => {
    if (isLegacyText(node) || LEGACY_SAME_LINE_TYPES.includes(node.type)) {
        return { kind: 'inline' };
    }

    return { kind: 'element', element: node };
};

const readBlockEntry = (element: WholeCandidate, position: BlockPosition): BlockEntry | undefined => {
    const entry = BLOCK_ENTRIES.get(element.type);
    if (!entry?.positions.includes(position)) {
        return undefined;
    }

    return entry;
};

const isEmptyList = (entry: BlockEntry, element: WholeCandidate): boolean => {
    return entry.kind === 'list' && element.children.length === 0;
};

/** Whether the reader keeps an element at this position whole, rather than mapping it to a block. */
export const isKeptWholeAt = (element: WholeCandidate, position: LegacyBlockPosition): boolean => {
    switch (position) {
        case 'topLevel':
            return element.type !== LEGACY_CHECKBOX_ITEM_TYPE && readBlockEntry(element, position) === undefined;
        case 'nested':
            // The reader takes a same-line type in a list item as inline content of a paragraph.
            if (LEGACY_SAME_LINE_TYPES.includes(element.type)) {
                return false;
            }

            return readBlockEntry(element, position) === undefined;
        case 'listChild':
            return element.type !== LEGACY_LIST_ITEM_TYPE;
    }
};

/** The path of an active column break on a list item paragraph, which the reader moves after the list. */
const readParagraphListBreaks = (element: LegacyElement, options: BlockOptions): ListBreakPaths => {
    if (options.position === 'nested' && readStoredColumnBreak(element) === 'starts-column') {
        return [options.path];
    }

    return [];
};

const mapBlock = (entry: BlockEntry, element: LegacyElement, options: BlockOptions): MappedNode => {
    if (isEmptyList(entry, element)) {
        // The new format has no empty list, so the reader gives the empty paragraph the editor shows for one.
        report(options.context, 'list-empty', options.path);

        return { node: { type: 'paragraph', children: [] }, listBreaks: [] };
    }

    switch (entry.kind) {
        case 'text':
            return {
                node: mapTextBlock(element, entry.spec, options),
                listBreaks: readParagraphListBreaks(element, options),
            };
        case 'list':
            return mapList(element, entry.listType, options);
    }
};

const findInlineRunEnd = (nodes: LegacyNode[], start: number): number => {
    let end = start + 1;
    while (end < nodes.length && readListItemChild(nodes[end]!).kind === 'inline') {
        end += 1;
    }

    return end;
};

/** Maps the children of an element that holds blocks: each run of inline children is one paragraph, and an empty element gets an empty paragraph. */
const mapBlockContent = (
    element: LegacyElement,
    path: LegacyRichTextPath,
    position: BlockPosition,
    context: MappingContext,
): MappedBlocks => {
    const blocks: OpenBlock[] = [];
    const listBreaks: ListBreakPaths = [];
    let index = 0;

    while (index < element.children.length) {
        const child = readListItemChild(element.children[index]!);
        switch (child.kind) {
            case 'inline': {
                const end = findInlineRunEnd(element.children, index);

                blocks.push({
                    type: 'paragraph',
                    children: mapInline(element.children.slice(index, end), {
                        parentPath: path,
                        firstIndex: index,
                        blockStyle: DEFAULT_BLOCK_STYLE,
                        styleSource: readStyleSource(position),
                        context,
                    }),
                });
                index = end;
                break;
            }
            case 'element': {
                const mapped = mapBlockElement(child.element, [...path, index], position, context);

                blocks.push(...mapped.blocks);
                listBreaks.push(...mapped.listBreaks);
                index += 1;
                break;
            }
        }
    }

    if (blocks.length === 0) {
        blocks.push({ type: 'paragraph', children: [] });
    }

    return { blocks, listBreaks };
};

// An unknown element is replaced by its content, so a person still sees the text it held.
const liftBlockContent = (
    element: LegacyElement,
    path: LegacyRichTextPath,
    position: BlockPosition,
    context: MappingContext,
): MappedBlocks => {
    report(context, 'unknown-element', path);

    return mapBlockContent(element, path, position, context);
};

const mapUnknownBlock = (
    element: LegacyElement,
    path: LegacyRichTextPath,
    position: BlockPosition,
    context: MappingContext,
): MappedBlocks => {
    if (KEPT_WHOLE_TYPES.has(element.type)) {
        return { blocks: [keepWhole(element, path, context)], listBreaks: [] };
    }

    return liftBlockContent(element, path, position, context);
};

const mapBlockElement = (
    element: LegacyElement,
    path: LegacyRichTextPath,
    position: BlockPosition,
    context: MappingContext,
): MappedBlocks => {
    const entry = readBlockEntry(element, position);
    if (entry === undefined) {
        return mapUnknownBlock(element, path, position, context);
    }

    const { node, listBreaks } = mapBlock(entry, element, { path, position, context });
    const blocks: OpenBlock[] = [node];
    // A list item paragraph's break moves up to the list it sits in, which is a top-level block.
    if (position === 'nested') {
        return { blocks, listBreaks };
    }

    if (readColumnBreak(element, position) === 'starts-column' || listBreaks.length > 0) {
        blocks.push({ type: 'columnBreak' });
    }

    return { blocks, listBreaks: [] };
};

const mapListItem = (element: LegacyElement, path: LegacyRichTextPath, context: MappingContext): MappedNode => {
    const node: OpenNode = { type: 'listItem' };

    copyUndeclaredProperties({
        element,
        acceptedKeys: BLOCK_KEYS,
        reservedKeys: RESERVED_BLOCK_KEYS,
        target: node,
        path,
        context,
    });

    const content = mapBlockContent(element, path, 'nested', context);
    node.children = content.blocks;

    return { node, listBreaks: content.listBreaks };
};

const mapListChild = (child: LegacyElement, path: LegacyRichTextPath, context: MappingContext): MappedNode => {
    if (child.type === LEGACY_LIST_ITEM_TYPE) {
        return mapListItem(child, path, context);
    }

    if (KEPT_WHOLE_TYPES.has(child.type)) {
        return { node: keepWhole(child, path, context), listBreaks: [] };
    }

    const lifted = liftBlockContent(child, path, 'nested', context);

    return { node: { type: 'listItem', children: lifted.blocks }, listBreaks: lifted.listBreaks };
};

/** The path of the last paragraph of a list: the last child of its last item, which is where the writer puts the break after the list. */
const readListEndPath = (list: LegacyElement, path: LegacyRichTextPath): LegacyRichTextPath | undefined => {
    const lastIndex = list.children.length - 1;
    const lastItem = list.children[lastIndex];
    if (lastItem === undefined || isLegacyText(lastItem)) {
        return undefined;
    }

    return [...path, lastIndex, lastItem.children.length - 1];
};

const reportMovedListBreaks = (
    listBreaks: ListBreakPaths,
    endPath: LegacyRichTextPath | undefined,
    context: MappingContext,
): void => {
    for (const breakPath of listBreaks) {
        if (!isDeepEqual(breakPath, endPath)) {
            report(context, 'column-break-moved', breakPath);
        }
    }
};

const mapList = (element: LegacyElement, listType: ListType, options: BlockOptions): MappedNode => {
    const { path, position, context } = options;
    const node: OpenNode = { type: listType };
    const children: OpenBlock[] = [];
    const listBreaks: ListBreakPaths = [];
    const acceptedKeys = [...BLOCK_KEYS];

    for (let index = 0; index < element.children.length; index++) {
        const child = element.children[index]!;
        const childPath = [...path, index];

        if (isLegacyText(child)) {
            const paragraph = mapStrayText(child, {
                parentPath: path,
                firstIndex: index,
                blockStyle: DEFAULT_BLOCK_STYLE,
                styleSource: 'item',
                context,
            });
            children.push({ type: 'listItem', children: [paragraph] });
        } else {
            const mapped = mapListChild(child, childPath, context);

            children.push(mapped.node);
            listBreaks.push(...mapped.listBreaks);
        }
    }

    acceptColumnBreak(readListColumnBreak(element, position, children), node, acceptedKeys);

    copyUndeclaredProperties({ element, acceptedKeys, reservedKeys: RESERVED_BLOCK_KEYS, target: node, path, context });
    node.children = children;

    // A nested list leaves its breaks to the top-level list it sits in, which owns the one break that follows.
    if (position === 'topLevel') {
        reportMovedListBreaks(listBreaks, readListEndPath(element, path), context);
    }

    return { node, listBreaks };
};

const buildCheckItem = (element: LegacyElement, path: LegacyRichTextPath, context: MappingContext): CheckItem => {
    const node: OpenNode = { type: 'checkItem' };
    const acceptedKeys = [...BLOCK_KEYS];
    let indent = BASE_CHECK_INDENT;

    const legacyIndent = element[LEGACY_INDENT_KEY];
    const checked = element[LEGACY_CHECKED_KEY];
    if (typeof legacyIndent === 'number' && Number.isInteger(legacyIndent) && legacyIndent >= BASE_CHECK_INDENT) {
        indent = legacyIndent;
        acceptedKeys.push(LEGACY_INDENT_KEY);
    }

    if (typeof checked === 'boolean') {
        acceptedKeys.push(LEGACY_CHECKED_KEY);
        if (checked) {
            node.checked = true;
        }
    }

    acceptCheckListTextStyle(element, node, acceptedKeys);

    const columnBreak = readColumnBreak(element, 'topLevel');
    acceptColumnBreak(columnBreak, node, acceptedKeys);

    const paragraph: OpenNode = { type: 'paragraph' };
    const align = readAlignment(element[LEGACY_ALIGN_KEY]);
    if (align !== undefined) {
        paragraph.align = align;
        acceptedKeys.push(LEGACY_ALIGN_KEY);
    }

    paragraph.children = mapInline(element.children, {
        parentPath: path,
        firstIndex: 0,
        blockStyle: DEFAULT_BLOCK_STYLE,
        styleSource: 'item',
        context,
    });

    copyUndeclaredProperties({
        element,
        acceptedKeys,
        reservedKeys: [...RESERVED_CHECK_ITEM_KEYS, ...readNonStringAlignKeys(element)],
        target: node,
        path,
        context,
    });

    const children: OpenBlock[] = [paragraph];
    node.children = children;

    return { node, children, indent, breaksColumn: columnBreak === 'starts-column' };
};

const openCheckList = (blocks: OpenBlock[], options: CheckPlacementOptions): void => {
    const { frames, item, path, context } = options;
    const items: OpenBlock[] = [item.node];
    blocks.push({ type: 'checkList', children: items });
    frames.push({ items, itemChildren: item.children, indent: item.indent });

    if (item.indent > BASE_CHECK_INDENT) {
        report(context, 'indent-jump', path);
    }
};

const nestCheckItem = (options: CheckPlacementOptions): CheckItemPlacement => {
    const { frames, item, path, context } = options;

    while (frames.length >= 2 && frames[frames.length - 2]!.indent >= item.indent) {
        frames.pop();
    }

    const frame = frames[frames.length - 1]!;
    if (frame.indent >= item.indent) {
        frame.items.push(item.node);
        frame.itemChildren = item.children;
        frame.indent = item.indent;

        return 'placed';
    }

    const items: OpenBlock[] = [item.node];
    frame.itemChildren.push({ type: 'checkList', children: items });

    if (item.indent - frame.indent > MAX_INDENT_STEP) {
        report(context, 'indent-jump', path);
    }

    frames.push({ items, itemChildren: item.children, indent: item.indent });
    if (frames.length > MAX_DEPTH) {
        return 'limit-exceeded';
    }

    return 'placed';
};

const mapCheckRun = (tree: LegacyRichTextTree, startIndex: number, context: MappingContext): CheckRunMapping => {
    const blocks: OpenBlock[] = [];
    const frames: CheckListFrame[] = [];
    let index = startIndex;

    while (index < tree.length) {
        const element = tree[index]!;
        if (isLegacyText(element) || element.type !== LEGACY_CHECKBOX_ITEM_TYPE) {
            break;
        }

        const path = [index];
        const item = buildCheckItem(element, path, context);

        const placement: CheckPlacementOptions = { frames, item, path, context };
        if (frames.length === 0) {
            openCheckList(blocks, placement);
        } else {
            switch (nestCheckItem(placement)) {
                case 'placed':
                    break;
                case 'limit-exceeded':
                    return { status: 'limit-exceeded' };
            }
        }

        index += 1;
        if (item.breaksColumn) {
            blocks.push({ type: 'columnBreak' });
            break;
        }
    }

    return { status: 'mapped', blocks, nextIndex: index };
};

const mapTopLevel = (tree: LegacyRichTextTree, context: MappingContext): TopLevelMapping => {
    const blocks: OpenBlock[] = [];
    let index = 0;

    while (index < tree.length) {
        const node = tree[index]!;

        if (isLegacyText(node)) {
            blocks.push(
                mapStrayText(node, {
                    parentPath: [],
                    firstIndex: index,
                    blockStyle: DEFAULT_BLOCK_STYLE,
                    styleSource: 'block',
                    context,
                }),
            );
            index += 1;
            continue;
        }

        if (node.type === LEGACY_CHECKBOX_ITEM_TYPE) {
            const run = mapCheckRun(tree, index, context);
            if (run.status === 'limit-exceeded') {
                return run;
            }

            blocks.push(...run.blocks);
            index = run.nextIndex;
            continue;
        }

        blocks.push(...mapBlockElement(node, [index], 'topLevel', context).blocks);
        index += 1;
    }

    return { status: 'mapped', blocks };
};

/** Maps a validated legacy tree to blocks of the open document, listing every place a human should look at. */
export const fromLegacyTree = (tree: LegacyRichTextTree, options: FromLegacyTreeOptions): FromLegacyTreeResult => {
    const context: MappingContext = {
        diagnostics: [],
        copyBudget: createCopyBudget(MAX_COPIED_VALUES),
        resolveMention: options.resolveMention,
    };
    const mapping = mapTopLevel(tree, context);
    if (mapping.status === 'limit-exceeded' || isCopyBudgetExhausted(context.copyBudget)) {
        return { status: 'limit-exceeded' };
    }

    if (context.reservedTypePath !== undefined) {
        return { status: 'reserved-type', path: context.reservedTypePath };
    }

    return { status: 'mapped', blocks: mapping.blocks, diagnostics: context.diagnostics };
};
