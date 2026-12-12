/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { convertLegacyRichText } from './convertLegacyRichText';
import { readRows, toStoredValue } from './testCases';
import { type LegacyRichTextTree } from './types';

const BYTES_PER_MEBIBYTE = 1024 * 1024;
const MAX_DOCUMENT_MEBIBYTES = 5;
const UNKNOWN_INLINE_COUNT = 20_000;
const SCANNED_STRING_KEYS = ['text', 'url', 'id', 'link'];
const MIN_SCANNED_LENGTH = 4;

const convertTree = (tree: LegacyRichTextTree) => {
    return convertLegacyRichText(JSON.stringify(tree));
};

const collectSourceStrings = (value: unknown): string[] => {
    const strings: string[] = [];
    const pending: unknown[] = [value];

    while (pending.length > 0) {
        const current = pending.pop();
        if (typeof current !== 'object' || current === null) {
            continue;
        }

        for (const [key, child] of Object.entries(current)) {
            if (typeof child === 'string' && SCANNED_STRING_KEYS.includes(key) && child.length >= MIN_SCANNED_LENGTH) {
                strings.push(child);
            } else {
                pending.push(child);
            }
        }
    }

    return strings;
};

const readTextLeafMarks = (block: unknown, key: string): unknown[] => {
    const marks: unknown[] = [];
    const children: unknown = Reflect.get(Object(block), 'children');
    if (!Array.isArray(children)) {
        return marks;
    }

    for (const child of children) {
        if (Reflect.get(child, 'text') !== undefined) {
            marks.push(Reflect.get(child, key));
        }
    }

    return marks;
};

const readNested = (mark: unknown): unknown => Reflect.get(Object(mark), 'nested');

const rows = readRows().filter((row) => 'legacy' in row);
const treeRows = rows.filter((row) => Array.isArray(row.legacy));

describe('convertLegacyRichText stored values', () => {
    it('should read undefined as an empty document', () => {
        expect(convertLegacyRichText(undefined)).toEqual({
            outcome: 'exact',
            document: { version: 1, blocks: [] },
            diagnostics: [],
        });
    });

    it('should count bytes and not characters against the byte limit', () => {
        const value = '€'.repeat(Math.ceil((MAX_DOCUMENT_MEBIBYTES * BYTES_PER_MEBIBYTE) / 3) + 1);

        expect(convertLegacyRichText(value).outcome).toBe('unsupported');
    });
});

describe('convertLegacyRichText mapping', () => {
    it('should keep an extra block property as an undeclared key and review it', () => {
        const result = convertTree([{ type: 'p', lineHeight: 2, children: [{ text: 'Lorem' }] }]);

        expect(result.outcome).toBe('requires-review');
        expect(result.diagnostics).toEqual([{ code: 'unknown-property', path: [0] }]);
        expect(JSON.stringify(result.document?.blocks)).toBe(
            '[{"type":"paragraph","lineHeight":2,"children":[{"text":"Lorem"}]}]',
        );
    });

    it('should keep the break column value "Active" other than active or inactive as an undeclared key and review it', () => {
        const result = convertTree([{ type: 'p', breakAfterColumn: 'Active', children: [{ text: 'Lorem' }] }]);

        expect(result.outcome).toBe('requires-review');
        expect(result.diagnostics).toEqual([{ code: 'unknown-property', path: [0] }]);
        expect(JSON.stringify(result.document?.blocks)).toBe(
            '[{"type":"paragraph","breakAfterColumn":"Active","children":[{"text":"Lorem"}]}]',
        );
    });

    it('should give every line part of a leaf its own copy of an unknown mark', () => {
        const result = convertTree([{ type: 'p', children: [{ text: 'a\nb\nc', x: { nested: [1] } }] }]);

        expect(result.outcome).toBe('requires-review');
        const marks = readTextLeafMarks(result.document?.blocks[0], 'x');

        expect(marks).toEqual([{ nested: [1] }, { nested: [1] }, { nested: [1] }]);
        expect(marks[0]).not.toBe(marks[1]);
        expect(readNested(marks[0])).not.toBe(readNested(marks[1]));
    });

    it('should keep a tree of many unknown inline elements with extra keys under the copy limit', () => {
        const children = Array.from({ length: UNKNOWN_INLINE_COUNT }, (_, index) => ({
            type: 'emoji',
            first: index,
            second: 'two',
            third: [3],
            children: [{ text: '' }],
        }));
        const result = convertTree([{ type: 'p', children }]);

        expect(result.outcome).toBe('requires-review');
        expect(result.diagnostics).toHaveLength(UNKNOWN_INLINE_COUNT);
    });
});

