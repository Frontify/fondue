/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { directionOf, readingDirectionOf } from './textDirection';

describe('directionOf', () => {
    it.each([
        ['abc', 'auto'],
        ['مرحبا', 'auto'],
        ['שלום 1', 'auto'],
        ['\u200F123', 'auto'],
        ['\u200E', 'auto'],
        ['123', undefined],
        ['', undefined],
        ['– , .', undefined],
    ])('gives %j the direction %s', (text, expected) => {
        expect(directionOf(text)).toBe(expected);
    });
});

describe('readingDirectionOf', () => {
    it.each([
        ['abc', 'ltr'],
        ['مرحبا', 'rtl'],
        ['שלום 1', 'rtl'],
        ['123 abc', 'ltr'],
        ['123 مرحبا', 'rtl'],
        ['abc مرحبا', 'ltr'],
        ['\u200F123', 'rtl'],
        ['\u200E', 'ltr'],
        ['123', null],
        ['', null],
    ])('gives %j the direction %s', (text, expected) => {
        expect(readingDirectionOf(text)).toBe(expected);
    });
});
