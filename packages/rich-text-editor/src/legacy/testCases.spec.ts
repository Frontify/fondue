/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { convertLegacyRichText } from './convertLegacyRichText';
import { readRows, toExpectedRead, toStoredValue } from './testCases';

describe('legacy rich text test case rows', () => {
    for (const row of readRows()) {
        it(`should ${row.description} (${row.id})`, () => {
            expect(convertLegacyRichText(toStoredValue(row))).toStrictEqual(toExpectedRead(row));
        });
    }
});
