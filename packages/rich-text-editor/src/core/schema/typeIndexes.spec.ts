/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { withTypeIndexes } from './typeIndexes';

describe('withTypeIndexes', () => {
    it('counts the items of each type on its own', () => {
        const items = [{ type: 'a' }, { type: 'b' }, { type: 'a' }, { type: 'a' }, { type: 'b' }];

        expect(withTypeIndexes(items).map(({ typeIndex }) => typeIndex)).toEqual([0, 0, 1, 2, 1]);
    });

    it('keeps each item as it was', () => {
        const first = { type: 'a' };
        const second = { type: 'a' };

        expect(withTypeIndexes([first, second]).map(({ item }) => item)).toEqual([first, second]);
        expect(withTypeIndexes([first, second])[1]?.item).toBe(second);
    });

    it('gives an empty list nothing', () => {
        expect(withTypeIndexes([])).toEqual([]);
    });
});
