/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { convertLegacyRichText } from './convertLegacyRichText';
import { type TestCaseRow, readRows, toExpectedRead, toStoredValue } from './testCases';
import { toLegacyPlainText } from './toLegacyPlainText';
import { type MentionLookup, type MentionText, type ResolveMention } from './types';

const PERSON_KIND = 'person';
const UNRESOLVED_MENTION: MentionLookup = { status: 'unresolved' };

const mentionText: MentionText = (kind, id) => `${kind ?? PERSON_KIND}:${id}`;

const toResolveMention = ({ mentions }: TestCaseRow): ResolveMention | undefined => {
    if (mentions === undefined) {
        return undefined;
    }

    return (_kind, id) => mentions[id] ?? UNRESOLVED_MENTION;
};

describe('legacy rich text test case rows', () => {
    for (const row of readRows()) {
        it(`should ${row.description} (${row.id})`, () => {
            const result = convertLegacyRichText(toStoredValue(row), { resolveMention: toResolveMention(row) });

            expect(result).toStrictEqual(toExpectedRead(row));
            if (row.plainText !== undefined) {
                expect(toLegacyPlainText(toStoredValue(row), { mentionText })).toStrictEqual(row.plainText);
            }
        });
    }
});
