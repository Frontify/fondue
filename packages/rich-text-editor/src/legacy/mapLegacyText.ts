/* (c) Copyright Frontify Ltd., all rights reserved. */

import { parseLegacyColor } from './color';
import { type CopyBudget, chargeCopyBudget, copyValue, isCopyBudgetExhausted, isDeepEqual, setOwn } from './copyValue';
import { isSafeHref, readSearchResultLink } from './link';
import {
    type LegacyElement,
    type LegacyRichTextPath,
    type LegacyRichTextReviewCode,
    type LegacyRichTextReviewDiagnostic,
    type LegacyText,
    type LinkValue,
    type OpenBlock,
    type OpenInline,
    type ResolveMention,
} from './types';
import {
    LEGACY_CHOSEN_LINK_KEY,
    LEGACY_COLOR_KEY,
    LEGACY_TEXT_STYLE_KEY,
    LEGACY_URL_KEY,
    LINE_BREAK,
    TEXT_MARK_KEYS,
    isReservedType,
} from './vocabulary';

export type OpenNode = OpenBlock & { [property: string]: unknown };
type OpenText = Extract<OpenInline, { text: string }>;
type OpenInlineElement = Exclude<OpenInline, OpenText>;
type KeptWholeNode = OpenNode & OpenInlineElement;

export type MappingContext = {
    diagnostics: LegacyRichTextReviewDiagnostic[];
    copyBudget: CopyBudget;
    reservedTypePath?: LegacyRichTextPath;
    resolveMention?: ResolveMention;
};
export type TextLeafOptions = {
    path: LegacyRichTextPath;
    blockStyle: string;
    link?: LinkValue;
    context: MappingContext;
};

type MarkEntry = { key: string; value: unknown };
type PendingDescendant = { node: unknown; path: LegacyRichTextPath };

const TYPE_KEY = 'type';
const CHILDREN_KEY = 'children';
const FONT_COLOR_KEY = 'fontColor';
const LINK_KEY = 'link';
const HREF_KEY = 'href';
const ADDRESS_KEYS = [LEGACY_URL_KEY, HREF_KEY];
// Keys the new format gives a meaning of its own; a legacy value under them must not read as that meaning.
const RESERVED_TEXT_KEYS = [TYPE_KEY, CHILDREN_KEY, FONT_COLOR_KEY, LINK_KEY, ...TEXT_MARK_KEYS];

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

// A node kept whole keeps its type and its descendants' types, so a type the new format declares would be read as a real node of it.
const findReservedType = (element: LegacyElement, path: LegacyRichTextPath): LegacyRichTextPath | undefined => {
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

        const type: unknown = Reflect.get(node, TYPE_KEY);
        if (typeof type === 'string' && isReservedType(type)) {
            return nodePath;
        }

        const children: unknown = Reflect.get(node, CHILDREN_KEY);
        if (Array.isArray(children)) {
            for (let index = children.length - 1; index >= 0; index--) {
                pending.push({ node: children[index], path: [...nodePath, index] });
            }
        }
    }

    return undefined;
};

const noteReservedType = (element: LegacyElement, path: LegacyRichTextPath, context: MappingContext): void => {
    if (context.reservedTypePath === undefined) {
        context.reservedTypePath = findReservedType(element, path);
    }
};

const readLinkHref = (link: object): unknown => Reflect.get(link, HREF_KEY);

// Keys whose object value holds an address: the legacy chosen link, and the new format's link of a text.
const NESTED_ADDRESS_READERS = [
    { key: LEGACY_CHOSEN_LINK_KEY, readAddress: readSearchResultLink },
    { key: LINK_KEY, readAddress: readLinkHref },
];

const hasUnsafeNestedAddress = (node: object, key: string, readAddress: (value: object) => unknown): boolean => {
    if (!Object.keys(node).includes(key)) {
        return false;
    }

    const value: unknown = Reflect.get(node, key);
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const address = readAddress(value);

    return address !== undefined && !isSafeHref(address);
};

const deleteUnsafeAddresses = (node: object): boolean => {
    let hasDeleted = false;

    for (const key of ADDRESS_KEYS) {
        if (Object.keys(node).includes(key) && !isSafeHref(Reflect.get(node, key))) {
            Reflect.deleteProperty(node, key);
            hasDeleted = true;
        }
    }

    for (const { key, readAddress } of NESTED_ADDRESS_READERS) {
        if (hasUnsafeNestedAddress(node, key, readAddress)) {
            Reflect.deleteProperty(node, key);
            hasDeleted = true;
        }
    }

    return hasDeleted;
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

        const children: unknown = Reflect.get(node, CHILDREN_KEY);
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

const readTextMarks = (leaf: LegacyText, options: TextLeafOptions): MarkEntry[] => {
    const { path, blockStyle, link, context } = options;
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
        if (key === 'superscript' && leaf.subscript === true) {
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
        entries.push({ key: 'link', value: link });
    }

    if (leaf[LEGACY_TEXT_STYLE_KEY] === blockStyle) {
        acceptedKeys.push(LEGACY_TEXT_STYLE_KEY);
    }

    for (const key of Object.keys(leaf)) {
        if (acceptedKeys.includes(key)) {
            continue;
        }

        report(context, 'unknown-property', path);
        if (!RESERVED_TEXT_KEYS.includes(key)) {
            entries.push({ key, value: leaf[key] });
        }
    }

    return entries;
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
