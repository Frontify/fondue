/* (c) Copyright Frontify Ltd., all rights reserved. */

import { BLOCK_ENTRIES } from './blockEntries';
import { type LegacyElement, type LegacyNode, type LegacyText } from './types';
import { LEGACY_CHECKBOX_ITEM_TYPE, LEGACY_CHILDREN_KEY, LEGACY_LIST_ITEM_TYPE, LEGACY_TYPE_KEY } from './vocabulary';

export type UntypedLegacyElement = { children: LegacyNode[]; [property: string]: unknown };

export const isLegacyText = (value: unknown): value is LegacyText => {
    return typeof value === 'object' && value !== null && 'text' in value && typeof value.text === 'string';
};

export const isLegacyElement = (value: unknown): value is LegacyElement => {
    return (
        typeof value === 'object' &&
        value !== null &&
        LEGACY_TYPE_KEY in value &&
        typeof value.type === 'string' &&
        LEGACY_CHILDREN_KEY in value &&
        Array.isArray(value.children)
    );
};

/**
 * Whether legacy draws a node as a block of its own; an element of a type it does not know may be inline, so it is not one.
 * A list item and a check item are blocks without an entry, because the reader maps them through the list and the check run.
 */
export const isDrawnAsBlock = (node: LegacyNode): node is LegacyElement => {
    if (isLegacyText(node)) {
        return false;
    }

    return (
        BLOCK_ENTRIES.has(node.type) || node.type === LEGACY_LIST_ITEM_TYPE || node.type === LEGACY_CHECKBOX_ITEM_TYPE
    );
};

/**
 * Reads the text legacy showed for a leaf whose `text` is not a string: its React leaf printed `{leaf.text}`,
 * which is a finite number's digits, and nothing for null, undefined and a boolean.
 *
 * @returns The text to read, or undefined when the value is not such a leaf, a string leaf and an element included.
 */
export const readCoercedLeafText = (value: unknown): string | undefined => {
    if (typeof value !== 'object' || value === null || !('text' in value) || isLegacyElement(value)) {
        return undefined;
    }

    const { text } = value;
    if (typeof text === 'number' && Number.isFinite(text)) {
        return String(text);
    }

    if (text === null || text === undefined || typeof text === 'boolean') {
        return '';
    }

    return undefined;
};

/**
 * Whether a node is an element with no type: Slate draws it as the default block, which legacy draws as a paragraph.
 * A `type` that is present but not a string is not one, and a `text` key makes the node a leaf.
 */
export const isUntypedLegacyElement = (value: unknown): value is UntypedLegacyElement => {
    return (
        typeof value === 'object' &&
        value !== null &&
        !(LEGACY_TYPE_KEY in value) &&
        !('text' in value) &&
        LEGACY_CHILDREN_KEY in value &&
        Array.isArray(value.children)
    );
};
