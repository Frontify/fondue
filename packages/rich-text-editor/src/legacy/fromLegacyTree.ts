/* (c) Copyright Frontify Ltd., all rights reserved. */

import { readAlignment } from './alignment';
import {
    type BlockEntry,
    type BlockPosition,
    type LiftedCode,
    type ListType,
    type TextBlockSpec,
    readBlockReading,
} from './blockEntries';
import { readCheckIndent } from './checkIndent';
import { hasColumnLeft } from './columnBreaks';
import { createCopyBudget, isCopyBudgetExhausted, isDeepEqual, setOwn } from './copyValue';
import { isLegacyText } from './legacyNode';
import { MAX_COPIED_VALUES, MAX_DEPTH } from './limits';
import { type InlineChildrenOptions, appendInlineChildren } from './mapLegacyInline';
import {
    type MappingContext,
    type OpenNode,
    type TextStyleSource,
    copyUndeclaredProperties,
    mergeAdjacentText,
    readUniformItemStyle,
    report,
} from './mapLegacyText';
import {
    type Alignment,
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
    MAX_INDENT_STEP,
    LEGACY_ALIGN_KEY,
    LEGACY_BREAK_AFTER_COLUMN_KEY,
    LEGACY_CHECKBOX_ITEM_TYPE,
    LEGACY_CHECKED_KEY,
    LEGACY_INDENT_KEY,
    LEGACY_PARAGRAPH_ALIAS_TYPE,
    LEGACY_PARAGRAPH_TYPE,
    LEGACY_QUOTE_TYPE,
    LEGACY_TEXT_STYLE_KEY,
    RESERVED_BLOCK_KEYS,
    RESERVED_CHECK_ITEM_KEYS,
} from './vocabulary';

type FromLegacyTreeOptions = Pick<ConvertLegacyRichTextOptions, 'resolveMention'> &
    Required<Pick<ConvertLegacyRichTextOptions, 'columns'>>;
type FromLegacyTreeResult =
    | { status: 'mapped'; blocks: OpenBlock[]; diagnostics: LegacyRichTextReaderDiagnostic[] }
    | { status: 'limit-exceeded' };

