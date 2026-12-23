/* (c) Copyright Frontify Ltd., all rights reserved. */

import { parseLegacyColor } from './color';
import { type CopyBudget, chargeCopyBudget, copyValue, isCopyBudgetExhausted, isDeepEqual, setOwn } from './copyValue';
import { isDrawnAsBlock, isLegacyElement, isLegacyText } from './legacyNode';
import { LINK_KEY } from './link';
import {
    type ConvertLegacyRichTextOptions,
    type LegacyElement,
    type LegacyNode,
    type LegacyRichTextPath,
    type LegacyRichTextReaderCode,
    type LegacyRichTextReaderDiagnostic,
    type LegacyText,
    type LinkValue,
    type OpenBlock,
    type OpenInline,
    type TextStyleName,
} from './types';
import {
    LEGACY_CHECKBOX_ITEM_TYPE,
    LEGACY_CHILDREN_KEY,
    LEGACY_COLOR_KEY,
    LEGACY_PARAGRAPH_TYPE,
    LEGACY_MENTION_TYPE,
    LEGACY_TEXT_STYLE_KEY,
    LEGACY_TYPE_KEY,
    LINE_BREAK,
    TEXT_MARK_KEYS,
    isCheckListTextStyle,
    isReservedType,
    isSuperscriptBesideSubscript,
    isTextStyleName,
} from './vocabulary';

export type OpenNode = OpenBlock & { [property: string]: unknown };
type OpenText = Extract<OpenInline, { text: string }>;

export type MappingContext = {
    diagnostics: LegacyRichTextReaderDiagnostic[];
    copyBudget: CopyBudget;
    resolveMention: ConvertLegacyRichTextOptions['resolveMention'];
    columns: number;
    /** The column breaks read so far, which the writer counts the same way. */
    columnBreaks: number;
};
/**
 * `item` when legacy draws the line in its text's style (list item and check item), `block` when the block's type decides
 * and a leaf style is not drawn, and `impliedItem` for an item line whose leaf without a style takes `style`, from a heading that reads as the paragraph of a list item.
 */
export type TextStyleSource =
    | { kind: 'block' }
    | { kind: 'item' }
    | { kind: 'impliedItem'; style: string }
    | { kind: 'styledItem'; style: TextStyleName };
export type TextLeafOptions = {
    path: LegacyRichTextPath;
    blockStyle: string;
    styleSource: TextStyleSource;
    link?: LinkValue;
    context: MappingContext;
};

type MarkEntry = { key: string; value: unknown };
type PendingDescendant = { node: unknown; path: LegacyRichTextPath };
type UndeclaredPropertiesOptions = {
    element: LegacyElement;
    acceptedKeys: readonly string[];
    reservedKeys: readonly string[];
    target: object;
    path: LegacyRichTextPath;
    context: MappingContext;
};

const FONT_COLOR_KEY = 'fontColor';
// Keys the new format gives a meaning of its own; a legacy value under them must not read as that meaning.
const RESERVED_TEXT_KEYS = new Set<string>([
    LEGACY_TYPE_KEY,
    LEGACY_CHILDREN_KEY,
    FONT_COLOR_KEY,
    LINK_KEY,
    ...TEXT_MARK_KEYS,
]);

export const isOpenText = (inline: OpenInline): inline is OpenText => {
    return inline.type === undefined;
};

export const report = (context: MappingContext, code: LegacyRichTextReaderCode, path: LegacyRichTextPath): void => {
    context.diagnostics.push({ code, path });
};

/** Finds the first node at or below an element whose type the new format declares, as the path of that node. */
export const findReservedType = (element: object, path: LegacyRichTextPath): LegacyRichTextPath | undefined => {
    const pending: PendingDescendant[] = [{ node: element, path }];

    while (pending.length > 0) {
        const next = pending.pop();
        if (next === undefined) {
            break;
        }

        const { node, path: nodePath } = next;
        if (typeof node !== 'object' || node === null) {
            continue;
        }

        const type: unknown = Reflect.get(node, LEGACY_TYPE_KEY);
        if (typeof type === 'string' && isReservedType(type)) {
            return nodePath;
        }

        const children: unknown = Reflect.get(node, LEGACY_CHILDREN_KEY);
        if (Array.isArray(children)) {
            for (let index = children.length - 1; index >= 0; index--) {
                pending.push({ node: children[index], path: [...nodePath, index] });
            }
        }
    }

    return undefined;
};

type UndeclaredKey = { key: string; code: Extract<LegacyRichTextReaderCode, 'property-dropped' | 'unknown-property'> };

const readUndeclaredKeys = (options: Omit<UndeclaredPropertiesOptions, 'target'>): UndeclaredKey[] => {
    const { element, acceptedKeys, reservedKeys } = options;
    const undeclared: UndeclaredKey[] = [];

    for (const key of Object.keys(element)) {
        if (acceptedKeys.includes(key)) {
            continue;
        }

        if (reservedKeys.includes(key)) {
            undeclared.push({ key, code: 'property-dropped' });
        } else {
            undeclared.push({ key, code: 'unknown-property' });
        }
    }

    return undeclared;
};

