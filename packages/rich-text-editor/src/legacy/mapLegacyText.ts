/* (c) Copyright Frontify Ltd., all rights reserved. */

import { parseLegacyColor } from './color';
import { type CopyBudget, chargeCopyBudget, copyValue, isCopyBudgetExhausted, isDeepEqual, setOwn } from './copyValue';
import { LINK_KEY, deleteUnsafeAddresses } from './link';
import {
    type ConvertLegacyRichTextOptions,
    type LegacyElement,
    type LegacyRichTextPath,
    type LegacyRichTextReviewCode,
    type LegacyRichTextReviewDiagnostic,
    type LegacyText,
    type LinkValue,
    type OpenBlock,
    type OpenInline,
} from './types';
import {
    LEGACY_CHECKBOX_ITEM_TYPE,
    LEGACY_CHILDREN_KEY,
    LEGACY_COLOR_KEY,
    LEGACY_PARAGRAPH_TYPE,
    LEGACY_TEXT_STYLE_KEY,
    LEGACY_TYPE_KEY,
    LINE_BREAK,
    TEXT_MARK_KEYS,
    isCheckListTextStyle,
    isReservedType,
    isSuperscriptBesideSubscript,
} from './vocabulary';

export type OpenNode = OpenBlock & { [property: string]: unknown };
type OpenText = Extract<OpenInline, { text: string }>;
type OpenInlineElement = Exclude<OpenInline, OpenText>;
type KeptWholeNode = OpenNode & OpenInlineElement;

export type MappingContext = {
    diagnostics: LegacyRichTextReviewDiagnostic[];
    copyBudget: CopyBudget;
    reservedTypePath?: LegacyRichTextPath;
    resolveMention: ConvertLegacyRichTextOptions['resolveMention'];
};
/** `'item'` when legacy draws the line in its text's style (list item and check item), `'block'` when the block's type decides and a leaf style is not drawn. */
export type TextStyleSource = 'block' | 'item';
export type TextLeafOptions = {
    path: LegacyRichTextPath;
    blockStyle: string;
    styleSource: TextStyleSource;
    link?: LinkValue;
    context: MappingContext;
};

type MarkEntry = { key: string; value: unknown };
type PendingDescendant = { node: unknown; path: LegacyRichTextPath };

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

export const report = (context: MappingContext, code: LegacyRichTextReviewCode, path: LegacyRichTextPath): void => {
    context.diagnostics.push({ code, path });
};

const copyElementInto = (target: object, element: LegacyElement, context: MappingContext): void => {
    for (const key of Object.keys(element)) {
        setOwn(target, key, copyValue(element[key], context.copyBudget));
    }
};

/**
 * Finds the first node at or below an element whose type the new format declares, as the path of that node. A node kept
 * whole keeps its descendants' types, so a declared type would be read as a real node of it.
 */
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

const noteReservedType = (element: LegacyElement, path: LegacyRichTextPath, context: MappingContext): void => {
    context.reservedTypePath ??= findReservedType(element, path);
};

// A kept-whole element is shown as it is, so an address a link would have dropped must not survive in it.
const dropUnsafeAddresses = (copy: object, path: LegacyRichTextPath, context: MappingContext): void => {
    const pending: PendingDescendant[] = [{ node: copy, path }];

    while (pending.length > 0) {
        const next = pending.pop();
        if (next === undefined) {
            break;
        }

        const { node, path: nodePath } = next;
        if (typeof node !== 'object' || node === null) {
            continue;
        }

        if (deleteUnsafeAddresses(node)) {
            report(context, 'link-unsafe', nodePath);
        }

        const children: unknown = Reflect.get(node, LEGACY_CHILDREN_KEY);
        if (Array.isArray(children)) {
            for (let index = children.length - 1; index >= 0; index--) {
                pending.push({ node: children[index], path: [...nodePath, index] });
            }
        }
    }
};

/** Keeps an element the mapping cannot read as it is, and reports it for review. */
export const keepWhole = (element: LegacyElement, path: LegacyRichTextPath, context: MappingContext): KeptWholeNode => {
    report(context, 'unknown-element', path);
    noteReservedType(element, path, context);
    const copy: KeptWholeNode = { type: element.type };
    copyElementInto(copy, element, context);
    dropUnsafeAddresses(copy, path, context);

    return copy;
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

const readUnknownProperties = (
    leaf: LegacyText,
    acceptedKeys: ReadonlySet<string>,
    path: LegacyRichTextPath,
    context: MappingContext,
): MarkEntry[] => {
    const entries: MarkEntry[] = [];

    for (const key of Object.keys(leaf)) {
        if (acceptedKeys.has(key)) {
            continue;
        }

        report(context, 'unknown-property', path);
        if (!RESERVED_TEXT_KEYS.has(key)) {
            entries.push({ key, value: leaf[key] });
        }
    }

    return entries;
};

const readTextStyleEntries = (
    leaf: LegacyText,
    blockStyle: string,
    styleSource: TextStyleSource,
    acceptedKeys: string[],
): MarkEntry[] => {
    const textStyle = leaf[LEGACY_TEXT_STYLE_KEY];

    if (textStyle === blockStyle) {
        acceptedKeys.push(LEGACY_TEXT_STYLE_KEY);

        return [{ key: LEGACY_TEXT_STYLE_KEY, value: textStyle }];
    }

    if (blockStyle === LEGACY_PARAGRAPH_TYPE && isCheckListTextStyle(textStyle)) {
        acceptedKeys.push(LEGACY_TEXT_STYLE_KEY);

        return [{ key: LEGACY_TEXT_STYLE_KEY, value: LEGACY_CHECKBOX_ITEM_TYPE }];
    }

    switch (styleSource) {
        case 'block':
            // Legacy draws a leaf text style only in list and check items.
            if (typeof textStyle === 'string') {
                acceptedKeys.push(LEGACY_TEXT_STYLE_KEY);

                return [{ key: LEGACY_TEXT_STYLE_KEY, value: textStyle }];
            }

            return [];
        case 'item':
            return [];
    }
};

const readTextMarks = (leaf: LegacyText, options: TextLeafOptions): MarkEntry[] => {
    const { path, blockStyle, styleSource, link, context } = options;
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

    entries.push(...readTextStyleEntries(leaf, blockStyle, styleSource, acceptedKeys));

    return [...entries, ...readUnknownProperties(leaf, new Set(acceptedKeys), path, context)];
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
