/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type LegacyBlockPosition, readBlockReading } from './blockEntries';
import { readCheckIndent } from './checkIndent';
import { parseLegacyColor, toLegacyColor } from './color';
import { DEFAULT_COLUMNS, hasColumnLeft } from './columnBreaks';
import {
    type CopyBudget,
    chargeCopyBudget,
    createContainer,
    createCopyBudget,
    isCopyBudgetExhausted,
    isDeepEqual,
    setOwn,
} from './copyValue';
import { inspectLegacyTree } from './inspectLegacyTree';
import { isLegacyElement } from './legacyNode';
import { exceedsDocumentBytes, MAX_COPIED_VALUES, MAX_DEPTH } from './limits';
import {
    LINK_VALUE_KEYS,
    type LinkParts,
    type LinkTargetKind,
    isSafeHref,
    readAddresses,
    readLinkValue,
    readSafeTarget,
    writeLinkTarget,
} from './link';
import { isFlattenedInlineType } from './mapLegacyInline';
import { findReservedType } from './mapLegacyText';
import {
    type LegacyElement,
    type LegacyNode,
    type LegacyRichTextNotReversibleCode,
    type LegacyRichTextParityDiagnostic,
    type LegacyRichTextPath,
    type LegacyRichTextTree,
    type LegacyRichTextWriteDiagnostic,
    type LegacyText,
    type MentionInline,
    type NewFormatNodeKey,
    type NewFormatBlockType,
    type OpenRichTextDocument,
    type RteDocument,
    type RteText,
    type TextStyleName,
    type ToLegacyRichTextOptions,
    type ToLegacyRichTextResult,
} from './types';
import {
    ACTIVE_COLUMN_BREAK,
    BASE_CHECK_INDENT,
    BLOCK_KEYS,
    type ColumnBreakValue,
    INACTIVE_COLUMN_BREAK,
    LEGACY_ALIGN_KEY,
    LEGACY_BREAK_AFTER_COLUMN_KEY,
    LEGACY_BULLET_LIST_TYPE,
    LEGACY_BUTTON_STYLE_KEY,
    LEGACY_BUTTON_TYPE,
    LEGACY_CATEGORY_KEY,
    LEGACY_CHECKBOX_ITEM_TYPE,
    LEGACY_CHECKED_KEY,
    LEGACY_CHILDREN_KEY,
    LEGACY_CHOSEN_LINK_KEY,
    LEGACY_COLOR_KEY,
    LEGACY_ID_KEY,
    LEGACY_INDENT_KEY,
    LEGACY_LINK_ELEMENT_TYPE,
    LEGACY_LINK_TYPE,
    LEGACY_LIST_ITEM_PARAGRAPH_TYPE,
    LEGACY_LIST_ITEM_TYPE,
    LEGACY_MENTION_TYPE,
    LEGACY_NUMBERED_LIST_TYPE,
    LEGACY_PARAGRAPH_TYPE,
    LEGACY_QUOTE_TYPE,
    LEGACY_SAME_LINE_TYPES,
    LEGACY_TARGET_KEY,
    LEGACY_TEXT_STYLE_KEY,
    LEGACY_TYPE_KEY,
    LEGACY_URL_KEY,
    LEGACY_VALUE_KEY,
    LINE_BREAK,
    NEW_FORMAT_ALIGN_KEY,
    NEW_FORMAT_CHECKED_KEY,
    NEW_FORMAT_START_KEY,
    NEW_FORMAT_STYLE_KEY,
    NEW_FORMAT_TEXT_KEYS,
    RESERVED_BLOCK_KEYS,
    RESERVED_CHECK_ITEM_KEYS,
    TEXT_MARK_KEYS,
    isSuperscriptBesideSubscript,
    isTextStyleName,
    readMentionKind,
    writeMentionCategory,
} from './vocabulary';

/** A stored node of the new format: any object, whose declared keys hold values that are not yet checked. */
type StoredNode = { [Key in NewFormatNodeKey]?: unknown };
type StoredChild = { node: StoredNode; path: LegacyRichTextPath };
type PropertyEntry = { key: string; value: unknown };

type ToLegacyContext = {
    diagnostics: LegacyRichTextWriteDiagnostic[];
    reportedKeys: Set<string>;
    columns: number;
    columnBreaks: number;
    copyBudget: CopyBudget;
};
type NestedOptions = { path: LegacyRichTextPath; context: ToLegacyContext };
/** Where a node kept whole is written, as the reader reads that place back. */
type WholePosition = LegacyBlockPosition | 'inline';
type WholeOptions = NestedOptions & { position: WholePosition };
/** Where the inline content of a block sits: the depth of the block, and the text style a list or check item draws on its leaves. */
type InlineBlock = { depth: number; textStyle?: TextStyleName };
type FontColorValue = NonNullable<RteText['fontColor']>;
type WriteCode = LegacyRichTextWriteDiagnostic['code'];
type LostCode = Exclude<WriteCode, LegacyRichTextParityDiagnostic['code']>;
type ChildrenOptions = { path: LegacyRichTextPath; code: LostCode; context: ToLegacyContext };
/** A column break written on the block before it, with the path of the break in the document. */
type ColumnBreak = { value: ColumnBreakValue; path: LegacyRichTextPath };
type BlockOptions = {
    path: LegacyRichTextPath;
    columnBreak: ColumnBreak | undefined;
    position: LegacyBlockPosition;
    context: ToLegacyContext;
};
/** How a block type is written: its legacy type, the keys the new format declares on it and the keys legacy reads on it. */
type LegacyForm = { legacyType: string; declaredKeys: readonly string[]; legacyKeys: readonly string[] };
type CheckItemOptions = NestedOptions & { level: number; writes: CheckItemWrite[] };
type TextFrame = { node: StoredNode; line: number | undefined };
/** The last paragraph of a list, with the children it sits in and its index there. */
type ListParagraph = { children: LegacyNode[]; index: number; paragraph: LegacyElement };
/** The indent entry a check item is written with: the one the reader kept, or one of its own. */
type CheckIndent = { kind: 'stored'; entry: UndeclaredEntry } | { kind: 'own'; entry: PropertyEntry };
type ListBreakPlace =
    | { on: 'none' }
    | { on: 'list'; columnBreak: ColumnBreak }
    | { on: 'lastParagraph'; columnBreak: ColumnBreak; lastParagraph: ListParagraph };
type CopyFrame = { source: object; target: object; path: LegacyRichTextPath; isChildList: boolean };
/** What a checked copy is of: a node kept whole, or an undeclared key copied onto a node the reader maps. */
type CheckedCopyKind = 'whole' | 'property';
type AddressCopyOptions = { path: LegacyRichTextPath; kind: CheckedCopyKind };
type AddressCheckedCopy = { copy: object; droppedTargetPaths: LegacyRichTextPath[] };
/** An undeclared key of a stored node and its copy; an entry with an unsafe address anywhere in it is never written. */
type UndeclaredEntry = PropertyEntry & { hasSafeAddresses: boolean };

/** A link of a text leaf: what the legacy link needs, and the keys the reader kept on it, which are written back after them. */
type LinkItem = LinkParts & { undeclared: PropertyEntry[] };
type TextItem = {
    kind: 'text';
    text: string;
    marks: PropertyEntry[];
    link: LinkItem | undefined;
    path: LegacyRichTextPath;
};
type NodeItem = { kind: 'node'; node: LegacyNode };
type InlineItem = TextItem | NodeItem;
type CheckItemWrite = {
    path: LegacyRichTextPath;
    level: number;
    align: PropertyEntry[];
    checked: boolean;
    undeclared: UndeclaredEntry[];
    children: LegacyNode[];
};