describe('convertLegacyRichText alignment', () => {
    it.each(['Left', ''])('should keep the alignment %j outside the known values unchanged and review it', (align) => {
        const result = convertTree([{ type: 'p', align, children: [{ text: 'Lorem' }] }]);

        expect(result.outcome).toBe('requires-review');
        expect(result.diagnostics).toEqual([{ code: 'unknown-property', path: [0] }]);
        expect(JSON.stringify(result.document?.blocks)).toBe(
            JSON.stringify([{ type: 'paragraph', align, children: [{ text: 'Lorem' }] }]),
        );
    });
});

describe('convertLegacyRichText check items', () => {
    it.each([1.5, '2', null])(
        'should read the indent %j as the base level, keep it as an undeclared key and review it',
        (indent) => {
            const result = convertTree([{ type: 'checkbox-item', indent, children: [{ text: 'Item' }] }]);

            expect(result.outcome).toBe('requires-review');
            expect(result.diagnostics).toEqual([{ code: 'unknown-property', path: [0] }]);
            expect(JSON.stringify(result.document?.blocks)).toBe(
                JSON.stringify([
                    {
                        type: 'checkList',
                        children: [
                            {
                                type: 'checkItem',
                                indent,
                                children: [{ type: 'paragraph', children: [{ text: 'Item' }] }],
                            },
                        ],
                    },
                ]),
            );
        },
    );
});

describe('convertLegacyRichText prototype keys', () => {
    it.each(['__proto__', 'constructor', 'prototype', 'toString'])(
        'should keep the key %s as plain data and leave prototypes untouched',
        (key) => {
            const value = `[{"type":"p","${key}":{"polluted":true},"children":[{"text":"Lorem","${key}":{"polluted":true}}]}]`;
            const result = convertLegacyRichText(value);
            const block = result.document?.blocks[0];

            expect(result.outcome).toBe('requires-review');
            expect(result.diagnostics).toEqual([
                { code: 'unknown-property', path: [0] },
                { code: 'unknown-property', path: [0, 0] },
            ]);
            expect(block).toBeDefined();
            expect(Object.getPrototypeOf(block)).toBe(Object.prototype);
            expect(Object.keys(block ?? {})).toContain(key);
            expect(Reflect.get({}, 'polluted')).toBeUndefined();
        },
    );

    it('should keep a __proto__ key inside an unknown element as plain data', () => {
        const value = '[{"type":"emoji","__proto__":{"polluted":true},"children":[{"text":""}]}]';
        const block = convertLegacyRichText(value).document?.blocks[0];

        expect(Object.getPrototypeOf(block)).toBe(Object.prototype);
        expect(Object.keys(block ?? {})).toEqual(['type', '__proto__', 'children']);
        expect(Reflect.get({}, 'polluted')).toBeUndefined();
    });
});

describe('convertLegacyRichText diagnostics', () => {
    it.each(treeRows)('should keep text, urls and ids of the row $id out of its diagnostics', (row) => {
        const diagnostics = JSON.stringify(convertLegacyRichText(toStoredValue(row)).diagnostics);

        for (const source of collectSourceStrings(row.legacy)) {
            expect(diagnostics).not.toContain(source);
        }
    });
});

describe('convertLegacyRichText determinism', () => {
    it.each(rows)('should give identical output for the row $id on every run', (row) => {
        const first = JSON.stringify(convertLegacyRichText(toStoredValue(row)));
        const second = JSON.stringify(convertLegacyRichText(toStoredValue(row)));

        expect(second).toBe(first);
    });
});
