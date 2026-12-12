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
