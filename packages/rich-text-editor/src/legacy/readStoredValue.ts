/* (c) Copyright Frontify Ltd., all rights reserved. */

import { exceedsDocumentBytes, exceedsJsonNesting } from './limits';

const EMPTY_STORED_VALUES = new Set<string>(['', 'null', '<br />']);

type StoredValue =
    | { kind: 'empty' }
    | { kind: 'oversized' }
    | { kind: 'legacyTree'; tree: unknown[] }
    | { kind: 'html' }
    | { kind: 'invalid' };

type ParsedStoredValue = Exclude<StoredValue, { kind: 'oversized' }>;

/** Parses the stored string at any size. */
const parseStoredValue = (value: string | null | undefined): ParsedStoredValue => {
    if (value === null || value === undefined || EMPTY_STORED_VALUES.has(value)) {
        return { kind: 'empty' };
    }

    let parsed: unknown;
    try {
        parsed = JSON.parse(value);
    } catch (error) {
        if (error instanceof SyntaxError) {
            return { kind: 'html' };
        }

        throw error;
    }

    if (parsed === null) {
        return { kind: 'empty' };
    }

    if (Array.isArray(parsed)) {
        return { kind: 'legacyTree', tree: parsed };
    }

    return { kind: 'invalid' };
};

/** Parses the stored string once, so the rest of the converter only switches on the kind. */
export const readStoredValue = (value: string | null | undefined): StoredValue => {
    if (typeof value === 'string' && (exceedsDocumentBytes(value) || exceedsJsonNesting(value))) {
        return { kind: 'oversized' };
    }

    return parseStoredValue(value);
};