/** Reports each key of an element that is not accepted, as dropped when the key is reserved. */
export const reportUndeclaredProperties = (options: Omit<UndeclaredPropertiesOptions, 'target'>): void => {
    const { path, context } = options;

    for (const { code } of readUndeclaredKeys(options)) {
        report(context, code, path);
    }
};

/** Copies each key of an element that is not accepted onto the node it maps to, unless the key is reserved, and reports it. */
export const copyUndeclaredProperties = (options: UndeclaredPropertiesOptions): void => {
    const { element, target, path, context } = options;

    for (const { key, code } of readUndeclaredKeys(options)) {
        report(context, code, path);

        if (code === 'unknown-property') {
            setOwn(target, key, copyValue(element[key], context.copyBudget));
        }
    }
};

const haveSameMarks = (first: OpenText, second: OpenText): boolean => {
    const firstKeys = Object.keys(first).filter((key) => key !== 'text');
    const secondKeys = new Set(Object.keys(second).filter((key) => key !== 'text'));
    if (firstKeys.length !== secondKeys.size) {
        return false;
    }

    for (const key of firstKeys) {
        if (!secondKeys.has(key) || !isDeepEqual(first[key], second[key])) {
            return false;
        }
    }

    return true;
};

export const mergeAdjacentText = (inlines: OpenInline[]): OpenInline[] => {
    const merged: OpenInline[] = [];

    for (const inline of inlines) {
        const previous: OpenInline | undefined = merged[merged.length - 1];
        if (previous !== undefined && isOpenText(previous) && isOpenText(inline) && haveSameMarks(previous, inline)) {
            previous.text += inline.text;
            continue;
        }

        merged.push(inline);
    }

    return merged;
};

// Every part gets its own leaf and copy of the marks, and all of it is charged, so a long text cannot multiply its marks.
const createText = (text: string, marks: MarkEntry[], context: MappingContext): OpenText => {
    const leaf: OpenText = { text };
    chargeCopyBudget(context.copyBudget, 1);

    for (const mark of marks) {
        if (!chargeCopyBudget(context.copyBudget, 1)) {
            break;
        }

        setOwn(leaf, mark.key, copyValue(mark.value, context.copyBudget));
    }

    return leaf;
};

type UndeclaredLeafKey = 'dropped' | 'kept-for-review' | 'kept';

const readUndeclaredLeafKey = (key: string, styleSource: TextStyleSource): UndeclaredLeafKey => {
    if (RESERVED_TEXT_KEYS.has(key)) {
        return 'dropped';
    }

    if (key !== LEGACY_TEXT_STYLE_KEY) {
        return 'kept';
    }

    // Legacy draws each leaf's text style in an item, and the new format draws one for the whole item, so a person checks the rest.
    switch (styleSource.kind) {
        case 'block':
            return 'kept';
        case 'item':
        case 'impliedItem':
        case 'styledItem':
            return 'kept-for-review';
    }
};

const readUnknownProperties = (
    leaf: LegacyText,
    acceptedKeys: ReadonlySet<string>,
    options: TextLeafOptions,
): MarkEntry[] => {
    const { path, styleSource, context } = options;
    const entries: MarkEntry[] = [];

    for (const key of Object.keys(leaf)) {
        if (acceptedKeys.has(key)) {
            continue;
        }

        switch (readUndeclaredLeafKey(key, styleSource)) {
            case 'dropped':
                report(context, 'property-dropped', path);
                break;
            case 'kept-for-review':
                report(context, 'list-item-style', path);
                entries.push({ key, value: leaf[key] });
                break;
            case 'kept':
                report(context, 'unknown-property', path);
                entries.push({ key, value: leaf[key] });
                break;
        }
    }

    return entries;
};

/** Whether text shows nothing: it is empty or only whitespace. */
const isBlank = (text: string): boolean => text.trim() === '';

const readTextStyleEntries = (leaf: LegacyText, options: TextLeafOptions, acceptedKeys: string[]): MarkEntry[] => {
    const { blockStyle, styleSource } = options;
    const textStyle = leaf[LEGACY_TEXT_STYLE_KEY];

    // The item's block carries the style, so its leaves hold no copy of it, and a blank leaf shows none of its own.
    if (styleSource.kind === 'styledItem' && (textStyle === styleSource.style || isBlank(leaf.text))) {
        acceptedKeys.push(LEGACY_TEXT_STYLE_KEY);

        return [];
    }

    if (textStyle === blockStyle) {
        acceptedKeys.push(LEGACY_TEXT_STYLE_KEY);

        return [{ key: LEGACY_TEXT_STYLE_KEY, value: textStyle }];
    }

    if (blockStyle === LEGACY_PARAGRAPH_TYPE && isCheckListTextStyle(textStyle)) {
        acceptedKeys.push(LEGACY_TEXT_STYLE_KEY);

        return [{ key: LEGACY_TEXT_STYLE_KEY, value: LEGACY_CHECKBOX_ITEM_TYPE }];
    }

    switch (styleSource.kind) {
        case 'impliedItem':
            if (textStyle === undefined || textStyle === styleSource.style) {
                acceptedKeys.push(LEGACY_TEXT_STYLE_KEY);

                return [{ key: LEGACY_TEXT_STYLE_KEY, value: styleSource.style }];
            }

            return [];
        case 'block':
            // Legacy draws a leaf text style only in list and check items.
            if (typeof textStyle === 'string') {
                acceptedKeys.push(LEGACY_TEXT_STYLE_KEY);

                return [{ key: LEGACY_TEXT_STYLE_KEY, value: textStyle }];
            }

            return [];
        case 'item':
        case 'styledItem':
            return [];
    }
};

