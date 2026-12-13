/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type LegacyElement, type LegacyText } from './types';
import { LEGACY_CHILDREN_KEY, LEGACY_TYPE_KEY } from './vocabulary';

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
