/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { hasStrongDirection } from './textDirection';

describe('hasStrongDirection', () => {
    it.each([
        ['abc', true],
        ['مرحبا', true],
        ['שלום 1', true],
        ['123', false],
        ['', false],
        ['– , .', false],
        ['\u200F123', true],
        ['\u200E', true],
    ])('says %j holds a strong character: %s', (text, expected) => {
        expect(hasStrongDirection(text)).toBe(expected);
    });
});