const DOCUMENT_PATH: LegacyRichTextPath = [];
// Every key of each new-format shape below; a fondue release that changes one fails typecheck here.
const DOCUMENT_KEY_SET: Record<keyof RteDocument, true> = { version: true, blocks: true };
const MENTION_INLINE_KEY_SET: Record<keyof MentionInline, true> = {
    type: true,
    id: true,
    username: true,
    name: true,
    kind: true,
};
const FONT_COLOR_KEY_SET: Record<keyof FontColorValue, true> = { color: true };
const DOCUMENT_KEYS = Object.keys(DOCUMENT_KEY_SET);
const DOCUMENT_VERSION: RteDocument['version'] = 1;
const DOCUMENT_VERSION_KEY: keyof RteDocument = 'version';
const DOCUMENT_BLOCKS_KEY: keyof RteDocument = 'blocks';
const DIAGNOSTIC_KEY_SEPARATOR = ':';
const PATH_SEPARATOR = '.';
const MIN_CHECK_LEVEL = 1;
// A check list is written as top-level checkbox items, whatever the nesting of the list.
const CHECKBOX_ITEM_DEPTH = 1;
// The reader refuses a node deeper than MAX_DEPTH, and below a list item the writer adds a paragraph, an inline element and its text.
const LIST_ITEM_CONTENT_DEPTH = 3;

const CHECK_ITEM_KEYS = [...BLOCK_KEYS, NEW_FORMAT_CHECKED_KEY];
const TEXT_BLOCK_KEYS = [...BLOCK_KEYS, NEW_FORMAT_ALIGN_KEY];
const VOID_BLOCK_KEYS = ['type'];
const MENTION_INLINE_KEYS = Object.keys(MENTION_INLINE_KEY_SET);
const FONT_COLOR_KEYS = Object.keys(FONT_COLOR_KEY_SET);
const FONT_COLOR_KEY: keyof FontColorValue = 'color';

// The keys the legacy editor gives a meaning on each written node type; text is listed on elements because a text key makes a leaf.
// The reader drops a reserved key, so the writer counts it as a key legacy reads.
const TEXT_BLOCK_LEGACY_KEYS = [
    ...BLOCK_KEYS,
    'text',
    LEGACY_ALIGN_KEY,
    LEGACY_BREAK_AFTER_COLUMN_KEY,
    ...RESERVED_BLOCK_KEYS,
];
const LIST_LEGACY_KEYS = [...BLOCK_KEYS, 'text', LEGACY_BREAK_AFTER_COLUMN_KEY, ...RESERVED_BLOCK_KEYS];
const LIST_ITEM_LEGACY_KEYS = [...BLOCK_KEYS, 'text', ...RESERVED_BLOCK_KEYS];
const CHECKBOX_ITEM_LEGACY_KEYS = [
    ...BLOCK_KEYS,
    'text',
    LEGACY_ALIGN_KEY,
    LEGACY_INDENT_KEY,
    LEGACY_CHECKED_KEY,
    LEGACY_BREAK_AFTER_COLUMN_KEY,
    ...RESERVED_CHECK_ITEM_KEYS,
];
const MENTION_LEGACY_KEYS = [...BLOCK_KEYS, 'text', LEGACY_VALUE_KEY, LEGACY_CATEGORY_KEY, LEGACY_ID_KEY];
const LEAF_LEGACY_KEYS = [...BLOCK_KEYS, 'text', ...TEXT_MARK_KEYS, LEGACY_COLOR_KEY];
const ANCHOR_LEGACY_KEYS = [...BLOCK_KEYS, 'text', LEGACY_URL_KEY, LEGACY_TARGET_KEY, LEGACY_CHOSEN_LINK_KEY];
const BUTTON_LEGACY_KEYS = [...ANCHOR_LEGACY_KEYS, LEGACY_BUTTON_STYLE_KEY];
// Legacy serializers print the target of these elements raw, so only a safe target is kept.
const LEGACY_ADDRESS_TYPES: ReadonlySet<unknown> = new Set([
    LEGACY_LINK_TYPE,
    LEGACY_BUTTON_TYPE,
    LEGACY_LINK_ELEMENT_TYPE,
]);
const LEAF_KEYS = ['text', ...NEW_FORMAT_TEXT_KEYS];

// The top-level form of each block; inside a list item a text block is written as a list item paragraph instead.
const LEGACY_FORM_BY_BLOCK_TYPE = {
    paragraph: {
        legacyType: LEGACY_PARAGRAPH_TYPE,
        declaredKeys: TEXT_BLOCK_KEYS,
        legacyKeys: TEXT_BLOCK_LEGACY_KEYS,
    },
    quote: {
        legacyType: LEGACY_QUOTE_TYPE,
        declaredKeys: TEXT_BLOCK_KEYS,
        legacyKeys: TEXT_BLOCK_LEGACY_KEYS,
    },
    // A known style is written as its own legacy type, and an unknown one as the closest paragraph.
    textStyle: {
        legacyType: LEGACY_PARAGRAPH_TYPE,
        declaredKeys: [...TEXT_BLOCK_KEYS, NEW_FORMAT_STYLE_KEY],
        legacyKeys: TEXT_BLOCK_LEGACY_KEYS,
    },
    bulletList: {
        legacyType: LEGACY_BULLET_LIST_TYPE,
        declaredKeys: BLOCK_KEYS,
        legacyKeys: LIST_LEGACY_KEYS,
    },
    numberedList: {
        legacyType: LEGACY_NUMBERED_LIST_TYPE,
        declaredKeys: [...BLOCK_KEYS, NEW_FORMAT_START_KEY],
        legacyKeys: LIST_LEGACY_KEYS,
    },
} satisfies Partial<Record<NewFormatBlockType, LegacyForm>>;

const CHECK_ITEM_PARAGRAPH_INDEX = 0;
const CHECK_ITEM_NESTED_LIST_INDEX = 1;

// One diagnostic per code and path, however many keys or nodes that path lost.
const report = (context: ToLegacyContext, code: WriteCode, path: LegacyRichTextPath): void => {
    const key = `${code}${DIAGNOSTIC_KEY_SEPARATOR}${path.join(PATH_SEPARATOR)}`;
    if (context.reportedKeys.has(key)) {
        return;
    }

    context.reportedKeys.add(key);
    context.diagnostics.push({ code, path });
};

const isStoredNode = (value: unknown): value is StoredNode => {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
};

/** Reports `lost-property` when the node has a key it does not declare, for a node written with none of them. */
const reportUndeclaredKeys = (node: StoredNode, declaredKeys: readonly string[], options: NestedOptions): void => {
    if (Object.keys(node).some((key) => !declaredKeys.includes(key))) {
        report(options.context, 'lost-property', options.path);
    }
};

/** Reads the children that are nodes, with their paths, and reports the children value or each child that is not one. */
const readChildren = (children: unknown, options: ChildrenOptions): StoredChild[] => {
    const { path, code, context } = options;
    if (!Array.isArray(children)) {
        report(context, code, path);

        return [];
    }

    const nodes: StoredChild[] = [];
    for (let index = 0; index < children.length; index++) {
        const child: unknown = children[index];
        const childPath = [...path, index];

        if (isStoredNode(child)) {
            nodes.push({ node: child, path: childPath });
        } else {
            report(context, code, childPath);
        }
    }

    return nodes;
};

// The text a node shows by itself: a leaf its text, a break a line feed and a mention its name; undefined for an element.
const readOwnText = (node: StoredNode): string | undefined => {
    if (typeof node.text === 'string') {
        return node.text;
    }

    switch (node.type) {
        case 'break':
            return LINE_BREAK;
        case 'mention':
            if (typeof node.name === 'string') {
                return node.name;
            }

            return '';
        default:
            // The node type is an arbitrary stored value: any other node is an element.
            return undefined;
    }
};

const startLine = (lines: string[]): number => {
    lines.push('');

    return lines.length - 1;
};

/** Reads the text below a node without recursion, one line per element that holds text, joined by line feeds. */
const readText = (root: StoredNode, budget: CopyBudget): string => {
    const lines: string[] = [];
    const pending: TextFrame[] = [{ node: root, line: undefined }];

    while (pending.length > 0) {
        const frame = pending.pop();
        if (frame === undefined || !chargeCopyBudget(budget, 1)) {
            break;
        }

        const { node } = frame;
        let { line } = frame;
        const ownText = readOwnText(node);
        if (ownText !== undefined) {
            line ??= startLine(lines);
            lines[line] += ownText;
            continue;
        }

        const { children } = node;
        if (!Array.isArray(children)) {
            continue;
        }

        const nodes = children.filter(isStoredNode);
        if (line === undefined && nodes.some((child) => readOwnText(child) !== undefined)) {
            line = startLine(lines);
        }

        for (let index = nodes.length - 1; index >= 0; index--) {
            pending.push({ node: nodes[index]!, line });
        }
    }

    return lines.filter((line) => line !== '').join(LINE_BREAK);
};

