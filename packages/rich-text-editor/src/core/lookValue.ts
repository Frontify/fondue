/* (c) Copyright Frontify Ltd., all rights reserved. */

import { staysInDeclaration } from './htmlSpec';

const ALLOWED_FUNCTIONS: ReadonlySet<string> = new Set([
    'var',
    'calc',
    'min',
    'max',
    'clamp',
    'rgb',
    'rgba',
    'hsl',
    'hsla',
]);

const HEX_COLOUR_DIGIT_COUNTS: readonly number[] = [3, 4, 6, 8];

const TOKEN_MISSING = -1;
const COMMENT_START = '/*';
const HEX_COLOUR_START = '#';
const DECIMAL_POINT = '.';
const PERCENT = '%';
const FUNCTION_START = '(';
const GROUP_END = ')';
const SEPARATOR = ',';
const IDENTIFIER_DASH = '-';
const MAX_IDENTIFIER_DASHES = 2;

const WHITESPACE = /\s/;
const QUOTE = /["']/;
const SIGN = /[+-]/;
const DIGIT = /\d/;
const LETTER = /[A-Za-z]/;
const HEX_DIGIT = /[\da-f]/i;
const IDENTIFIER_START = /[A-Za-z_]/;
const IDENTIFIER_PART = /[\w-]/;
const CALC_OPERATOR = /[*+/-]/;
const STRING_BREAKOUT_CHARACTER = /[\n\r\f>@!]/;

const scanWhile = (value: string, start: number, pattern: RegExp): number => {
    let end = start;

    while (end < value.length && pattern.test(value.charAt(end))) {
        end += 1;
    }

    return end;
};

const readIdentifier = (value: string, start: number): number => {
    let index = start;
    let dashes = 0;

    while (dashes < MAX_IDENTIFIER_DASHES && value.charAt(index) === IDENTIFIER_DASH) {
        index += 1;
        dashes += 1;
    }

    if (!IDENTIFIER_START.test(value.charAt(index))) {
        return TOKEN_MISSING;
    }

    return scanWhile(value, index + 1, IDENTIFIER_PART);
};

const readNumber = (value: string, start: number): number => {
    let digitsStart = start;
    if (SIGN.test(value.charAt(digitsStart))) {
        digitsStart += 1;
    }

    let end = scanWhile(value, digitsStart, DIGIT);
    if (value.charAt(end) === DECIMAL_POINT) {
        const fractionEnd = scanWhile(value, end + 1, DIGIT);
        if (fractionEnd > end + 1) {
            end = fractionEnd;
        }
    }

    if (end === digitsStart) {
        return TOKEN_MISSING;
    }

    if (value.charAt(end) === PERCENT) {
        return end + 1;
    }

    const unitEnd = scanWhile(value, end, LETTER);
    if (value.charAt(unitEnd) === FUNCTION_START) {
        return TOKEN_MISSING;
    }

    return unitEnd;
};

const readHexColour = (value: string, start: number): number => {
    if (value.charAt(start) !== HEX_COLOUR_START) {
        return TOKEN_MISSING;
    }

    const end = scanWhile(value, start + 1, HEX_DIGIT);
    if (!HEX_COLOUR_DIGIT_COUNTS.includes(end - start - 1)) {
        return TOKEN_MISSING;
    }

    if (IDENTIFIER_PART.test(value.charAt(end))) {
        return TOKEN_MISSING;
    }

    return end;
};

const readString = (value: string, start: number): number => {
    const quote = value.charAt(start);
    if (!QUOTE.test(quote)) {
        return TOKEN_MISSING;
    }

    for (let index = start + 1; index < value.length; index += 1) {
        const character = value.charAt(index);
        if (character === quote) {
            return index + 1;
        }

        if (STRING_BREAKOUT_CHARACTER.test(character)) {
            return TOKEN_MISSING;
        }
    }

    return TOKEN_MISSING;
};

const VALUE_READERS = [readString, readHexColour, readNumber];

/**
 * Returns whether a look accepts the value: identifiers, numbers with units, hex colours, quoted strings,
 * commas and calls to `var`, `calc`, `min`, `max`, `clamp`, `rgb`, `rgba`, `hsl` and `hsla`.
 * If the check returns `false`, omit the field to keep Fondue's default.
 *
 * @example
 * let color: string | undefined;
 * if (isAllowedLookValue(setting)) {
 *     color = setting;
 * }
 */
export const isAllowedLookValue = (value: string): boolean => {
    let index = 0;
    let depth = 0;
    let tokens = 0;
    let groupIsEmpty = false;

    while (index < value.length) {
        const character = value.charAt(index);
        if (WHITESPACE.test(character)) {
            index += 1;
            continue;
        }

        if (character === SEPARATOR) {
            index += 1;
            continue;
        }

        if (character === GROUP_END) {
            if (depth === 0 || groupIsEmpty) {
                return false;
            }

            depth -= 1;
            index += 1;
            continue;
        }

        if (character === FUNCTION_START) {
            if (depth === 0) {
                return false;
            }

            depth += 1;
            groupIsEmpty = true;
            index += 1;
            continue;
        }

        if (value.startsWith(COMMENT_START, index)) {
            return false;
        }

        let end = TOKEN_MISSING;

        for (const read of VALUE_READERS) {
            end = read(value, index);
            if (end !== TOKEN_MISSING) {
                break;
            }
        }

        if (end !== TOKEN_MISSING) {
            tokens += 1;
            groupIsEmpty = false;
            index = end;
            continue;
        }

        const identifierEnd = readIdentifier(value, index);
        if (identifierEnd !== TOKEN_MISSING) {
            tokens += 1;
            if (value.charAt(identifierEnd) !== FUNCTION_START) {
                groupIsEmpty = false;
                index = identifierEnd;
                continue;
            }

            if (!ALLOWED_FUNCTIONS.has(value.slice(index, identifierEnd).toLowerCase())) {
                return false;
            }
            depth += 1;
            groupIsEmpty = true;
            index = identifierEnd + 1;
            continue;
        }

        if (depth > 0 && CALC_OPERATOR.test(character)) {
            groupIsEmpty = false;
            index += 1;
            continue;
        }

        return false;
    }

    // The style writer drops a value its own backstop rejects, so the look must reject it too.
    return depth === 0 && tokens > 0 && staysInDeclaration(value);
};
