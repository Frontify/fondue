/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { activeColumnBreakCount } from './activeColumnBreaks';

describe('activeColumnBreakCount', () => {
    it.each([
        { columns: 1, expected: 0 },
        { columns: 2, expected: 1 },
        { columns: 3, expected: 2 },
        { columns: 0, expected: 0 },
    ])('should count $expected active breaks for $columns columns', ({ columns, expected }) => {
        expect(activeColumnBreakCount(columns)).toBe(expected);
    });
});