const readUndeclaredEntries = (
    node: StoredNode,
    declaredKeys: readonly string[],
    budget: CopyBudget,
): UndeclaredEntry[] => {
    const entries: UndeclaredEntry[] = [];

    for (const key of Object.keys(node)) {
        if (declaredKeys.includes(key)) {
            continue;
        }

        // The owner is checked too, since a key such as url or href is an address of the written node itself.
        const owner = {};
        setOwn(owner, key, Reflect.get(node, key));
        const checked = copyWithSafeAddresses(owner, { path: [], kind: 'property' }, budget);
        if (checked === null) {
            entries.push({ key, value: undefined, hasSafeAddresses: false });
        } else {
            entries.push({ key, value: Reflect.get(checked.copy, key), hasSafeAddresses: true });
        }
    }

    return entries;
};

const readAlignEntries = (block: StoredNode, options: NestedOptions): PropertyEntry[] => {
    const { path, context } = options;
    const { align } = block;
    if (align === undefined) {
        return [];
    }

    // Convert never keeps a value that is not a string under align, so one has no legacy form.
    if (typeof align !== 'string') {
        report(context, 'lost-alignment', path);

        return [];
    }

    return [{ key: LEGACY_ALIGN_KEY, value: align }];
};

const readBreakEntries = (columnBreak: ColumnBreak | undefined): PropertyEntry[] => {
    if (columnBreak === undefined) {
        return [];
    }

    return [{ key: LEGACY_BREAK_AFTER_COLUMN_KEY, value: columnBreak.value }];
};

const createLegacyElement = (
    type: string,
    declared: PropertyEntry[],
    undeclared: PropertyEntry[],
    children: LegacyNode[],
): LegacyElement => {
    const element: LegacyElement = { type, children: [] };

    for (const entry of [...declared, ...undeclared]) {
        setOwn(element, entry.key, entry.value);
    }

    // children is added again so it is the last key of the written node.
    Reflect.deleteProperty(element, LEGACY_CHILDREN_KEY);
    element.children = children;

    return element;
};

const createLeaf = (item: TextItem): LegacyText => {
    const leaf: LegacyText = { text: item.text };

    for (const mark of item.marks) {
        setOwn(leaf, mark.key, mark.value);
    }

    return leaf;
};

/** Writes the legacy block that holds the text of a block with no legacy form, at the position the block sits in. */
const createClosestBlock = (position: LegacyBlockPosition, text: string, declared: PropertyEntry[]): LegacyElement => {
    const leaf: LegacyText = { text };

    switch (position) {
        case 'topLevel':
            return createLegacyElement(LEGACY_PARAGRAPH_TYPE, declared, [], [leaf]);
        case 'nested':
            return createLegacyElement(LEGACY_LIST_ITEM_PARAGRAPH_TYPE, declared, [], [leaf]);
        case 'listChild':
            return createLegacyElement(
                LEGACY_LIST_ITEM_TYPE,
                declared,
                [],
                [createLegacyElement(LEGACY_LIST_ITEM_PARAGRAPH_TYPE, [], [], [leaf])],
            );
    }
};

const writeClosestBlock = (block: StoredNode, options: BlockOptions): LegacyElement[] => {
    const { path, columnBreak, position, context } = options;
    report(context, 'lost-block', path);

    return [createClosestBlock(position, readText(block, context.copyBudget), readBreakEntries(columnBreak))];
};

const isLegacyLinkElement = (node: object): boolean => {
    const type: unknown = Reflect.get(node, LEGACY_TYPE_KEY);

    return type === LEGACY_LINK_TYPE || type === LEGACY_BUTTON_TYPE;
};

const hasLegacyAddressType = (node: object): boolean => {
    return LEGACY_ADDRESS_TYPES.has(Reflect.get(node, LEGACY_TYPE_KEY));
};

const isKeptAddress = (address: unknown, kind: CheckedCopyKind): boolean => {
    switch (kind) {
        // A node kept whole is written as stored, so every address that is not a safe href is dropped from it.
        case 'whole':
            return isSafeHref(address);
        // The reader keeps the keys of a node it maps, and an empty address links nowhere.
        case 'property':
            return address === '' || isSafeHref(address);
    }
};

const hasSafeAddresses = (node: object, kind: CheckedCopyKind): boolean => {
    if (!readAddresses(node).every((address) => isKeptAddress(address, kind))) {
        return false;
    }

    if (!isLegacyLinkElement(node)) {
        return true;
    }

    const url: unknown = Reflect.get(node, LEGACY_URL_KEY);
    // The reader deletes an unsafe url from a node it keeps whole, so a missing one is what it leaves.
    if (kind === 'whole' && url === undefined) {
        return true;
    }

    return isSafeHref(url);
};

// The reader keeps the break value it does not read as a column break (inactive, past the last column or unknown), so it is written back unless the block gets a break of its own.
const isKeptBreak = (entry: PropertyEntry, hasOwnBreak: boolean): boolean => {
    return entry.key === LEGACY_BREAK_AFTER_COLUMN_KEY && !hasOwnBreak;
};

const isWritableEntry = (entry: UndeclaredEntry, legacyKeys: readonly string[], hasOwnBreak: boolean): boolean => {
    if (!entry.hasSafeAddresses) {
        return false;
    }

    return !legacyKeys.includes(entry.key) || isKeptBreak(entry, hasOwnBreak);
};

/** Keeps the undeclared entries legacy can hold: none that clashes with a key legacy reads, none with an unsafe address. */
const keepWritableEntries = (
    legacyKeys: readonly string[],
    undeclared: UndeclaredEntry[],
    declared: PropertyEntry[],
    options: NestedOptions,
): PropertyEntry[] => {
    const hasOwnBreak = declared.some((entry) => entry.key === LEGACY_BREAK_AFTER_COLUMN_KEY);
    const writable = undeclared.filter((entry) => isWritableEntry(entry, legacyKeys, hasOwnBreak));
    if (writable.length < undeclared.length) {
        report(options.context, 'lost-property', options.path);
    }

    return writable;
};

const isLiftedByReader = (element: { type: string; children: unknown[] }, position: WholePosition): boolean => {
    if (position === 'inline') {
        return isFlattenedInlineType(element.type);
    }

    return readBlockReading(element, position).kind === 'lifted';
};

/** What a checked copy has yet to visit, and the paths of the unsafe targets it dropped. */
type CopyState = { pending: CopyFrame[]; droppedTargetPaths: LegacyRichTextPath[] };
type CopyFrameOptions = { kind: CheckedCopyKind; budget: CopyBudget };

const isTargetOfWholeAddress = (frame: CopyFrame, key: string, kind: CheckedCopyKind): boolean => {
    return kind === 'whole' && hasLegacyAddressType(frame.source) && key === LEGACY_TARGET_KEY;
};

const readValuePath = (frame: CopyFrame, key: string): LegacyRichTextPath => {
    if (frame.isChildList) {
        return [...frame.path, Number(key)];
    }

    return frame.path;
};

/** Copies the keys of one frame and queues its object values; returns false when the copy budget runs out. */
const copyFrameKeys = (frame: CopyFrame, state: CopyState, options: CopyFrameOptions): boolean => {
    const { kind, budget } = options;

    for (const key of Object.keys(frame.source)) {
        if (!chargeCopyBudget(budget, 1)) {
            return false;
        }

        let value: unknown = Reflect.get(frame.source, key);
        if (isTargetOfWholeAddress(frame, key, kind)) {
            const safeTarget = readSafeTarget(value);
            if (safeTarget === undefined) {
                state.droppedTargetPaths.push(frame.path);
                continue;
            }

            // The reader opens `_new` in a new tab, so it is written as the safe name for that.
            value = safeTarget;
        }

        if (typeof value !== 'object' || value === null) {
            setOwn(frame.target, key, value);
            continue;
        }

        if (!chargeCopyBudget(budget, 1)) {
            return false;
        }

        const container = createContainer(value);
        setOwn(frame.target, key, container);

        const isChildList = !frame.isChildList && key === LEGACY_CHILDREN_KEY && Array.isArray(value);
        state.pending.push({ source: value, target: container, path: readValuePath(frame, key), isChildList });
    }

    return true;
};

