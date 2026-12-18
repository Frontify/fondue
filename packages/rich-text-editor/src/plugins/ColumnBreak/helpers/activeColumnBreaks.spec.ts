/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { hasColumnLeft } from '#/legacy/columnBreaks';

import { canInsertColumnBreak } from './activeColumnBreaks';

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
