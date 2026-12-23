/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { findUncoveredContent } from '../codecs/findUncoveredContent';
import { columnBreakPlugin, defaultPlugins, mentionPlugin } from '../plugins';
import { withLegacyRichTextLimits } from '../withLegacyRichTextLimits';

import { convertLegacyRichText } from './convertLegacyRichText';
import { isDeepEqual } from './copyValue';
import { isLegacyText } from './legacyNode';
import {
    type ReadRow,
    type TestCaseRow,
    type WriteRow,
    readRows,
    toExpectedRead,
    toExpectedWrite,
    toResolveMention,
    toStoredValue,
} from './testCases';
import { toLegacyPlainText } from './toLegacyPlainText';
import { toLegacyRichText } from './toLegacyRichText';
import {
    type ConvertLegacyRichTextOptions,
    type LegacyRichTextDiagnostic,
    type LegacyRichTextTree,
    type MentionText,
    type ToLegacyRichTextOptions,
    type ToLegacyRichTextResult,
} from './types';

const PERSON_KIND = 'person';
const SOURCE_TEXT_KEYS = new Set(['text', 'href', 'color']);
const DIAGNOSTIC_KEYS = ['code', 'path'];
const EDIT_MARKER = '∆';
const LEADING_LINE_BREAKS = /^\n*/;
const EDITABLE_ROW_IDS = [
    'a-read-core/unknown-elements/check-item-in-list-item',
    'b-read-inline/inline-elements/list-in-check-item',
];

const EDITOR_PLUGINS = withLegacyRichTextLimits([...defaultPlugins, columnBreakPlugin(), mentionPlugin({ items: [] })]);

const mentionText: MentionText = (kind, id) => `${kind ?? PERSON_KIND}:${id}`;

const expectCodeAndNumericPathOnly = (diagnostics: LegacyRichTextDiagnostic<string>[]): void => {
    for (const diagnostic of diagnostics) {
        expect(Object.keys(diagnostic)).toEqual(DIAGNOSTIC_KEYS);
        for (const element of diagnostic.path) {
            expect(typeof element).toBe('number');
        }
    }
};

/** The row's options for reading, with the column count the row writes with, so both sides see the same breaks. */
const toReadOptions = (row: ReadRow): ConvertLegacyRichTextOptions => {
    return { resolveMention: toResolveMention(row), columns: row.columns };
};

const expectReadSide = (row: ReadRow): void => {
    const result = convertLegacyRichText(toStoredValue(row), toReadOptions(row));

    expect(result).toStrictEqual(toExpectedRead(row));
    expectCodeAndNumericPathOnly(result.diagnostics);
    if (row.plainText !== undefined) {
        expect(toLegacyPlainText(toStoredValue(row), { mentionText })).toStrictEqual(row.plainText);
    }
};

const expectWriteSide = (row: WriteRow): void => {
    const { writeDiagnostics = [] } = row;
    let storedDocument: unknown = { version: 1, blocks: row.document };
    if ('storedDocument' in row) {
        storedDocument = row.storedDocument;
    }

    // Reflect.apply because a stored document can be any JSON, not only the open document type.
    const result: unknown = Reflect.apply(toLegacyRichText, undefined, [storedDocument, { columns: row.columns }]);

    expect(result).toStrictEqual(toExpectedWrite(row));
    expectCodeAndNumericPathOnly(writeDiagnostics);
    // A row that writes back what it read must give the same bytes, key order included.
    if ('legacy' in row && isDeepEqual(row.written, row.legacy)) {
        expect(JSON.stringify(Reflect.get(new Object(result), 'value'))).toBe(JSON.stringify(row.legacy));
    }

    JSON.stringify(storedDocument, (key, value: unknown) => {
        if (SOURCE_TEXT_KEYS.has(key) && typeof value === 'string' && value !== '') {
            expect(JSON.stringify(writeDiagnostics)).not.toContain(value);
        }

        return value;
    });
};