/**
 * Copies a value without recursion, or returns null when any object in it has an unsafe address or the copy budget
 * runs out. Anything written to legacy must not carry an unsafe address anywhere inside it.
 */
const copyWithSafeAddresses = (
    source: object,
    options: AddressCopyOptions,
    budget: CopyBudget,
): AddressCheckedCopy | null => {
    const { path, kind } = options;
    const copy = createContainer(source);
    const state: CopyState = {
        pending: [{ source, target: copy, path, isChildList: false }],
        droppedTargetPaths: [],
    };
    if (!chargeCopyBudget(budget, 1)) {
        return null;
    }

    while (state.pending.length > 0) {
        const frame = state.pending.pop();
        if (frame === undefined) {
            break;
        }

        if (!hasSafeAddresses(frame.source, kind)) {
            return null;
        }

        if (!copyFrameKeys(frame, state, { kind, budget })) {
            return null;
        }
    }

    return { copy, droppedTargetPaths: state.droppedTargetPaths };
};

// The reader drops a member that is neither text nor an element, so a tree holding one would not read back as written.
const isReadAsStored = (inspection: ReturnType<typeof inspectLegacyTree>): boolean => {
    return inspection.status === 'valid' && inspection.repairs.every((repair) => repair.kind !== 'drop');
};

/** Copies a node of a type the new format does not declare as stored, or returns null when legacy cannot hold it whole. */
const writeWhole = (node: StoredNode, depth: number, options: WholeOptions): LegacyElement | null => {
    const { type, children } = node;
    // A text key makes the legacy reader take the node for a leaf and drop its type and children.
    if (typeof type !== 'string' || !Array.isArray(children) || Object.keys(node).includes('text')) {
        return null;
    }

    // A legacy type the reader maps at this position, such as `p` at the top level, would not read back as stored.
    if (!isLiftedByReader({ type, children }, options.position)) {
        return null;
    }

    // The reader measures depth from the document, so the node must fit below the legacy depth it is written at.
    if (!isReadAsStored(inspectLegacyTree([node], depth - 1))) {
        return null;
    }

    // A node of a reserved type at any depth would read back as a real node of it; the depth check above bounds this walk.
    if (findReservedType(node, options.path) !== undefined) {
        return null;
    }

    // Legacy serializers print the target of an element raw, so an element kept whole keeps only a safe target.
    const checked = copyWithSafeAddresses(node, { path: options.path, kind: 'whole' }, options.context.copyBudget);
    if (checked === null) {
        return null;
    }

    for (const droppedPath of checked.droppedTargetPaths) {
        report(options.context, 'lost-property', droppedPath);
    }

    const element: LegacyElement = { type, children: [] };
    // children is removed so it takes the position it has in the stored node.
    Reflect.deleteProperty(element, LEGACY_CHILDREN_KEY);
    for (const key of Object.keys(checked.copy)) {
        setOwn(element, key, Reflect.get(checked.copy, key));
    }

    return element;
};

const readColorEntries = (fontColor: unknown, options: NestedOptions): PropertyEntry[] => {
    const { path, context } = options;
    if (fontColor === undefined) {
        return [];
    }

    if (!isStoredNode(fontColor)) {
        report(context, 'lost-mark', path);

        return [];
    }

    const storedColor: unknown = Reflect.get(fontColor, FONT_COLOR_KEY);
    if (typeof storedColor !== 'string') {
        report(context, 'lost-mark', path);

        return [];
    }

    if (Object.keys(fontColor).some((key) => !FONT_COLOR_KEYS.includes(key))) {
        report(context, 'lost-mark', path);
    }

    const color = toLegacyColor(storedColor);
    if (color === null) {
        report(context, 'lost-mark', path);

        return [];
    }

    // The reader gives a colour in one hex spelling, so another spelling of the same colour reads back changed.
    if (parseLegacyColor(color) !== storedColor) {
        report(context, 'lost-mark', path);
    }

    return [{ key: LEGACY_COLOR_KEY, value: color }];
};

// Legacy keeps the style of a list or check item's text on each leaf, so the leaf takes the style of its item's block.
const readItemStyleMarks = (itemStyle: TextStyleName | undefined): PropertyEntry[] => {
    if (itemStyle === undefined) {
        return [];
    }

    return [{ key: LEGACY_TEXT_STYLE_KEY, value: itemStyle }];
};

const readItemStyleEntries = (leaf: StoredNode, itemStyle: TextStyleName | undefined): PropertyEntry[] => {
    if (leaf.text === '') {
        return [];
    }

    return readItemStyleMarks(itemStyle);
};

// An item's style replaces the text style a leaf kept, so under a style the leaf declares that key and does not copy it.
const readLeafDeclaredKeys = (itemStyle: TextStyleName | undefined): string[] => {
    if (itemStyle === undefined) {
        return LEAF_KEYS;
    }

    return [...LEAF_KEYS, LEGACY_TEXT_STYLE_KEY];
};

const readMarkEntries = (
    leaf: StoredNode,
    options: NestedOptions,
    itemStyle: TextStyleName | undefined,
): PropertyEntry[] => {
    const entries: PropertyEntry[] = [];

    for (const key of TEXT_MARK_KEYS) {
        const value = leaf[key];
        if (value === undefined) {
            continue;
        }

        if (value !== true) {
            report(options.context, 'lost-mark', options.path);
            continue;
        }

        if (isSuperscriptBesideSubscript(key, leaf.subscript)) {
            report(options.context, 'lost-mark', options.path);
            continue;
        }

        entries.push({ key, value: true });
    }

    const color = readColorEntries(leaf.fontColor, options);
    const itemStyleEntries = readItemStyleEntries(leaf, itemStyle);
    const undeclaredEntries = readUndeclaredEntries(leaf, readLeafDeclaredKeys(itemStyle), options.context.copyBudget);
    const undeclared = keepWritableEntries(LEAF_LEGACY_KEYS, undeclaredEntries, [], options);

    return [...entries, ...color, ...itemStyleEntries, ...undeclared];
};

const readLinkItem = (value: object, parts: LinkParts, options: NestedOptions): LinkItem => {
    let legacyKeys = ANCHOR_LEGACY_KEYS;
    if (parts.appearance !== undefined) {
        legacyKeys = BUTTON_LEGACY_KEYS;
    }

    const entries = readUndeclaredEntries(value, LINK_VALUE_KEYS, options.context.copyBudget);

    return { ...parts, undeclared: keepWritableEntries(legacyKeys, entries, [], options) };
};

const readLeafLink = (value: unknown, options: NestedOptions): LinkItem | undefined => {
    if (value === undefined) {
        return undefined;
    }

    if (typeof value !== 'object' || value === null) {
        report(options.context, 'lost-mark', options.path);

        return undefined;
    }

    const reading = readLinkValue(value);
    switch (reading.status) {
        case 'exact':
            return readLinkItem(value, reading.parts, options);
        case 'closest':
            report(options.context, 'lost-mark', options.path);

            return readLinkItem(value, reading.parts, options);
        case 'unwritable':
            report(options.context, 'lost-mark', options.path);

            return undefined;
    }
};

const readLostInline = (node: StoredNode, options: NestedOptions): TextItem => {
    report(options.context, 'lost-inline', options.path);

    const text = readText(node, options.context.copyBudget);

    return { kind: 'text', text, marks: [], link: undefined, path: options.path };
};

const readTextItem = (leaf: StoredNode, options: NestedOptions, itemStyle: TextStyleName | undefined): TextItem => {
    const { text } = leaf;
    if (typeof text !== 'string') {
        return readLostInline(leaf, options);
    }

    // Legacy reads a line feed in a leaf as a break, which the document does not have here.
    if (text.includes(LINE_BREAK)) {
        report(options.context, 'lost-inline', options.path);
    }

    const marks = readMarkEntries(leaf, options, itemStyle);
    const link = readLeafLink(leaf.link, options);

    return { kind: 'text', text, marks, link, path: options.path };
};

const hasMentionShape = (mention: StoredNode): boolean => {
    return typeof mention.id === 'string' && typeof mention.username === 'string' && typeof mention.name === 'string';
};

