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
    ])('says %j holds a letter: %s', (text, expected) => {
        expect(hasStrongDirection(text)).toBe(expected);
    });
});