type TextHolder = { text: string };

/** Whether a document the reader gave is one a person can edit and save: it read as exact or normalized. */
const isEditableRead = (row: TestCaseRow): row is ReadRow => {
    return 'legacy' in row && (row.outcome === undefined || row.outcome === 'normalized');
};

const toWriteOptions = (row: ReadRow): ToLegacyRichTextOptions => {
    return { columns: row.columns };
};

/** The first text node with text, depth-first, in a document's blocks or a legacy tree. */
const findFirstText = (nodes: readonly unknown[]): TextHolder | undefined => {
    for (const node of nodes) {
        if (isLegacyText(node) && node.text !== '') {
            return node;
        }

        if (typeof node === 'object' && node !== null && 'children' in node && Array.isArray(node.children)) {
            const found = findFirstText(node.children);
            if (found !== undefined) {
                return found;
            }
        }
    }

    return undefined;
};

/** A copy of the nodes with the marker before the first text; the copy is the same when there is no text. */
const withMarkedFirstText = <Nodes extends readonly unknown[]>(nodes: Nodes): Nodes => {
    const copy = structuredClone(nodes);
    const first = findFirstText(copy);
    if (first !== undefined) {
        // A line feed is a break node in the document, so an edit of its text lands after the feeds.
        const leadingFeeds = LEADING_LINE_BREAKS.exec(first.text)?.[0] ?? '';
        first.text = `${leadingFeeds}${EDIT_MARKER}${first.text.slice(leadingFeeds.length)}`;
    }

    return copy;
};

const readExactWrite = (result: ToLegacyRichTextResult): LegacyRichTextTree => {
    if (result.outcome !== 'exact') {
        return expect.fail(`the write is ${result.outcome}: ${JSON.stringify(result.diagnostics)}`);
    }

    return result.value;
};

const expectSavesAfterEdit = (row: ReadRow): void => {
    const read = convertLegacyRichText(toStoredValue(row), toReadOptions(row));
    if (read.outcome !== 'exact' && read.outcome !== 'normalized') {
        return expect.fail(`the read is ${read.outcome}`);
    }

    const options = toWriteOptions(row);
    const saved = readExactWrite(toLegacyRichText(read.document, options));
    const editedBlocks = withMarkedFirstText(read.document.blocks);
    const savedAfterEdit = readExactWrite(toLegacyRichText({ ...read.document, blocks: editedBlocks }, options));

    expect(savedAfterEdit).toStrictEqual(withMarkedFirstText(saved));
};

const readsEditable = (row: ReadRow): boolean => {
    const { outcome } = convertLegacyRichText(toStoredValue(row), toReadOptions(row));

    return outcome === 'exact' || outcome === 'normalized';
};

const expectOpensEditable = (row: ReadRow): void => {
    const read = convertLegacyRichText(toStoredValue(row), toReadOptions(row));
    if (read.outcome !== 'exact' && read.outcome !== 'normalized') {
        return expect.fail(`the read is ${read.outcome}`);
    }

    expect(findUncoveredContent(read.document, { plugins: EDITOR_PLUGINS })).toStrictEqual([]);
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
        });

        if ('legacy' in row && readsEditable(row)) {
            it(`should open ${row.description} in an editor without uncovered content (${row.id})`, () => {
                expectOpensEditable(row);
            });
        }
    }

    const editableRows = readRows().filter(isEditableRead);

    it('should cover the rows with a check item in a list item and a list in a check item when saving after an edit', () => {
        const ids = editableRows.map(({ id }) => id);

        expect(ids).toEqual(expect.arrayContaining(EDITABLE_ROW_IDS));
    });

    for (const row of editableRows) {
        it(`should save ${row.description} exactly before and after an edit (${row.id})`, () => {
            expectSavesAfterEdit(row);
        });

        it(`should open ${row.description} in an editor without uncovered content (${row.id})`, () => {
            expectOpensEditable(row);
        });
    }
});