const readMentionItem = (mention: StoredNode, options: NestedOptions): InlineItem => {
    const category = writeMentionCategory(mention.kind);
    if (!hasMentionShape(mention) || category === undefined) {
        return readLostInline(mention, options);
    }

    const undeclaredEntries = readUndeclaredEntries(mention, MENTION_INLINE_KEYS, options.context.copyBudget);
    const undeclared = keepWritableEntries(MENTION_LEGACY_KEYS, undeclaredEntries, [], options);
    // The reader gives a person no kind, so a kind that names one reads back without it.
    const kindReading = readMentionKind(category);
    if (kindReading.status === 'known' && kindReading.kind !== mention.kind) {
        report(options.context, 'lost-property', options.path);
    }

    const node = createLegacyElement(
        LEGACY_MENTION_TYPE,
        [
            { key: LEGACY_VALUE_KEY, value: mention.name },
            { key: LEGACY_CATEGORY_KEY, value: category },
            { key: LEGACY_ID_KEY, value: mention.id },
        ],
        undeclared,
        [{ text: '' }],
    );

    return { kind: 'node', node };
};

const readUnknownInline = (node: StoredNode, options: NestedOptions, inlineDepth: number): InlineItem => {
    const whole = writeWhole(node, inlineDepth, { ...options, position: 'inline' });
    if (whole === null) {
        return readLostInline(node, options);
    }

    return { kind: 'node', node: whole };
};

const appendBreak = (items: InlineItem[], path: LegacyRichTextPath, itemStyle: TextStyleName | undefined): void => {
    const previous: InlineItem | undefined = items[items.length - 1];
    // A break inside a link would draw inside its box, so a linked leaf is never extended.
    if (previous?.kind === 'text' && previous.link === undefined) {
        previous.text += LINE_BREAK;

        return;
    }

    items.push({ kind: 'text', text: LINE_BREAK, marks: readItemStyleMarks(itemStyle), link: undefined, path });
};

const readInlineItems = (children: StoredChild[], context: ToLegacyContext, block: InlineBlock): InlineItem[] => {
    const inlineDepth = block.depth + 1;
    const items: InlineItem[] = [];

    for (const child of children) {
        const { node } = child;
        const options: NestedOptions = { path: child.path, context };

        if (node.type === undefined) {
            items.push(readTextItem(node, options, block.textStyle));
            continue;
        }

        if (node.type === 'break') {
            reportUndeclaredKeys(node, VOID_BLOCK_KEYS, options);

            appendBreak(items, child.path, block.textStyle);
            continue;
        }

        if (node.type === 'mention') {
            items.push(readMentionItem(node, options));
            continue;
        }

        items.push(readUnknownInline(node, options, inlineDepth));
    }

    return items;
};

// As in the reader, the order of the keys on a leaf does not tell two leaves apart.
const haveSameMarks = (first: PropertyEntry[], second: PropertyEntry[]): boolean => {
    if (first.length !== second.length) {
        return false;
    }

    return first.every((entry) => {
        return second.some((other) => other.key === entry.key && isDeepEqual(other.value, entry.value));
    });
};

const haveSameFormatting = (first: TextItem, second: TextItem): boolean => {
    return haveSameMarks(first.marks, second.marks) && isDeepEqual(first.link, second.link);
};

const isLineBreakOnly = (item: InlineItem | undefined): item is TextItem => {
    if (item?.kind !== 'text' || item.link !== undefined || item.text === '') {
        return false;
    }

    // A break in a styled item carries the item's style, which the leaves on both sides carry too.
    if (item.marks.some((mark) => mark.key !== LEGACY_TEXT_STYLE_KEY)) {
        return false;
    }

    return item.text.split(LINE_BREAK).every((part) => part === '');
};

// The reader splits one anchor at a line feed and the break between carries no link, so the anchor is written whole again.
const joinsAcrossBreak = (
    before: InlineItem | undefined,
    breakItem: InlineItem | undefined,
    next: TextItem,
): before is TextItem => {
    if (before?.kind !== 'text' || before.link === undefined || before.link.appearance !== undefined) {
        return false;
    }

    return next.text !== '' && isLineBreakOnly(breakItem) && haveSameFormatting(before, next);
};

const mergeAdjacentText = (items: InlineItem[]): InlineItem[] => {
    const merged: InlineItem[] = [];

    for (const item of items) {
        const previous: InlineItem | undefined = merged[merged.length - 1];
        const beforePrevious: InlineItem | undefined = merged[merged.length - 2];
        if (item.kind === 'text' && previous?.kind === 'text' && joinsAcrossBreak(beforePrevious, previous, item)) {
            beforePrevious.text += previous.text + item.text;
            merged.pop();
            continue;
        }

        if (previous?.kind === 'text' && item.kind === 'text' && haveSameFormatting(previous, item)) {
            previous.text += item.text;
            continue;
        }

        merged.push(item);
    }

    return merged;
};

const dropEmptyText = (items: InlineItem[], context: ToLegacyContext): InlineItem[] => {
    const kept: InlineItem[] = [];

    for (const item of items) {
        if (item.kind !== 'text' || item.text !== '') {
            kept.push(item);
            continue;
        }

        // A mark, colour or link on an empty leaf is no loss, but an undeclared key would have been written with it.
        if (item.marks.some((mark) => !LEAF_LEGACY_KEYS.includes(mark.key))) {
            report(context, 'lost-property', item.path);
        }
    }

    return kept;
};

const createLink = (link: LinkItem, run: TextItem[]): LegacyElement => {
    const declared: PropertyEntry[] = [{ key: LEGACY_URL_KEY, value: link.href }];
    let type = LEGACY_LINK_TYPE;
    let kind: LinkTargetKind = 'anchor';
    if (link.appearance !== undefined) {
        type = LEGACY_BUTTON_TYPE;
        kind = 'button';
    }

    const target = writeLinkTarget(kind, link.openInNewTab, link.target);

    if (target !== undefined) {
        declared.push({ key: LEGACY_TARGET_KEY, value: target });
    }

    if (link.appearance !== undefined) {
        declared.push({ key: LEGACY_BUTTON_STYLE_KEY, value: link.appearance });
    }

    return createLegacyElement(
        type,
        declared,
        link.undeclared,
        run.map((item) => createLeaf(item)),
    );
};

const isInSameLink = (link: LinkItem, item: InlineItem): item is TextItem => {
    return item.kind === 'text' && item.link !== undefined && isDeepEqual(item.link, link);
};

const wrapLinks = (items: InlineItem[]): LegacyNode[] => {
    const nodes: LegacyNode[] = [];
    let index = 0;

    while (index < items.length) {
        const item = items[index]!;

        if (item.kind === 'node') {
            nodes.push(item.node);
            index += 1;
            continue;
        }

        if (item.link === undefined) {
            nodes.push(createLeaf(item));
            index += 1;
            continue;
        }

        const run: TextItem[] = [item];
        let end = index + 1;
        while (end < items.length) {
            const candidate = items[end]!;
            if (!isInSameLink(item.link, candidate)) {
                break;
            }

            run.push(candidate);
            end += 1;
        }

        nodes.push(createLink(item.link, run));
        index = end;
    }

    return nodes;
};

const isLegacyInline = (node: LegacyNode): boolean => {
    return isLegacyElement(node) && LEGACY_SAME_LINE_TYPES.includes(node.type);
};

/** An empty leaf of a styled item carries the item's style, so the reader reads an item with no text as that style. */
const createEmptyLeaf = (textStyle: TextStyleName | undefined): LegacyText => {
    const leaf: LegacyText = { text: '' };

    for (const mark of readItemStyleMarks(textStyle)) {
        setOwn(leaf, mark.key, mark.value);
    }

    return leaf;
};

// Slate keeps a text node before, after and between inline elements, so the legacy editor would add them on load.
const surroundInlinesWithText = (nodes: LegacyNode[], textStyle: TextStyleName | undefined): LegacyNode[] => {
    const surrounded: LegacyNode[] = [];

    for (const node of nodes) {
        const previous: LegacyNode | undefined = surrounded[surrounded.length - 1];
        if (isLegacyInline(node) && (previous === undefined || isLegacyInline(previous))) {
            surrounded.push(createEmptyLeaf(textStyle));
        }

        surrounded.push(node);
    }

    const last: LegacyNode | undefined = surrounded[surrounded.length - 1];
    if (last !== undefined && isLegacyInline(last)) {
        surrounded.push(createEmptyLeaf(textStyle));
    }

    return surrounded;
};

