/* (c) Copyright Frontify Ltd., all rights reserved. */

import { exceedsDocumentBytes, exceedsJsonNesting } from './limits';

const EMPTY_STORED_VALUES = new Set<string>(['', 'null', '<br />']);

type ParsedStoredValue =
    | { kind: 'empty' }
    | { kind: 'nested-too-deep' }
    | { kind: 'legacyTree'; tree: unknown[] }
    | { kind: 'html' }
    | { kind: 'invalid' };

type StoredValue = Exclude<ParsedStoredValue, { kind: 'nested-too-deep' }> | { kind: 'oversized' };

/** Parses the stored string at any size, but never one nested deeper than a legacy tree can be. */
export const parseStoredValue = (value: string | null | undefined): ParsedStoredValue => {
    if (value === null || value === undefined || EMPTY_STORED_VALUES.has(value)) {
        return { kind: 'empty' };
    }

    if (exceedsJsonNesting(value)) {
        return { kind: 'nested-too-deep' };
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
    if (typeof value === 'string' && exceedsDocumentBytes(value)) {
        return { kind: 'oversized' };
    }

    const parsed = parseStoredValue(value);
    if (parsed.kind === 'nested-too-deep') {
        return { kind: 'oversized' };
    }

    return parsed;
};