const readTextMarks = (leaf: LegacyText, options: TextLeafOptions): MarkEntry[] => {
    const { path, link, context } = options;
    const entries: MarkEntry[] = [];
    const acceptedKeys = ['text'];

    for (const key of TEXT_MARK_KEYS) {
        const value = leaf[key];
        if (value === false) {
            acceptedKeys.push(key);
            continue;
        }

        if (value !== true) {
            continue;
        }

        acceptedKeys.push(key);
        if (isSuperscriptBesideSubscript(key, leaf.subscript)) {
            report(context, 'excluded-marks', path);
            continue;
        }

        entries.push({ key, value: true });
    }

    if (leaf[LEGACY_COLOR_KEY] !== undefined) {
        acceptedKeys.push(LEGACY_COLOR_KEY);
        const color = parseLegacyColor(leaf[LEGACY_COLOR_KEY]);
        if (color === null) {
            report(context, 'color-unparsed', path);
        } else {
            entries.push({ key: FONT_COLOR_KEY, value: { color } });
        }
    }

    if (link !== undefined) {
        entries.push({ key: LINK_KEY, value: link });
    }

    entries.push(...readTextStyleEntries(leaf, options, acceptedKeys));

    return [...entries, ...readUnknownProperties(leaf, new Set(acceptedKeys), options)];
};

/** The text leaves an item run draws on its own line; undefined when it holds a block or a value that is no node. */
const collectItemLeaves = (nodes: readonly LegacyNode[]): LegacyText[] | undefined => {
    const leaves: LegacyText[] = [];
    const pending: LegacyNode[] = [...nodes];

    while (pending.length > 0) {
        const node = pending.pop()!;
        if (isLegacyText(node)) {
            leaves.push(node);
            continue;
        }

        if (!isLegacyElement(node)) {
            return undefined;
        }

        if (node.type === LEGACY_MENTION_TYPE) {
            // A mention reads from its own value, so the text inside it does not decide the style.
            continue;
        }

        // Read before the guard: its false branch narrows `node` to never.
        const { children } = node;
        if (isDrawnAsBlock(node)) {
            return undefined;
        }

        pending.push(...children);
    }

    return leaves;
};

/** The leaves that decide an item's style: those with visible text, else those with whitespace, else the empty ones. */
const readDecidingLeaves = (leaves: LegacyText[]): LegacyText[] => {
    const visible = leaves.filter((leaf) => !isBlank(leaf.text));
    if (visible.length > 0) {
        return visible;
    }

    const whitespace = leaves.filter((leaf) => leaf.text !== '');
    if (whitespace.length > 0) {
        return whitespace;
    }

    return leaves;
};

/**
 * The text style the deciding leaves of an item run share, when it is a text style name. Undefined for mixed, unknown
 * or unreadable leaves.
 *
 * @param impliedStyle - the style of a leaf that stores none, and of a run without leaves
 */
export const readUniformItemStyle = (
    nodes: readonly LegacyNode[],
    impliedStyle: string | undefined,
): TextStyleName | undefined => {
    const leaves = collectItemLeaves(nodes);
    if (leaves === undefined) {
        return undefined;
    }

    const styles = new Set<unknown>();
    for (const leaf of readDecidingLeaves(leaves)) {
        let style = leaf[LEGACY_TEXT_STYLE_KEY];
        if (style === undefined) {
            style = impliedStyle;
        }

        styles.add(style);
    }

    if (leaves.length === 0) {
        styles.add(impliedStyle);
    }

    const [style] = styles;
    if (styles.size !== 1 || typeof style !== 'string' || !isTextStyleName(style)) {
        return undefined;
    }

    return style;
};

export const appendTextLeaf = (output: OpenInline[], leaf: LegacyText, options: TextLeafOptions): void => {
    const marks = readTextMarks(leaf, options);
    if (leaf.text === '') {
        return;
    }

    const { context } = options;
    const parts = leaf.text.split(LINE_BREAK);

    for (let index = 0; index < parts.length; index++) {
        if (isCopyBudgetExhausted(context.copyBudget)) {
            return;
        }

        if (index > 0) {
            chargeCopyBudget(context.copyBudget, 1);
            output.push({ type: 'break' });
        }

        if (parts[index] !== '') {
            output.push(createText(parts[index]!, marks, context));
        }
    }
};