// Only an item without any text takes its style on the empty leaves, since the empty leaves beside text are kept as they are.
const readEmptyLeafStyle = (items: InlineItem[], textStyle: TextStyleName | undefined): TextStyleName | undefined => {
    if (items.some((item) => item.kind === 'text' && item.text !== '')) {
        return undefined;
    }

    return textStyle;
};

const mapInline = (block: StoredNode, options: NestedOptions, inlineBlock: InlineBlock): LegacyNode[] => {
    const { path, context } = options;
    const children = readChildren(block.children, { path, code: 'lost-inline', context });
    const items = readInlineItems(children, context, inlineBlock);
    const emptyLeafStyle = readEmptyLeafStyle(items, inlineBlock.textStyle);

    const nodes = wrapLinks(dropEmptyText(mergeAdjacentText(items), context));
    if (nodes.length === 0) {
        return [createEmptyLeaf(emptyLeafStyle)];
    }

    return surroundInlinesWithText(nodes, emptyLeafStyle);
};

/** The text style of a text style block that holds a known style name, which a list or check item writes on its leaves. */
const readItemTextStyle = (node: StoredNode | undefined): TextStyleName | undefined => {
    if (node?.type !== 'textStyle' || typeof node.style !== 'string' || !isTextStyleName(node.style)) {
        return undefined;
    }

    return node.style;
};

const mapTextBlock = (
    block: StoredNode,
    form: LegacyForm,
    options: BlockOptions,
    itemStyle?: TextStyleName,
): LegacyElement[] => {
    const { path, columnBreak, context } = options;
    const nestedOptions: NestedOptions = { path, context };
    const align = readAlignEntries(block, nestedOptions);
    const children = mapInline(block, nestedOptions, { depth: path.length, textStyle: itemStyle });

    const declared = [...align, ...readBreakEntries(columnBreak)];
    const undeclaredEntries = readUndeclaredEntries(block, form.declaredKeys, context.copyBudget);
    const undeclared = keepWritableEntries(form.legacyKeys, undeclaredEntries, declared, nestedOptions);

    return [createLegacyElement(form.legacyType, declared, undeclared, children)];
};

const mapLostTextBlock = (block: StoredNode, form: LegacyForm, options: BlockOptions): LegacyElement[] => {
    report(options.context, 'lost-block', options.path);

    return mapTextBlock(block, form, options);
};

const mapTextStyleBlock = (block: StoredNode, options: BlockOptions): LegacyElement[] => {
    const { style } = block;
    if (typeof style !== 'string' || !isTextStyleName(style)) {
        return mapLostTextBlock(block, LEGACY_FORM_BY_BLOCK_TYPE.textStyle, options);
    }

    return mapTextBlock(block, { ...LEGACY_FORM_BY_BLOCK_TYPE.textStyle, legacyType: style }, options);
};

const asNestedForm = (form: LegacyForm): LegacyForm => {
    // Inside a list item the reader keeps a column break key as an undeclared property, so it is written back as one.
    return { ...form, legacyKeys: form.legacyKeys.filter((key) => key !== LEGACY_BREAK_AFTER_COLUMN_KEY) };
};

const asListItemParagraph = (form: LegacyForm): LegacyForm => {
    return { ...asNestedForm(form), legacyType: LEGACY_LIST_ITEM_PARAGRAPH_TYPE };
};

const isTooDeepForList = (path: LegacyRichTextPath): boolean => {
    return path.length + LIST_ITEM_CONTENT_DEPTH > MAX_DEPTH;
};

/** A text style block in a list item is written as the item's paragraph, with the style on each leaf; an unknown style is lost. */
const mapListItemTextStyle = (block: StoredNode, options: BlockOptions): LegacyElement[] => {
    const form = asListItemParagraph(LEGACY_FORM_BY_BLOCK_TYPE.textStyle);
    const style = readItemTextStyle(block);
    if (style === undefined) {
        return mapLostTextBlock(block, form, options);
    }

    return mapTextBlock(block, form, options, style);
};

const mapListItemChild = (child: StoredNode, options: BlockOptions): LegacyElement[] => {
    switch (child.type) {
        case 'paragraph':
            return mapTextBlock(child, asListItemParagraph(LEGACY_FORM_BY_BLOCK_TYPE.paragraph), options);
        case 'quote':
            return mapLostTextBlock(child, asListItemParagraph(LEGACY_FORM_BY_BLOCK_TYPE.quote), options);
        case 'textStyle':
            return mapListItemTextStyle(child, options);
        case 'bulletList':
            return mapList(child, asNestedForm(LEGACY_FORM_BY_BLOCK_TYPE.bulletList), options);
        case 'numberedList':
            return mapList(child, asNestedForm(LEGACY_FORM_BY_BLOCK_TYPE.numberedList), options);
        default:
            // The block type is an arbitrary stored value, not a union: any other type is unknown content.
            return mapUnknownBlock(child, options);
    }
};

/** Gives back the active break a block did not read, so the next break that is read takes it. */
const releaseColumnBreak = (context: ToLegacyContext): void => {
    context.columnBreaks -= 1;
};

const mapUnknownBlock = (block: StoredNode, options: BlockOptions): LegacyElement[] => {
    const { path, columnBreak, position, context } = options;
    const whole = writeWhole(block, path.length, { path, context, position });
    if (whole === null) {
        return writeClosestBlock(block, options);
    }

    // The reader reads no column break on a block it replaces by its content, so an active one that follows is lost.
    if (columnBreak?.value === ACTIVE_COLUMN_BREAK) {
        report(context, 'lost-block', columnBreak.path);
        releaseColumnBreak(context);
    }

    // The stored break stays as the reader kept it, and only a column break that follows overwrites it.
    for (const entry of readBreakEntries(columnBreak)) {
        setOwn(whole, entry.key, entry.value);
    }

    return [whole];
};

const isKeptActiveBreak = (entry: UndeclaredEntry): boolean => {
    return entry.key === LEGACY_BREAK_AFTER_COLUMN_KEY && entry.value === ACTIVE_COLUMN_BREAK;
};

/** The undeclared entries of a list; where a column is left, the active break the reader kept on a top-level list only picks where a break is written, so it is not one. */
const readListUndeclaredEntries = (list: StoredNode, form: LegacyForm, options: BlockOptions): UndeclaredEntry[] => {
    const { columnBreak, position, context } = options;
    const entries = readUndeclaredEntries(list, form.declaredKeys, context.copyBudget);
    // Past the last column the reader keeps the active break as stored, with no break block after it.
    const isPastLastColumn = columnBreak === undefined && !hasColumnLeft(context.columnBreaks, context.columns);
    const keepsStoredActiveBreak = position !== 'topLevel' || isPastLastColumn;

    return entries.filter((entry) => keepsStoredActiveBreak || !isKeptActiveBreak(entry));
};

const readLastParagraph = (items: LegacyNode[]): ListParagraph | undefined => {
    const lastItem = items[items.length - 1];
    if (!isLegacyElement(lastItem) || lastItem.type !== LEGACY_LIST_ITEM_TYPE) {
        return undefined;
    }

    const index = lastItem.children.length - 1;
    const paragraph = lastItem.children[index];
    if (!isLegacyElement(paragraph) || paragraph.type !== LEGACY_LIST_ITEM_PARAGRAPH_TYPE) {
        return undefined;
    }

    return { children: lastItem.children, index, paragraph };
};

/** Rebuilds a list item paragraph with the break after its alignment, as a paragraph written with a break has it. */
const withColumnBreak = (paragraph: LegacyElement, columnBreak: ColumnBreak): LegacyElement => {
    const entries: PropertyEntry[] = [];
    for (const key of Object.keys(paragraph)) {
        if (key !== LEGACY_TYPE_KEY && key !== LEGACY_CHILDREN_KEY && key !== LEGACY_BREAK_AFTER_COLUMN_KEY) {
            entries.push({ key, value: Reflect.get(paragraph, key) });
        }
    }

    const align = entries.filter((entry) => entry.key === LEGACY_ALIGN_KEY);
    const others = entries.filter((entry) => entry.key !== LEGACY_ALIGN_KEY);

    return createLegacyElement(
        paragraph.type,
        [...align, ...readBreakEntries(columnBreak)],
        others,
        paragraph.children,
    );
};

