/* (c) Copyright Frontify Ltd., all rights reserved. */

/** The largest stored value, in UTF-8 bytes, the reader parses. */
export const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024;
export const MAX_NODES = 50_000;
export const MAX_DEPTH = 64;
export const MAX_TEXT_LENGTH = 1_000_000;
/** How many value nodes one conversion may copy, which bounds the size of its output however the input is split. */
export const MAX_COPIED_VALUES = 1_000_000;
/** A node at the depth limit sits under one object and one `children` array per level, so no valid tree nests deeper. */
const MAX_JSON_NESTING = 2 * MAX_DEPTH + 1;
const STRING_QUOTE = '"';
const STRING_ESCAPE = '\\';
const JSON_OPENERS = new Set<string>(['[', '{']);
const JSON_CLOSERS = new Set<string>([']', '}']);

/** Every UTF-16 unit takes at least one UTF-8 byte, so only a value that fits by length needs encoding. */
export const exceedsDocumentBytes = (value: string): boolean => {
    if (value.length > MAX_DOCUMENT_BYTES) {
        return true;
    }

    return new TextEncoder().encode(value).length > MAX_DOCUMENT_BYTES;
};

/** Counts bracket nesting outside strings in one pass, so an engine whose JSON.parse recurses never parses a value deep enough to overflow. */
export const exceedsJsonNesting = (value: string): boolean => {
    let depth = 0;
    let inString = false;
    let escaped = false;

    for (const character of value) {
        if (inString) {
            if (escaped) {
                escaped = false;
            } else if (character === STRING_ESCAPE) {
                escaped = true;
            } else if (character === STRING_QUOTE) {
                inString = false;
            }

            continue;
        }

        if (character === STRING_QUOTE) {
            inString = true;
        } else if (JSON_OPENERS.has(character)) {
            depth += 1;
            if (depth > MAX_JSON_NESTING) {
                return true;
            }
        } else if (JSON_CLOSERS.has(character)) {
            depth -= 1;
        }
    }

    return false;
};
