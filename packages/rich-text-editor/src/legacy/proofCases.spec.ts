/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { convertLegacyRichText } from './convertLegacyRichText';
import { type ProofRow, readProofRows } from './proofCases';
import { toExpectedRead, toExpectedWrite, toResolveMention, toStoredValue } from './testCases';
import { toLegacyRichText } from './toLegacyRichText';
import { type LegacyRichTextDiagnostic } from './types';

const DIAGNOSTIC_KEYS = ['code', 'path'];

const expectCodeAndNumericPathOnly = (diagnostics: LegacyRichTextDiagnostic<string>[]): void => {
    for (const diagnostic of diagnostics) {
        expect(Object.keys(diagnostic)).toEqual(DIAGNOSTIC_KEYS);
        for (const element of diagnostic.path) {
            expect(typeof element).toBe('number');
        }
    }
};

const expectReadSide = (row: ProofRow, legacy: NonNullable<ProofRow['legacy']>): void => {
    const result = convertLegacyRichText(toStoredValue({ legacy }), { resolveMention: toResolveMention(row) });

    expect(result).toStrictEqual(toExpectedRead(row));
    expectCodeAndNumericPathOnly(result.diagnostics);
};

const expectWriteSide = ({ document, writeDiagnostics = [] }: ProofRow, written: unknown[] | null): void => {
    // Reflect.apply because a row's document is any JSON, not only the open document type.
    const result: unknown = Reflect.apply(toLegacyRichText, undefined, [{ version: 1, blocks: document }]);

    expect(result).toStrictEqual(toExpectedWrite(written, writeDiagnostics));
    expectCodeAndNumericPathOnly(writeDiagnostics);
};

describe('legacy rich text proof rows', () => {
    for (const row of readProofRows()) {
        it(`should ${row.description} (${row.id})`, () => {
            if (row.legacy === undefined && row.written === undefined) {
                throw new Error(`The row ${row.id} has no read or write side`);
            }

            if (row.legacy !== undefined) {
                expectReadSide(row, row.legacy);
            }

            if (row.written !== undefined) {
                expectWriteSide(row, row.written);
            }
        });
    }
});