/** Where the column break that follows a list is written so the reader reads it back: on the list when it kept an active break there, else on the list's last paragraph, else on the list. */
const readListBreakPlace = (
    list: StoredNode,
    items: LegacyNode[],
    columnBreak: ColumnBreak | undefined,
): ListBreakPlace => {
    if (columnBreak === undefined) {
        return { on: 'none' };
    }

    const lastParagraph = readLastParagraph(items);
    if (lastParagraph === undefined || Reflect.get(list, LEGACY_BREAK_AFTER_COLUMN_KEY) === ACTIVE_COLUMN_BREAK) {
        return { on: 'list', columnBreak };
    }

    return { on: 'lastParagraph', columnBreak, lastParagraph };
};

/** @returns The break entries the list itself carries. */
const writeListBreak = (place: ListBreakPlace): PropertyEntry[] => {
    switch (place.on) {
        case 'none':
            return [];
        case 'list':
            return readBreakEntries(place.columnBreak);
        case 'lastParagraph': {
            const { children, index, paragraph } = place.lastParagraph;
            children[index] = withColumnBreak(paragraph, place.columnBreak);

            return [];
        }
    }
};

const mapList = (list: StoredNode, form: LegacyForm, options: BlockOptions): LegacyElement[] => {
    const { path, columnBreak, context } = options;
    if (isTooDeepForList(path)) {
        return writeClosestBlock(list, options);
    }

    if (list.type === 'numberedList' && list.start !== undefined) {
        report(context, 'lost-property', path);
    }

    const items: LegacyNode[] = [];
    for (const item of readChildren(list.children, { path, code: 'lost-block', context })) {
        const itemOptions: BlockOptions = {
            path: item.path,
            columnBreak: undefined,
            position: 'listChild',
            context,
        };

        if (item.node.type !== 'listItem') {
            items.push(...mapUnknownBlock(item.node, itemOptions));
            continue;
        }

        if (isTooDeepForList(item.path)) {
            items.push(...writeClosestBlock(item.node, itemOptions));
            continue;
        }

        const content: LegacyNode[] = [];
        for (const child of readChildren(item.node.children, { path: item.path, code: 'lost-block', context })) {
            const childOptions: BlockOptions = {
                path: child.path,
                columnBreak: undefined,
                position: 'nested',
                context,
            };

            content.push(...mapListItemChild(child.node, childOptions));
        }

        // Legacy has no list item without content, so the closest one holds an empty paragraph.
        if (content.length === 0) {
            report(context, 'lost-block', item.path);
            content.push(createClosestBlock('nested', '', []));
        }

        const itemEntries = readUndeclaredEntries(item.node, BLOCK_KEYS, context.copyBudget);
        const itemUndeclared = keepWritableEntries(LIST_ITEM_LEGACY_KEYS, itemEntries, [], itemOptions);
        items.push(createLegacyElement(LEGACY_LIST_ITEM_TYPE, [], itemUndeclared, content));
    }

    // Legacy has no empty list, so the closest one holds one empty item.
    if (items.length === 0) {
        report(context, 'lost-block', path);
        items.push(createClosestBlock('listChild', '', []));
    }

    const declared = writeListBreak(readListBreakPlace(list, items, columnBreak));
    const undeclaredEntries = readListUndeclaredEntries(list, form, options);
    const undeclared = keepWritableEntries(form.legacyKeys, undeclaredEntries, declared, { path, context });

    return [createLegacyElement(form.legacyType, declared, undeclared, items)];
};

const readCheckedFlag = (item: StoredNode, options: NestedOptions): boolean => {
    switch (item.checked) {
        case undefined:
        case false:
            return false;
        case true:
            return true;
        default:
            // The checked value is an arbitrary stored value: 'inProgress' and anything else is written unchecked.
            report(options.context, 'lost-property', options.path);

            return false;
    }
};

const createClosestCheckItem = (node: StoredNode, checked: boolean, options: CheckItemOptions): CheckItemWrite => {
    const { path, level, context } = options;
    const text = readText(node, context.copyBudget);

    return { path, level, align: [], checked, undeclared: [], children: [{ text }] };
};

const collectCheckItems = (list: StoredNode, options: CheckItemOptions): void => {
    const { path, level, writes, context } = options;
    // The reader refuses an indent above MAX_DEPTH, so the closest item sits at the deepest level it accepts.
    if (level > MAX_DEPTH) {
        report(context, 'lost-block', path);
        writes.push(createClosestCheckItem(list, false, { ...options, level: MAX_DEPTH }));

        return;
    }

    const items = readChildren(list.children, { path, code: 'lost-block', context });
    // Legacy has no check list node, so an empty one is written as one empty checkbox item.
    if (items.length === 0) {
        report(context, 'lost-block', path);
        writes.push(createClosestCheckItem(list, false, options));
    }

    reportUndeclaredKeys(list, BLOCK_KEYS, { path, context });

    for (const item of items) {
        collectCheckItem(item.node, { path: item.path, level, writes, context });
    }
};

const collectCheckItem = (item: StoredNode, options: CheckItemOptions): void => {
    const { path, level, writes, context } = options;
    const checked = readCheckedFlag(item, options);
    const children = readChildren(item.children, { path, code: 'lost-block', context });

    const paragraph: StoredChild | undefined = children[CHECK_ITEM_PARAGRAPH_INDEX];
    const nestedList: StoredChild | undefined = children[CHECK_ITEM_NESTED_LIST_INDEX];
    const paragraphStyle = readItemTextStyle(paragraph?.node);
    const hasParagraph =
        paragraph !== undefined && (paragraph.node.type === 'paragraph' || paragraphStyle !== undefined);
    const hasValidShape =
        item.type === 'checkItem' &&
        hasParagraph &&
        (nestedList === undefined || nestedList.node.type === 'checkList') &&
        children.length <= CHECK_ITEM_NESTED_LIST_INDEX + 1;
    if (!hasValidShape) {
        report(context, 'lost-block', path);
        writes.push(createClosestCheckItem(item, checked, options));

        return;
    }

    const paragraphOptions: NestedOptions = { path: paragraph.path, context };
    const align = readAlignEntries(paragraph.node, paragraphOptions);
    let paragraphForm: LegacyForm = LEGACY_FORM_BY_BLOCK_TYPE.paragraph;
    if (paragraphStyle !== undefined) {
        paragraphForm = LEGACY_FORM_BY_BLOCK_TYPE.textStyle;
    }

    // Convert keeps every undeclared key of a checkbox item on the check item, so none belongs to its paragraph.
    reportUndeclaredKeys(paragraph.node, paragraphForm.declaredKeys, paragraphOptions);

    writes.push({
        path,
        level,
        align,
        checked,
        undeclared: readUndeclaredEntries(item, CHECK_ITEM_KEYS, context.copyBudget),
        children: mapInline(paragraph.node, paragraphOptions, {
            depth: CHECKBOX_ITEM_DEPTH,
            textStyle: paragraphStyle,
        }),
    });

    if (nestedList !== undefined) {
        collectCheckItems(nestedList.node, { path: nestedList.path, level: level + 1, writes, context });
    }
};

/** Writes the indent of a check item: the entry the reader kept while the item sits at the indent the reader read from it, else the indent of its level. */
const writeCheckIndent = (indent: number, storedIndent: UndeclaredEntry | undefined): CheckIndent | undefined => {
    if (
        storedIndent?.hasSafeAddresses === true &&
        indent === (readCheckIndent(storedIndent.value) ?? BASE_CHECK_INDENT)
    ) {
        return { kind: 'stored', entry: storedIndent };
    }

    if (indent > BASE_CHECK_INDENT) {
        return { kind: 'own', entry: { key: LEGACY_INDENT_KEY, value: indent } };
    }

    return undefined;
};

