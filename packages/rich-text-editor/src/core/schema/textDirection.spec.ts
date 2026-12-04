/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { directionOf } from './textDirection';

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
