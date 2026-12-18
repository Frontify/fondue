/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { convertLegacyRichText } from './convertLegacyRichText';
import { readRows, toStoredValue } from './testCases';
import { type LegacyRichTextTree, type ResolveMention } from './types';

const BYTES_PER_MEBIBYTE = 1024 * 1024;
const MAX_DOCUMENT_MEBIBYTES = 5;
const UNKNOWN_INLINE_COUNT = 20_000;
const SCANNED_STRING_KEYS = new Set(['text', 'url', 'id', 'link']);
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
            if (typeof child === 'string' && SCANNED_STRING_KEYS.has(key) && child.length >= MIN_SCANNED_LENGTH) {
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
    const children: unknown = Reflect.get(new Object(block), 'children');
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

const readNested = (mark: unknown): unknown => Reflect.get(new Object(mark), 'nested');

const MENTION_ID = 'user-1';
const MENTION_NAME = 'Ada Lovelace';
const MENTION_PATH = [0, 0];

const convertMention = (resolveMention: ResolveMention, value?: string) => {
    const mention = { type: 'mention', category: 'user', id: MENTION_ID, children: [{ text: '' }] };
    if (value !== undefined) {
        Object.assign(mention, { value });
    }

    return convertLegacyRichText(JSON.stringify([{ type: 'p', children: [mention] }]), { resolveMention });
};

const throwingLookup: ResolveMention = () => {
    throw new Error('lookup failed');
};

// A host without types can hand back anything, so these results are cast on purpose.
const lookupWithoutUsername = (() => ({ status: 'resolved', name: 'Ada' })) as unknown as ResolveMention;
const lookupWithNumericName = (() => ({ status: 'resolved', username: 'ada', name: 42 })) as unknown as ResolveMention;

const lookupWithThrowingUsername = (() => ({
    status: 'resolved',
    get username() {
        throw new Error('username failed');
    },
    name: 'Ada',
})) as unknown as ResolveMention;
const lookupWithRevokedProxy = (() => {
    const { proxy, revoke } = Proxy.revocable({}, {});
    revoke();

    return proxy;
}) as unknown as ResolveMention;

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
    it('should give every line part of a leaf its own copy of an unknown mark', () => {
        const result = convertTree([{ type: 'p', children: [{ text: 'a\nb\nc', x: { nested: [1] } }] }]);

        expect(result.outcome).toBe('normalized');
        const marks = readTextLeafMarks(result.document?.blocks[0], 'x');

        expect(marks).toEqual([{ nested: [1] }, { nested: [1] }, { nested: [1] }]);
        expect(marks[0]).not.toBe(marks[1]);
        expect(readNested(marks[0])).not.toBe(readNested(marks[1]));
    });

    it('should flatten a tree of many unknown inline elements with extra keys under the copy limit', () => {
        const children = Array.from({ length: UNKNOWN_INLINE_COUNT }, (_, index) => ({
            type: 'emoji',
            first: index,
            second: 'two',
            third: [3],
            children: [{ text: '' }],
        }));
        const result = convertTree([{ type: 'p', children }]);

        expect(result.outcome).toBe('normalized');
        expect(result.diagnostics).toHaveLength(UNKNOWN_INLINE_COUNT);
    });
});

describe('convertLegacyRichText mention lookup', () => {
    it.each([
        ['throws', throwingLookup],
        ['resolves without a username', lookupWithoutUsername],
        ['resolves with a name that is not a string', lookupWithNumericName],
        ['resolves with a username that throws when read', lookupWithThrowingUsername],
        ['resolves with a revoked proxy', lookupWithRevokedProxy],
    ])('should read a mention as unresolved when the lookup %s', (_name, resolveMention) => {
        const result = convertMention(resolveMention, MENTION_NAME);

        expect(result.outcome).toBe('normalized');
        expect(result.diagnostics).toEqual([{ code: 'mention-unresolved', path: MENTION_PATH }]);
        expect(result.document?.blocks).toEqual([
            {
                type: 'paragraph',
                children: [{ type: 'mention', id: MENTION_ID, username: '', name: MENTION_NAME }],
            },
        ]);
    });

    it('should name an unresolved mention by its id when legacy stored no name', () => {
        const result = convertMention(throwingLookup);
        const [paragraph] = result.document?.blocks ?? [];

        expect(Reflect.get(new Object(paragraph), 'children')).toEqual([
            { type: 'mention', id: MENTION_ID, username: '', name: MENTION_ID },
        ]);
    });
});

describe('convertLegacyRichText prototype keys', () => {
    it.each(['__proto__', 'constructor', 'prototype', 'toString'])(
        'should keep the key %s as plain data and leave prototypes untouched',
        (key) => {
            const value = `[{"type":"p","${key}":{"polluted":true},"children":[{"text":"Lorem","${key}":{"polluted":true}}]}]`;
            const result = convertLegacyRichText(value);
            const block = result.document?.blocks[0];

            expect(result.outcome).toBe('normalized');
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

    it('should keep a __proto__ key on a link as plain data', () => {
        const value =
            '[{"type":"p","children":[{"type":"a","url":"/page","__proto__":{"polluted":true},"children":[{"text":"Lorem"}]}]}]';
        const paragraph = convertLegacyRichText(value).document?.blocks[0];
        const children: unknown = Reflect.get(new Object(paragraph), 'children');
        const first: unknown = Reflect.get(new Object(children), 0);
        const link: unknown = Reflect.get(new Object(first), 'link');

        expect(Object.getPrototypeOf(link)).toBe(Object.prototype);
        expect(JSON.stringify(link)).toBe('{"href":"/page","__proto__":{"polluted":true}}');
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