/** `columnBreak` is the break the block stores, read once for the block. */
type BlockOptions = {
    path: LegacyRichTextPath;
    position: BlockPosition;
    columnBreak: ColumnBreakReading;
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
type ColumnBreakReading = 'starts-column' | 'starts-column-kept' | 'past-last-column' | 'no-break' | 'unread';
/** The paths of the active column breaks on list item paragraphs; a list does not split across columns, so they move after the list. */
type ListBreakPaths = LegacyRichTextPath[];

const DEFAULT_BLOCK_STYLE = LEGACY_PARAGRAPH_TYPE;
const QUOTE_BLOCK_STYLE = LEGACY_QUOTE_TYPE;

// Fondue's align is a string union, so a value of another type is reported and left out.
const readNonStringAlignKeys = (element: LegacyElement): string[] => {
    if (typeof element[LEGACY_ALIGN_KEY] === 'string') {
        return [];
    }

    return [LEGACY_ALIGN_KEY];
};

// Legacy marks the blocks past the last column inactive when the column count goes down, and draws no break for them.
const readStoredColumnBreak = (element: LegacyElement, context: MappingContext): ColumnBreakReading => {
    switch (element[LEGACY_BREAK_AFTER_COLUMN_KEY]) {
        case ACTIVE_COLUMN_BREAK:
            // Past the last column an active break starts nothing, so it is kept as stored like an inactive one.
            if (hasColumnLeft(context.columnBreaks, context.columns)) {
                return 'starts-column';
            }

            return 'past-last-column';
        case INACTIVE_COLUMN_BREAK:
            return 'no-break';
        default:
            return 'unread';
    }
};

const readBlockOptions = (
    element: LegacyElement,
    path: LegacyRichTextPath,
    position: BlockPosition,
    context: MappingContext,
): BlockOptions => {
    return { path, position, columnBreak: readStoredColumnBreak(element, context), context };
};

// A list item paragraph's break moves up to the list it sits in, so only a top-level block places one.
const placeColumnBreak = (reading: ColumnBreakReading, position: BlockPosition): ColumnBreakReading => {
    if (position === 'nested') {
        return 'unread';
    }

    return reading;
};

/** Puts a column break after a block and counts it, as the writer counts the breaks it writes. */
const appendColumnBreak = (blocks: OpenBlock[], context: MappingContext): void => {
    blocks.push({ type: 'columnBreak' });
    context.columnBreaks += 1;
};

// Whether a list ends in a paragraph, where the writer puts the break that follows the list.
const endsInParagraph = (items: readonly OpenBlock[]): boolean => {
    const content = items[items.length - 1]?.children;
    if (!Array.isArray(content)) {
        return false;
    }

    const lastType = content[content.length - 1]?.type;

    return lastType === 'paragraph' || lastType === 'textStyle';
};

// A list that ends in a paragraph keeps an active break on the list itself, so the writer puts it back there and not on the paragraph.
const readListColumnBreak = (
    columnBreak: ColumnBreakReading,
    position: BlockPosition,
    items: readonly OpenBlock[],
): ColumnBreakReading => {
    const reading = placeColumnBreak(columnBreak, position);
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
        case 'past-last-column':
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

/** Accepts a text style on a block or check item, and keeps it so it is written back unchanged; legacy draws a block by its type and ignores it. */
const acceptElementTextStyle = (element: LegacyElement, target: object, acceptedKeys: string[]): void => {
    const textStyle = element[LEGACY_TEXT_STYLE_KEY];
    if (typeof textStyle !== 'string') {
        return;
    }

    acceptedKeys.push(LEGACY_TEXT_STYLE_KEY);
    setOwn(target, LEGACY_TEXT_STYLE_KEY, textStyle);
};

// Legacy draws a list item's text in its text's style, and the text of a block in the style of the block.
const readStyleSource = (position: BlockPosition): TextStyleSource => {
    switch (position) {
        case 'topLevel':
            return { kind: 'block' };
        case 'nested':
            return { kind: 'item' };
    }
};

const readItemStyleSource = (style: TextStyleName | undefined): TextStyleSource => {
    if (style === undefined) {
        return { kind: 'item' };
    }

    return { kind: 'styledItem', style };
};

const mapInline = (nodes: LegacyNode[], options: InlineChildrenOptions): OpenInline[] => {
    const inlines: OpenInline[] = [];

    appendInlineChildren(inlines, nodes, options);

    return mergeAdjacentText(inlines);
};

// A list item paragraph whose text is one text style is a block of that style, as the run of a list item is.
const readParagraphItemStyle = (
    element: LegacyElement,
    spec: TextBlockSpec,
    styleSource: TextStyleSource,
): TextStyleName | undefined => {
    if (spec.type !== 'paragraph' || styleSource.kind !== 'item') {
        return undefined;
    }

    return readUniformItemStyle(element.children, undefined);
};

const mapTextBlock = (
    element: LegacyElement,
    spec: TextBlockSpec,
    styleSource: TextStyleSource,
    options: BlockOptions,
): OpenNode => {
    const { path, columnBreak, context } = options;
    const node: OpenNode = { type: spec.type };
    const acceptedKeys = [...BLOCK_KEYS];
    let blockStyle = DEFAULT_BLOCK_STYLE;

    switch (spec.type) {
        case 'paragraph':
            break;
        case 'quote':
            blockStyle = QUOTE_BLOCK_STYLE;
            break;
        case 'textStyle':
            node.style = spec.style;
            blockStyle = spec.style;
            break;
    }

    acceptElementTextStyle(element, node, acceptedKeys);

    const itemStyle = readParagraphItemStyle(element, spec, styleSource);
    let childStyleSource = styleSource;
    if (itemStyle !== undefined) {
        node.type = 'textStyle';
        node.style = itemStyle;
        childStyleSource = readItemStyleSource(itemStyle);
    }

    const align = readAlignment(element[LEGACY_ALIGN_KEY]);
    if (align !== undefined) {
        node.align = align;
        acceptedKeys.push(LEGACY_ALIGN_KEY);
    }

    acceptColumnBreak(columnBreak, node, acceptedKeys);

    copyUndeclaredProperties({
        element,
        acceptedKeys,
        reservedKeys: [...RESERVED_BLOCK_KEYS, ...readNonStringAlignKeys(element)],
        target: node,
        path,
        context,
    });
    node.children = mapInline(element.children, {
        path,
        firstIndex: 0,
        blockStyle,
        styleSource: childStyleSource,
        context,
    });

    return node;
};

type ItemParagraphOptions = {
    path: LegacyRichTextPath;
    firstIndex: number;
    align: Alignment | undefined;
    context: MappingContext;
};

/** The paragraph of a list or check item. When every text leaf of the run shares one text style, the paragraph is a text style block and its leaves do not carry the style. */
const mapItemParagraph = (nodes: LegacyNode[], options: ItemParagraphOptions): OpenNode => {
    const { path, firstIndex, align, context } = options;
    const style = readUniformItemStyle(nodes, undefined);
    const node: OpenNode = { type: 'paragraph' };

    if (style !== undefined) {
        node.type = 'textStyle';
        node.style = style;
    }

    if (align !== undefined) {
        node.align = align;
    }

    node.children = mapInline(nodes, {
        path,
        firstIndex,
        blockStyle: DEFAULT_BLOCK_STYLE,
        styleSource: readItemStyleSource(style),
        context,
    });

    return node;
};

const mapStrayText = (text: LegacyText, options: InlineChildrenOptions): OpenNode => {
    report(options.context, 'unknown-element', [...options.path, options.firstIndex]);

    return { type: 'paragraph', children: mapInline([text], options) };
};

const mapStrayItemText = (text: LegacyText, options: InlineChildrenOptions): OpenNode => {
    report(options.context, 'unknown-element', [...options.path, options.firstIndex]);

    return mapItemParagraph([text], {
        path: options.path,
        firstIndex: options.firstIndex,
        align: undefined,
        context: options.context,
    });
};

const readListItemChild = (node: LegacyNode): ListItemChild => {
    // A same-line type is inline in the content of any block, so it reads as at a list item.
    if (isLegacyText(node) || readBlockReading(node, 'nested').kind === 'inline') {
        return { kind: 'inline' };
    }

    return { kind: 'element', element: node };
};

const isEmptyList = (entry: BlockEntry, element: LegacyElement): boolean => {
    return entry.kind === 'list' && element.children.length === 0;
};

const mapEmptyList = (options: BlockOptions): OpenNode => {
    const node: OpenNode = { type: 'paragraph' };

    // Past the last column an active break starts nothing, so it is kept on the paragraph as on a text block.
    if (placeColumnBreak(options.columnBreak, options.position) === 'past-last-column') {
        setOwn(node, LEGACY_BREAK_AFTER_COLUMN_KEY, ACTIVE_COLUMN_BREAK);
    }

    node.children = [];

    return node;
};

const startsColumn = (element: LegacyElement, context: MappingContext): boolean => {
    return readStoredColumnBreak(element, context) === 'starts-column';
};

/** The paths of the list item paragraphs below a block's content that carry an active column break. */
const readContentBreakPaths = (
    element: LegacyElement,
    path: LegacyRichTextPath,
    context: MappingContext,
): ListBreakPaths => {
    const breakPaths: ListBreakPaths = [];

    for (let index = 0; index < element.children.length; index++) {
        const child = element.children[index]!;
        if (isLegacyText(child)) {
            continue;
        }

        const childPath = [...path, index];
        const reading = readBlockReading(child, 'nested');
        switch (reading.kind) {
            case 'mapped':
                switch (reading.entry.kind) {
                    case 'text':
                        if (startsColumn(child, context)) {
                            breakPaths.push(childPath);
                        }

                        break;
                    case 'list':
                        breakPaths.push(...readListBreakPaths(child, childPath, context));
                        break;
                }

                break;
            case 'headingInItem':
                if (startsColumn(child, context)) {
                    breakPaths.push(childPath);
                }

                break;
            case 'lifted':
                breakPaths.push(...readContentBreakPaths(child, childPath, context));
                break;
            case 'inline':
                break;
        }
    }

    return breakPaths;
};

/** The paths of the list item paragraphs of a legacy list, nested lists included, that carry an active column break. */
const readListBreakPaths = (list: LegacyElement, path: LegacyRichTextPath, context: MappingContext): ListBreakPaths => {
    const breakPaths: ListBreakPaths = [];

    for (let index = 0; index < list.children.length; index++) {
        const item = list.children[index]!;
        if (!isLegacyText(item)) {
            breakPaths.push(...readContentBreakPaths(item, [...path, index], context));
        }
    }

    return breakPaths;
};

// Only a top-level list puts the break that follows it, and a nested one leaves its breaks to the list it sits in.
const readTopLevelListBreaks = (list: LegacyElement, options: BlockOptions): ListBreakPaths => {
    if (options.position === 'nested') {
        return [];
    }

    return readListBreakPaths(list, options.path, options.context);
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
): OpenBlock[] => {
    const blocks: OpenBlock[] = [];
    let index = 0;

    while (index < element.children.length) {
        const child = readListItemChild(element.children[index]!);
        switch (child.kind) {
            case 'inline': {
                const end = findInlineRunEnd(element.children, index);
                const run = element.children.slice(index, end);

                if (position === 'nested') {
                    blocks.push(mapItemParagraph(run, { path, firstIndex: index, align: undefined, context }));
                } else {
                    blocks.push({
                        type: 'paragraph',
                        children: mapInline(run, {
                            path,
                            firstIndex: index,
                            blockStyle: DEFAULT_BLOCK_STYLE,
                            styleSource: readStyleSource(position),
                            context,
                        }),
                    });
                }

                index = end;
                break;
            }
            case 'element':
                blocks.push(...mapBlockElement(child.element, [...path, index], position, context));
                index += 1;
                break;
        }
    }

    if (blocks.length === 0) {
        blocks.push({ type: 'paragraph', children: [] });
    }

    return blocks;
};

// Legacy draws a list item's text in its text's style, so a heading in an item reads as the item's text in that style.
const mapHeadingInItem = (element: LegacyElement, path: LegacyRichTextPath, context: MappingContext): OpenBlock[] => {
    const options = readBlockOptions(element, path, 'nested', context);
    const style = readUniformItemStyle(element.children, element.type);

    if (style === undefined) {
        report(context, 'list-item-style', path);

        return [mapTextBlock(element, { type: 'paragraph' }, { kind: 'impliedItem', style: element.type }, options)];
    }

    report(context, 'heading-in-item', path);

    return [mapTextBlock(element, { type: 'textStyle', style }, { kind: 'styledItem', style }, options)];
};

// A lifted element is replaced by its content, so a person still sees the text it held.
const liftBlockContent = (
    element: LegacyElement,
    path: LegacyRichTextPath,
    position: BlockPosition,
    code: LiftedCode,
    context: MappingContext,
): OpenBlock[] => {
    report(context, code, path);

    return mapBlockContent(element, path, position, context);
};

/** Puts the column break after a block that starts a column, which a list item paragraph's break makes of the list it sits in. */
const placeBlock = (node: OpenBlock, listBreaks: ListBreakPaths, options: BlockOptions): OpenBlock[] => {
    const blocks: OpenBlock[] = [node];
    if (options.position === 'nested') {
        return blocks;
    }

    if (options.columnBreak === 'starts-column' || listBreaks.length > 0) {
        appendColumnBreak(blocks, options.context);
    }

    return blocks;
};

const mapEntryBlock = (
    entry: BlockEntry,
    element: LegacyElement,
    path: LegacyRichTextPath,
    position: BlockPosition,
    context: MappingContext,
): OpenBlock[] => {
    if (element.type === LEGACY_PARAGRAPH_ALIAS_TYPE) {
        report(context, 'paragraph-type', path);
    }

    const options = readBlockOptions(element, path, position, context);

    if (isEmptyList(entry, element)) {
        // The new format has no empty list, so the reader gives the empty paragraph the editor shows for one.
        report(context, 'list-empty', path);

        return placeBlock(mapEmptyList(options), [], options);
    }

    switch (entry.kind) {
        case 'text':
            return placeBlock(mapTextBlock(element, entry.spec, readStyleSource(position), options), [], options);
        case 'list': {
            const listBreaks = readTopLevelListBreaks(element, options);

            return placeBlock(mapList(element, entry.listType, listBreaks, options), listBreaks, options);
        }
    }
};

const mapBlockElement = (
    element: LegacyElement,
    path: LegacyRichTextPath,
    position: BlockPosition,
    context: MappingContext,
): OpenBlock[] => {
    const reading = readBlockReading(element, position);

    switch (reading.kind) {
        case 'mapped':
            return mapEntryBlock(reading.entry, element, path, position, context);
        case 'headingInItem':
            return mapHeadingInItem(element, path, context);
        case 'lifted':
            return liftBlockContent(element, path, position, reading.code, context);
        // Inside the content of a block only a top-level run reads a check item as one, so the others lift it.
        case 'checkRun':
            return liftBlockContent(element, path, position, 'check-item-flattened', context);
        // mapBlockContent takes a same-line child as inline before this, so it only lifts if one gets here.
        case 'inline':
            return liftBlockContent(element, path, position, 'unknown-element', context);
    }
};

const mapListItem = (element: LegacyElement, path: LegacyRichTextPath, context: MappingContext): OpenNode => {
    const node: OpenNode = { type: 'listItem' };

    copyUndeclaredProperties({
        element,
        acceptedKeys: BLOCK_KEYS,
        reservedKeys: RESERVED_BLOCK_KEYS,
        target: node,
        path,
        context,
    });
    node.children = mapBlockContent(element, path, 'nested', context);

    return node;
};

const mapListChild = (child: LegacyElement, path: LegacyRichTextPath, context: MappingContext): OpenNode => {
    const reading = readBlockReading(child, 'listChild');

    switch (reading.kind) {
        case 'listItem':
            return mapListItem(child, path, context);
        case 'lifted':
            return { type: 'listItem', children: liftBlockContent(child, path, 'nested', reading.code, context) };
    }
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

// A break on the last paragraph beside the list's own would be written once, so it is kept on that paragraph to be written back with the list's.
const keepListEndBreak = (
    items: readonly OpenBlock[],
    endPath: LegacyRichTextPath | undefined,
    listBreaks: ListBreakPaths,
): void => {
    if (!listBreaks.some((breakPath) => isDeepEqual(breakPath, endPath))) {
        return;
    }

    const lastContent = items[items.length - 1]?.children;
    const lastParagraph = lastContent?.[lastContent.length - 1];
    if (lastParagraph !== undefined) {
        setOwn(lastParagraph, LEGACY_BREAK_AFTER_COLUMN_KEY, ACTIVE_COLUMN_BREAK);
    }
};

const mapList = (
    element: LegacyElement,
    listType: ListType,
    listBreaks: ListBreakPaths,
    options: BlockOptions,
): OpenNode => {
    const { path, position, columnBreak, context } = options;
    const node: OpenNode = { type: listType };
    const children: OpenBlock[] = [];
    const acceptedKeys = [...BLOCK_KEYS];
    const endPath = readListEndPath(element, path);

    for (let index = 0; index < element.children.length; index++) {
        const child = element.children[index]!;

        if (isLegacyText(child)) {
            const paragraph = mapStrayItemText(child, {
                path,
                firstIndex: index,
                blockStyle: DEFAULT_BLOCK_STYLE,
                styleSource: { kind: 'item' },
                context,
            });
            children.push({ type: 'listItem', children: [paragraph] });
        } else {
            children.push(mapListChild(child, [...path, index], context));
        }
    }

    const listColumnBreak = readListColumnBreak(columnBreak, position, children);
    acceptColumnBreak(listColumnBreak, node, acceptedKeys);
    if (listColumnBreak === 'starts-column-kept') {
        keepListEndBreak(children, endPath, listBreaks);
    }

    copyUndeclaredProperties({ element, acceptedKeys, reservedKeys: RESERVED_BLOCK_KEYS, target: node, path, context });
    node.children = children;

    // A nested list leaves its breaks to the top-level list it sits in, which owns the one break that follows.
    if (position === 'topLevel') {
        reportMovedListBreaks(listBreaks, endPath, context);
    }

    return node;
};

const buildCheckItem = (element: LegacyElement, options: BlockOptions): CheckItem => {
    const { path, columnBreak, context } = options;
    const node: OpenNode = { type: 'checkItem' };
    const acceptedKeys = [...BLOCK_KEYS];
    let indent = BASE_CHECK_INDENT;

    const legacyIndent = readCheckIndent(element[LEGACY_INDENT_KEY]);
    const checked = element[LEGACY_CHECKED_KEY];
    if (legacyIndent !== undefined) {
        indent = legacyIndent;
        acceptedKeys.push(LEGACY_INDENT_KEY);
    }

    if (typeof checked === 'boolean') {
        acceptedKeys.push(LEGACY_CHECKED_KEY);
        if (checked) {
            node.checked = true;
        }
    }

    acceptElementTextStyle(element, node, acceptedKeys);

    acceptColumnBreak(columnBreak, node, acceptedKeys);

    const align = readAlignment(element[LEGACY_ALIGN_KEY]);
    if (align !== undefined) {
        acceptedKeys.push(LEGACY_ALIGN_KEY);
    }

    const paragraph = mapItemParagraph(element.children, { path, firstIndex: 0, align, context });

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
        const item = buildCheckItem(element, readBlockOptions(element, path, 'topLevel', context));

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
            appendColumnBreak(blocks, context);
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
                    path: [],
                    firstIndex: index,
                    blockStyle: DEFAULT_BLOCK_STYLE,
                    styleSource: { kind: 'block' },
                    context,
                }),
            );
            index += 1;
            continue;
        }

        switch (readBlockReading(node, 'topLevel').kind) {
            case 'checkRun': {
                const run = mapCheckRun(tree, index, context);
                if (run.status === 'limit-exceeded') {
                    return run;
                }

                blocks.push(...run.blocks);
                index = run.nextIndex;
                break;
            }
            case 'mapped':
            case 'lifted':
                blocks.push(...mapBlockElement(node, [index], 'topLevel', context));
                index += 1;
                break;
        }
    }

    return { status: 'mapped', blocks };
};

/** Maps a validated legacy tree to blocks of the open document, listing every place a human should look at. */
export const fromLegacyTree = (tree: LegacyRichTextTree, options: FromLegacyTreeOptions): FromLegacyTreeResult => {
    const context: MappingContext = {
        diagnostics: [],
        copyBudget: createCopyBudget(MAX_COPIED_VALUES),
        resolveMention: options.resolveMention,
        columns: options.columns,
        columnBreaks: 0,
    };
    const mapping = mapTopLevel(tree, context);
    if (mapping.status === 'limit-exceeded' || isCopyBudgetExhausted(context.copyBudget)) {
        return { status: 'limit-exceeded' };
    }

    return { status: 'mapped', blocks: mapping.blocks, diagnostics: context.diagnostics };
};
