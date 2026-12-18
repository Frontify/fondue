/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { hasColumnLeft } from '#/legacy/columnBreaks';

import { activeColumnBreakCount, canInsertColumnBreak } from './activeColumnBreaks';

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

describe('canInsertColumnBreak', () => {
    it.each([
        { columns: 1, columnBreakCount: 0, expected: false },
        { columns: 2, columnBreakCount: 0, expected: true },
        { columns: 2, columnBreakCount: 1, expected: false },
        { columns: 2, columnBreakCount: 3, expected: false },
        { columns: 3, columnBreakCount: 1, expected: true },
        { columns: 3, columnBreakCount: 2, expected: false },
        { columns: 0, columnBreakCount: 0, expected: false },
    ])(
        'should be $expected with $columnBreakCount column breaks in $columns columns',
        ({ columns, columnBreakCount, expected }) => {
            expect(canInsertColumnBreak(columns, columnBreakCount)).toBe(expected);
        },
    );
});

describe('canInsertColumnBreak against the legacy writer', () => {
    it('agrees with the legacy writer on which breaks start a column', () => {
        for (let columns = 0; columns <= 5; columns++) {
            for (let columnBreakCount = 0; columnBreakCount <= 6; columnBreakCount++) {
                expect(canInsertColumnBreak(columns, columnBreakCount)).toBe(hasColumnLeft(columnBreakCount, columns));
            }
        }
    });
});