const createCheckboxItem = (
    write: CheckItemWrite,
    columnBreak: ColumnBreak | undefined,
    context: ToLegacyContext,
): LegacyElement => {
    const declared = [...write.align];

    const storedIndent = write.undeclared.find((entry) => entry.key === LEGACY_INDENT_KEY);
    const checkIndent = writeCheckIndent(write.level - MIN_CHECK_LEVEL, storedIndent);
    if (checkIndent !== undefined) {
        declared.push({ key: checkIndent.entry.key, value: checkIndent.entry.value });
    }

    if (write.checked) {
        declared.push({ key: LEGACY_CHECKED_KEY, value: true });
    }

    declared.push(...readBreakEntries(columnBreak));
    // A stored indent written as the item's own is not undeclared, and one that is not stays to be reported lost.
    let undeclaredEntries = write.undeclared;
    if (checkIndent?.kind === 'stored') {
        undeclaredEntries = write.undeclared.filter((entry) => entry.key !== LEGACY_INDENT_KEY);
    }

    const undeclared = keepWritableEntries(CHECKBOX_ITEM_LEGACY_KEYS, undeclaredEntries, declared, {
        path: write.path,
        context,
    });

    return createLegacyElement(LEGACY_CHECKBOX_ITEM_TYPE, declared, undeclared, write.children);
};

const mapCheckList = (list: StoredNode, options: BlockOptions): LegacyElement[] => {
    const { path, columnBreak, context } = options;
    const writes: CheckItemWrite[] = [];
    collectCheckItems(list, { path, level: MIN_CHECK_LEVEL, writes, context });

    const items: LegacyElement[] = [];
    for (let index = 0; index < writes.length; index++) {
        let itemBreak: ColumnBreak | undefined;
        if (index === writes.length - 1) {
            itemBreak = columnBreak;
        }

        items.push(createCheckboxItem(writes[index]!, itemBreak, context));
    }

    return items;
};

const mapTopLevelBlock = (block: StoredNode, options: BlockOptions): LegacyElement[] => {
    switch (block.type) {
        case 'paragraph':
            return mapTextBlock(block, LEGACY_FORM_BY_BLOCK_TYPE.paragraph, options);
        case 'quote':
            return mapTextBlock(block, LEGACY_FORM_BY_BLOCK_TYPE.quote, options);
        case 'textStyle':
            return mapTextStyleBlock(block, options);
        case 'bulletList':
            return mapList(block, LEGACY_FORM_BY_BLOCK_TYPE.bulletList, options);
        case 'numberedList':
            return mapList(block, LEGACY_FORM_BY_BLOCK_TYPE.numberedList, options);
        case 'checkList':
            return mapCheckList(block, options);
        default:
            // The block type is an arbitrary stored value, not a union: any other type is unknown content.
            return mapUnknownBlock(block, options);
    }
};

const takeColumnBreak = (context: ToLegacyContext): ColumnBreakValue => {
    const isActive = hasColumnLeft(context.columnBreaks, context.columns);
    context.columnBreaks += 1;

    if (isActive) {
        return ACTIVE_COLUMN_BREAK;
    }

    return INACTIVE_COLUMN_BREAK;
};

/** Reads the column break that follows a block, which legacy stores on that block. */
const readFollowingBreak = (next: StoredChild | undefined, context: ToLegacyContext): ColumnBreak | undefined => {
    if (next?.node.type !== 'columnBreak') {
        return undefined;
    }

    reportUndeclaredKeys(next.node, VOID_BLOCK_KEYS, { path: next.path, context });
    const value = takeColumnBreak(context);
    if (value === INACTIVE_COLUMN_BREAK) {
        report(context, 'inactive-column-break', next.path);
    }

    return { value, path: next.path };
};

const mapTopLevel = (blocks: StoredChild[], context: ToLegacyContext): LegacyRichTextTree => {
    const nodes: LegacyRichTextTree = [];
    // Legacy has no check list node, so a check list joins one written right before it with no active break between.
    let endsInCheckList = false;
    let index = 0;

    while (index < blocks.length) {
        const { node: block, path } = blocks[index]!;

        // Legacy stores one break on a block, so a break with no block before it or right after another is left out.
        if (block.type === 'columnBreak') {
            reportUndeclaredKeys(block, VOID_BLOCK_KEYS, { path, context });
            report(context, 'dropped-column-break', path);
            index += 1;
            continue;
        }

        const columnBreak = readFollowingBreak(blocks[index + 1], context);
        const isCheckList = block.type === 'checkList';
        if (isCheckList && endsInCheckList) {
            report(context, 'lost-block', path);
        }

        const options: BlockOptions = { path, columnBreak, position: 'topLevel', context };
        for (const node of mapTopLevelBlock(block, options)) {
            nodes.push(node);
        }

        endsInCheckList = isCheckList && columnBreak?.value !== ACTIVE_COLUMN_BREAK;
        index += 1;
        if (columnBreak !== undefined) {
            index += 1;
        }
    }

    // The legacy editor draws no line to type in for an empty tree.
    if (nodes.length === 0 && blocks.length > 0) {
        nodes.push(createClosestBlock('topLevel', '', []));
    }

    return nodes;
};

/** Whether the diagnostic names a change that loses nothing legacy can hold, which leaves the written tree exact. */
const isParityDiagnostic = (
    diagnostic: LegacyRichTextWriteDiagnostic,
): diagnostic is LegacyRichTextParityDiagnostic => {
    switch (diagnostic.code) {
        case 'inactive-column-break':
        case 'dropped-column-break':
            return true;
        case 'lost-block':
        case 'lost-inline':
        case 'lost-mark':
        case 'lost-property':
        case 'lost-alignment':
            return false;
    }
};

// A tree the reader would refuse, as a tree or once serialized, or one whose copy ran out of budget, cannot be read back.
const isReadableTree = (value: LegacyRichTextTree, budget: CopyBudget): boolean => {
    if (isCopyBudgetExhausted(budget)) {
        return false;
    }

    if (!isReadAsStored(inspectLegacyTree(value, 0))) {
        return false;
    }

    return !exceedsDocumentBytes(JSON.stringify(value));
};

const createNotReversibleResult = (code: LegacyRichTextNotReversibleCode): ToLegacyRichTextResult => {
    return { outcome: 'not-reversible', diagnostics: [{ code, path: DOCUMENT_PATH }] };
};

/**
 * Writes a document of the new format as the legacy Slate tree the legacy editor stores, in its closest legacy form.
 *
 * @returns `exact` with a parity diagnostic per column break written inactive or left out, `lossy` with one diagnostic
 * per code and path, or `not-reversible` with no tree: `lost-document` for a value that is not a document,
 * `limit-exceeded` for a tree the reader would refuse.
 * @example
 * const result = toLegacyRichText(document, { columns: 2 });
 * if (result.outcome === 'not-reversible') {
 *     keepDraft(document);
 *     if (result.diagnostics[0].code === 'limit-exceeded') {
 *         showTooLargeMessage();
 *     }
 *     return;
 * }
 * save(JSON.stringify(result.value));
 */
export const toLegacyRichText = (
    document: OpenRichTextDocument,
    options: ToLegacyRichTextOptions = {},
): ToLegacyRichTextResult => {
    const { columns = DEFAULT_COLUMNS } = options;
    const context: ToLegacyContext = {
        diagnostics: [],
        reportedKeys: new Set(),
        columns,
        columnBreaks: 0,
        copyBudget: createCopyBudget(MAX_COPIED_VALUES),
    };
    const root: unknown = document;
    if (typeof root !== 'object' || root === null || Reflect.get(root, DOCUMENT_VERSION_KEY) !== DOCUMENT_VERSION) {
        return createNotReversibleResult('lost-document');
    }

    const storedBlocks: unknown = Reflect.get(root, DOCUMENT_BLOCKS_KEY);
    if (!Array.isArray(storedBlocks)) {
        return createNotReversibleResult('lost-document');
    }

    for (const key of Object.keys(root)) {
        if (!DOCUMENT_KEYS.includes(key)) {
            report(context, 'lost-property', DOCUMENT_PATH);
        }
    }

    const blocks = readChildren(storedBlocks, { path: DOCUMENT_PATH, code: 'lost-block', context });
    const value = mapTopLevel(blocks, context);
    if (!isReadableTree(value, context.copyBudget)) {
        return createNotReversibleResult('limit-exceeded');
    }

    const parityDiagnostics = context.diagnostics.filter(isParityDiagnostic);
    const [firstDiagnostic, ...otherDiagnostics] = context.diagnostics;
    if (firstDiagnostic === undefined || parityDiagnostics.length === context.diagnostics.length) {
        return { outcome: 'exact', value, diagnostics: parityDiagnostics };
    }

    return { outcome: 'lossy', value, diagnostics: [firstDiagnostic, ...otherDiagnostics] };
};
