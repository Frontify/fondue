/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { convertLegacyRichText } from './convertLegacyRichText';
import { findUncoveredContent } from './findUncoveredContent';
import {
    type CoverageRow,
    type ReadRow,
    type WriteRow,
    readRows,
    toExpectedRead,
    toExpectedWrite,
    toResolveMention,
    toStoredValue,
} from './testCases';
import { toLegacyPlainText } from './toLegacyPlainText';
import { toLegacyRichText } from './toLegacyRichText';
import { type LegacyRichTextDiagnostic, type MentionText } from './types';

const PERSON_KIND = 'person';
const SOURCE_TEXT_KEYS = ['text', 'href', 'color'];
const DIAGNOSTIC_KEYS = ['code', 'path'];

const mentionText: MentionText = (kind, id) => `${kind ?? PERSON_KIND}:${id}`;

const expectCodeAndNumericPathOnly = (diagnostics: LegacyRichTextDiagnostic<string>[]): void => {
    for (const diagnostic of diagnostics) {
        expect(Object.keys(diagnostic)).toEqual(DIAGNOSTIC_KEYS);
        for (const element of diagnostic.path) {
            expect(typeof element).toBe('number');
        }
    }
};

const expectReadSide = (row: ReadRow): void => {
    const result = convertLegacyRichText(toStoredValue(row), { resolveMention: toResolveMention(row) });

    expect(result).toStrictEqual(toExpectedRead(row));
    expectCodeAndNumericPathOnly(result.diagnostics);
    if (row.plainText !== undefined) {
        expect(toLegacyPlainText(toStoredValue(row), { mentionText })).toStrictEqual(row.plainText);
    }
};

const expectWriteSide = ({ written, writeDiagnostics = [], ...row }: WriteRow): void => {
    let storedDocument: unknown = { version: 1, blocks: row.document };
    if ('storedDocument' in row) {
        storedDocument = row.storedDocument;
    }

    // Reflect.apply because a stored document can be any JSON, not only the open document type.
    const result: unknown = Reflect.apply(toLegacyRichText, undefined, [storedDocument, { columns: row.columns }]);

    expect(result).toStrictEqual(toExpectedWrite(written, writeDiagnostics));
    expectCodeAndNumericPathOnly(writeDiagnostics);

    JSON.stringify(storedDocument, (key, value: unknown) => {
        if (SOURCE_TEXT_KEYS.includes(key) && typeof value === 'string' && value !== '') {
            expect(JSON.stringify(writeDiagnostics)).not.toContain(value);
        }

        return value;
    });
};

const expectCoverageSide = ({ document, declared, uncovered }: CoverageRow): void => {
    expect(findUncoveredContent({ version: 1, blocks: document }, declared)).toStrictEqual(uncovered);
};

describe('legacy rich text test case rows', () => {
    for (const row of readRows()) {
        it(`should ${row.description} (${row.id})`, () => {
            if ('legacy' in row) {
                expectReadSide(row);
            }

            if ('written' in row) {
                expectWriteSide(row);
            }

            if ('declared' in row) {
                expectCoverageSide(row);
            }
        });
    }
});
