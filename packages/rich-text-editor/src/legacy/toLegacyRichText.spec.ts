/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { convertLegacyRichText } from './convertLegacyRichText';
import { MAX_COPIED_VALUES, MAX_DEPTH, MAX_DOCUMENT_BYTES, MAX_NODES, MAX_TEXT_LENGTH } from './limits';
import { toLegacyRichText } from './toLegacyRichText';
import {
    type LegacyRichTextParityDiagnostic,
    type LegacyRichTextTree,
    type ToLegacyRichTextOptions,
    type ToLegacyRichTextResult,
} from './types';

type StoredBlock = { type: string; [property: string]: unknown };
type WrittenResult = Exclude<ToLegacyRichTextResult, { outcome: 'not-reversible' }>;
type DroppedBreakCase = {
    name: string;
    blocks: StoredBlock[];
    value: LegacyRichTextTree;
    diagnostics: LegacyRichTextParityDiagnostic[];
    rereadBlocks: StoredBlock[];
};

const VALID_DOCUMENT_REFUSED = 'A document with version 1 and a list of blocks was not reversible.';
const LIST_ITEM_CONTENT_DEPTH = 3;
// A list and its item add two path levels each, and the text of the deepest item needs room below it.
const DEEPEST_KEPT_LIST_LEVELS = Math.floor((MAX_DEPTH - LIST_ITEM_CONTENT_DEPTH) / 2);
// Below a paragraph the writer adds the paragraph and a leaf; below a list item, a list item paragraph too.
const DEEPEST_INLINE_CHAIN = MAX_DEPTH - 2;
const DEEPEST_BLOCK_CHAIN_IN_LIST_ITEM = MAX_DEPTH - 3;
// Each paragraph is two nodes, a paragraph and its text, so one more than half the limit is over it.
const PARAGRAPHS_OVER_NODE_LIMIT = MAX_NODES / 2 + 1;
const FAR_OVER_DEPTH = MAX_DEPTH * 2;
const LIMIT_EXCEEDED = { outcome: 'not-reversible', diagnostics: [{ code: 'limit-exceeded', path: [] }] };
// Enough paragraphs that the text of each stays under the reader's text limit at the document byte limit.
const PARAGRAPHS_PER_SIZED_DOCUMENT = 6;
const ASCII_PADDING = 'a';
const UTF8 = new TextEncoder();

/** Writes the blocks as a valid document, which always gives a tree. */
const toLegacy = (blocks: StoredBlock[], options?: ToLegacyRichTextOptions): WrittenResult => {
    const result = toLegacyRichText({ version: 1, blocks }, options);
    if (result.outcome === 'not-reversible') {
        throw new Error(VALID_DOCUMENT_REFUSED);
    }

    return result;
};

const paragraph = (...children: unknown[]): StoredBlock => ({ type: 'paragraph', children });

const checkItem = (text: string, ...nested: StoredBlock[]): StoredBlock => ({
    type: 'checkItem',
    children: [paragraph({ text }), ...nested],
});

const checkList = (...items: StoredBlock[]): StoredBlock => ({ type: 'checkList', children: items });

const nestedBulletList = (levels: number): StoredBlock => {
    let list: StoredBlock = {
        type: 'bulletList',
        children: [{ type: 'listItem', children: [paragraph({ text: 'deepest' })] }],
    };
    for (let level = 1; level < levels; level++) {
        list = { type: 'bulletList', children: [{ type: 'listItem', children: [paragraph({ text: 'a' }), list] }] };
    }

    return list;
};

const nestedCheckList = (levels: number): StoredBlock => {
    let list = checkList(checkItem('deepest'));
    for (let level = 1; level < levels; level++) {
        list = checkList(checkItem('a', list));
    }

    return list;
};

const unknownChain = (length: number): StoredBlock => {
    let node: StoredBlock = { type: 'x', children: [{ text: 'a' }] };
    for (let level = 1; level < length; level++) {
        node = { type: 'x', children: [node] };
    }

    return node;
};

const byteLength = (value: string): number => UTF8.encode(value).length;

/** Paragraphs of `unit`, padded with ASCII, whose written tree serializes to exactly `bytes` UTF-8 bytes. */
const paragraphsOfBytes = (bytes: number, unit: string): StoredBlock[] => {
    const emptyParagraphs = Array.from({ length: PARAGRAPHS_PER_SIZED_DOCUMENT }, () => paragraph({ text: '' }));
    const textBytes = bytes - byteLength(JSON.stringify(toLegacy(emptyParagraphs).value));
    const units = Math.floor(textBytes / byteLength(unit));
    const unitsPerParagraph = Math.ceil(units / PARAGRAPHS_PER_SIZED_DOCUMENT);
    const texts = Array.from({ length: PARAGRAPHS_PER_SIZED_DOCUMENT }, (_, index) => {
        return unit.repeat(Math.max(0, Math.min(unitsPerParagraph, units - index * unitsPerParagraph)));
    });
    texts[0] = ASCII_PADDING.repeat(textBytes - units * byteLength(unit)) + texts[0];

    return texts.map((text) => paragraph({ text }));
};

const expectReadable = (result: WrittenResult): void => {
    expect(convertLegacyRichText(JSON.stringify(result.value)).outcome).not.toBe('unsupported');
};

describe('toLegacyRichText key order', () => {
    it('should write marks in a fixed order and undeclared block keys after declared keys and before children', () => {
        const result = toLegacy([
            {
                type: 'paragraph',
                lineHeight: 2,
                align: 'center',
                children: [
                    { text: 'Lorem', superscript: true, code: true, bold: true, fontColor: { color: '#ff0000' } },
                ],
            },
        ]);

        expect(JSON.stringify(result.value)).toBe(
            '[{"type":"p","align":"center","lineHeight":2,"children":[{"text":"Lorem","bold":true,"code":true,"superscript":true,"color":"rgba(255, 0, 0, 1.00)"}]}]',
        );
    });

    it('should write a mention value ahead of category and id, and unknown nodes in their stored key order', () => {
        const unknownBlock = { type: 'emoji', name: 'smile', children: [{ text: '' }] };
        const unknownInline = { type: 'link', url: '/page', children: [{ text: 'Page' }] };
        const mention = { type: 'mention', id: 'user-1', username: '@ada', name: 'Ada Lovelace' };
        const result = toLegacy([unknownBlock, paragraph(unknownInline, mention)]);
        const legacyMention = {
            type: 'mention',
            value: 'Ada Lovelace',
            category: 'user',
            id: 'user-1',
            children: [{ text: '' }],
        };

        expect(JSON.stringify(result.value)).toBe(
            JSON.stringify([
                unknownBlock,
                { type: 'p', children: [{ text: '' }, unknownInline, { text: '' }, legacyMention, { text: '' }] },
            ]),
        );
    });

    it('should keep a __proto__ key of a block as plain data in its stored position', () => {
        const block: StoredBlock = { type: 'paragraph' };
        Object.defineProperty(block, '__proto__', { value: { polluted: true }, enumerable: true });
        block.children = [{ text: 'a' }];
        const result = toLegacy([block]);

        expect(result.outcome).toBe('exact');
        expect(Object.keys(result.value[0] ?? {})).toEqual(['type', '__proto__', 'children']);
        expect(Reflect.get({}, 'polluted')).toBeUndefined();
    });
});

const LINK_ADDRESS = '/page';

/** The legacy anchor or button the writer gives a paragraph of one linked word; a missing target writes no key. */
const legacyLink = (type: 'a' | 'button', target: string | undefined, buttonStyle?: string): object => {
    const element: Record<string, unknown> = { type, url: LINK_ADDRESS };
    if (target !== undefined) {
        element.target = target;
    }

    if (buttonStyle !== undefined) {
        element.buttonStyle = buttonStyle;
    }

    element.children = [{ text: 'Lorem' }];

    return element;
};

const expectLinkWritten = (link: Record<string, unknown>, written: object): void => {
    const result = toLegacy([paragraph({ text: 'Lorem', link })]);

    expect(JSON.stringify(result.value)).toBe(
        JSON.stringify([{ type: 'p', children: [{ text: '' }, written, { text: '' }] }]),
    );
};

describe('toLegacyRichText link target', () => {
    it('should write a new tab target when the author switched a stored same tab target to a new tab', () => {
        expectLinkWritten({ href: LINK_ADDRESS, target: '_top', openInNewTab: true }, legacyLink('a', '_blank'));
    });

    it('should write no anchor target when a stored new tab target was switched to the same tab', () => {
        expectLinkWritten({ href: LINK_ADDRESS, target: '_new' }, legacyLink('a', undefined));
    });

    it('should write the stored new tab target of an anchor that still opens in a new tab', () => {
        expectLinkWritten({ href: LINK_ADDRESS, target: '_new', openInNewTab: true }, legacyLink('a', '_new'));
    });

    it('should write the stored target of a button that still opens in the same tab', () => {
        expectLinkWritten(
            { href: LINK_ADDRESS, appearance: 'primary', target: '_top' },
            legacyLink('button', '_top', 'primary'),
        );
    });

    it('should write the same tab target of a button when a stored new tab target was switched to the same tab', () => {
        expectLinkWritten(
            { href: LINK_ADDRESS, appearance: 'primary', target: '_new' },
            legacyLink('button', '_self', 'primary'),
        );
    });

    it('should write no target for a stored target that is not a browsing context name', () => {
        expectLinkWritten({ href: LINK_ADDRESS, target: 'a" onclick="x' }, legacyLink('a', undefined));
    });
});

const UNREADABLE_INDENTS: unknown[] = [1.5, -1, null, '2'];
const KEPT_BREAK_VALUES: unknown[] = ['active', 'later'];

/** A check item with the undeclared keys the reader kept on it. */
const checkItemWith = (keys: Record<string, unknown>): StoredBlock => ({
    type: 'checkItem',
    ...keys,
    children: [paragraph({ text: 'Lorem' })],
});

describe('toLegacyRichText check item indent', () => {
    it.each(UNREADABLE_INDENTS)(
        'should write the kept indent %j back while the item sits at the base level',
        (indent) => {
            const result = toLegacy([checkList(checkItemWith({ indent }))]);

            expect(result).toStrictEqual({
                outcome: 'exact',
                value: [{ type: 'checkbox-item', indent, children: [{ text: 'Lorem' }] }],
                diagnostics: [],
            });
        },
    );

    it('should write the level and drop the kept indent once the author nests the item', () => {
        const result = toLegacy([checkList(checkItem('ipsum', checkList(checkItemWith({ indent: 1.5 }))))]);

        expect(result.outcome).toBe('lossy');
        expect(result.value).toStrictEqual([
            { type: 'checkbox-item', children: [{ text: 'ipsum' }] },
            { type: 'checkbox-item', indent: 1, children: [{ text: 'Lorem' }] },
        ]);
        expect(result.diagnostics).toStrictEqual([{ code: 'lost-property', path: [0, 0, 1, 0] }]);
    });
});

describe('toLegacyRichText kept column break', () => {
    it.each(KEPT_BREAK_VALUES)(
        'should write the kept break %j back while no column break follows the block',
        (breakAfterColumn) => {
            const result = toLegacy([{ ...paragraph({ text: 'Lorem' }), breakAfterColumn }]);

            expect(result).toStrictEqual({
                outcome: 'exact',
                value: [{ type: 'p', breakAfterColumn, children: [{ text: 'Lorem' }] }],
                diagnostics: [],
            });
        },
    );

    it.each(KEPT_BREAK_VALUES)(
        'should write its own break and drop the kept break %j once a column break follows',
        (breakAfterColumn) => {
            const blocks = [{ ...paragraph({ text: 'Lorem' }), breakAfterColumn }, { type: 'columnBreak' }];
            const result = toLegacyRichText({ version: 1, blocks }, { columns: 2 });

            expect(result).toStrictEqual({
                outcome: 'lossy',
                value: [{ type: 'p', breakAfterColumn: 'active', children: [{ text: 'Lorem' }] }],
                diagnostics: [{ code: 'lost-property', path: [0] }],
            });
        },
    );
});

const DROPPED_BREAK_OPTIONS: ToLegacyRichTextOptions = { columns: 3 };
const COLUMN_BREAK: StoredBlock = { type: 'columnBreak' };
const LOREM = paragraph({ text: 'Lorem' });
const IPSUM = paragraph({ text: 'ipsum' });
const DOLOR = paragraph({ text: 'dolor' });
const WRITTEN_IPSUM = { type: 'p', children: [{ text: 'ipsum' }] };
const WRITTEN_DOLOR = { type: 'p', children: [{ text: 'dolor' }] };
const WRITTEN_LOREM_WITH_BREAK = { type: 'p', breakAfterColumn: 'active', children: [{ text: 'Lorem' }] };
const WRITTEN_IPSUM_WITH_BREAK = { type: 'p', breakAfterColumn: 'active', children: [{ text: 'ipsum' }] };

const droppedBreaksAt = (...indexes: number[]): LegacyRichTextParityDiagnostic[] => {
    return indexes.map((index) => ({ code: 'dropped-column-break', path: [index] }));
};

const DROPPED_BREAK_CASES: DroppedBreakCase[] = [
    {
        name: 'a leading break',
        blocks: [COLUMN_BREAK, IPSUM],
        value: [WRITTEN_IPSUM],
        diagnostics: droppedBreaksAt(0),
        rereadBlocks: [IPSUM],
    },
    {
        name: 'two breaks in a row between blocks',
        blocks: [LOREM, COLUMN_BREAK, COLUMN_BREAK, DOLOR],
        value: [WRITTEN_LOREM_WITH_BREAK, WRITTEN_DOLOR],
        diagnostics: droppedBreaksAt(2),
        rereadBlocks: [LOREM, COLUMN_BREAK, DOLOR],
    },
    {
        name: 'several breaks in a row between blocks',
        blocks: [LOREM, COLUMN_BREAK, COLUMN_BREAK, COLUMN_BREAK, DOLOR],
        value: [WRITTEN_LOREM_WITH_BREAK, WRITTEN_DOLOR],
        diagnostics: droppedBreaksAt(2, 3),
        rereadBlocks: [LOREM, COLUMN_BREAK, DOLOR],
    },
    {
        name: 'several breaks at the start',
        blocks: [COLUMN_BREAK, COLUMN_BREAK, IPSUM],
        value: [WRITTEN_IPSUM],
        diagnostics: droppedBreaksAt(0, 1),
        rereadBlocks: [IPSUM],
    },
    {
        name: 'two breaks at the end',
        blocks: [LOREM, COLUMN_BREAK, COLUMN_BREAK],
        value: [WRITTEN_LOREM_WITH_BREAK],
        diagnostics: droppedBreaksAt(2),
        rereadBlocks: [LOREM, COLUMN_BREAK],
    },
    {
        name: 'dropped breaks that do not count toward the maximum',
        blocks: [COLUMN_BREAK, LOREM, COLUMN_BREAK, COLUMN_BREAK, IPSUM, COLUMN_BREAK, DOLOR],
        value: [WRITTEN_LOREM_WITH_BREAK, WRITTEN_IPSUM_WITH_BREAK, WRITTEN_DOLOR],
        diagnostics: droppedBreaksAt(0, 3),
        rereadBlocks: [LOREM, COLUMN_BREAK, IPSUM, COLUMN_BREAK, DOLOR],
    },
    {
        name: 'only a break',
        blocks: [COLUMN_BREAK],
        value: [],
        diagnostics: droppedBreaksAt(0),
        rereadBlocks: [],
    },
];

describe('toLegacyRichText dropped column break', () => {
    it.each(DROPPED_BREAK_CASES)('should leave out $name and stay exact', ({ blocks, value, diagnostics }) => {
        const result = toLegacy(blocks, DROPPED_BREAK_OPTIONS);

        expect(result).toStrictEqual({ outcome: 'exact', value, diagnostics });
    });

    it.each(DROPPED_BREAK_CASES)(
        'should write a value for $name that reads and saves back cleanly',
        ({ blocks, value, rereadBlocks }) => {
            const written = toLegacy(blocks, DROPPED_BREAK_OPTIONS);
            const reread = convertLegacyRichText(JSON.stringify(written.value), DROPPED_BREAK_OPTIONS);

            expect(reread).toStrictEqual({
                outcome: 'exact',
                document: { version: 1, blocks: rereadBlocks },
                diagnostics: [],
            });
            expect(toLegacy(rereadBlocks, DROPPED_BREAK_OPTIONS)).toStrictEqual({
                outcome: 'exact',
                value,
                diagnostics: [],
            });
        },
    );
});

describe('toLegacyRichText depth the reader accepts', () => {
    it.each([
        { name: 'the deepest the writer keeps', levels: DEEPEST_KEPT_LIST_LEVELS, outcome: 'exact', codes: [] },
        { name: 'one level deeper', levels: DEEPEST_KEPT_LIST_LEVELS + 1, outcome: 'lossy', codes: ['lost-block'] },
    ])('should write a bullet list nested $name so that the reader accepts it', ({ levels, outcome, codes }) => {
        const result = toLegacy([nestedBulletList(levels)]);

        expect(result.outcome).toBe(outcome);
        expect(result.diagnostics.map((diagnostic) => diagnostic.code)).toEqual(codes);
        expectReadable(result);
    });

    it.each([
        { name: 'at the deepest level the reader accepts', levels: MAX_DEPTH, outcome: 'exact', codes: [] },
        { name: 'one level deeper', levels: MAX_DEPTH + 1, outcome: 'lossy', codes: ['lost-block'] },
    ])('should write a check list nested $name so that the reader accepts it', ({ levels, outcome, codes }) => {
        const result = toLegacy([nestedCheckList(levels)]);

        expect(result.outcome).toBe(outcome);
        expect(result.diagnostics.map((diagnostic) => diagnostic.code)).toEqual(codes);
        expectReadable(result);
    });

    it.each([
        { name: 'fits exactly', length: DEEPEST_INLINE_CHAIN, outcome: 'exact', codes: [] },
        { name: 'is one level too deep', length: DEEPEST_INLINE_CHAIN + 1, outcome: 'lossy', codes: ['lost-inline'] },
    ])('should write an unknown inline chain that $name below a paragraph', ({ length, outcome, codes }) => {
        const result = toLegacy([paragraph(unknownChain(length))]);

        expect(result.outcome).toBe(outcome);
        expect(result.diagnostics.map((diagnostic) => diagnostic.code)).toEqual(codes);
        expectReadable(result);
    });

    it.each([
        { name: 'fits exactly', length: DEEPEST_INLINE_CHAIN - 1, outcome: 'exact' },
        { name: 'is one level too deep', length: DEEPEST_INLINE_CHAIN, outcome: 'lossy' },
    ])(
        'should count the children of a text leaf toward the depth of a chain that $name, as the reader does',
        ({ length, outcome }) => {
            let chain: StoredBlock = { type: 'x', children: [{ text: 'a', type: 'y', children: [{ text: 'b' }] }] };
            for (let level = 1; level < length; level++) {
                chain = { type: 'x', children: [chain] };
            }

            const result = toLegacy([paragraph(chain)]);

            expect(result.outcome).toBe(outcome);
            expectReadable(result);
        },
    );

    it('should write an unknown inline chain that fits at the legacy depth of a check item nested deeper than a list allows', () => {
        const deepest = checkList({ type: 'checkItem', children: [paragraph(unknownChain(DEEPEST_INLINE_CHAIN))] });
        const result = toLegacy([checkList(checkItem('a', checkList(checkItem('b', deepest))))]);

        expect(result.outcome).toBe('exact');
        expectReadable(result);
    });

    it.each([
        { name: 'fits exactly', length: DEEPEST_BLOCK_CHAIN_IN_LIST_ITEM, outcome: 'exact', codes: [] },
        {
            name: 'is one level too deep',
            length: DEEPEST_BLOCK_CHAIN_IN_LIST_ITEM + 1,
            outcome: 'lossy',
            codes: ['lost-block'],
        },
    ])('should write an unknown block chain that $name inside a list item', ({ length, outcome, codes }) => {
        const item: StoredBlock = { type: 'listItem', children: [unknownChain(length)] };
        const result = toLegacy([{ type: 'bulletList', children: [item] }]);

        expect(result.outcome).toBe(outcome);
        expect(result.diagnostics.map((diagnostic) => diagnostic.code)).toEqual(codes);
        expectReadable(result);
    });

    it.each([
        { name: 'bullet lists', block: () => nestedBulletList(FAR_OVER_DEPTH) },
        { name: 'check lists', block: () => nestedCheckList(FAR_OVER_DEPTH) },
        { name: 'unknown inlines', block: () => paragraph(unknownChain(FAR_OVER_DEPTH)) },
        { name: 'unknown blocks', block: () => unknownChain(FAR_OVER_DEPTH) },
    ])('should never reach the depth limit of the reader, however deep the $name nest', ({ block }) => {
        const result = toLegacy([block()]);

        expect(result.outcome).toBe('lossy');
        expectReadable(result);
    });
});

describe('toLegacyRichText limits of the reader', () => {
    it.each([
        {
            name: 'more nodes',
            blocks: () => Array.from({ length: PARAGRAPHS_OVER_NODE_LIMIT }, () => paragraph({ text: 'a' })),
        },
        {
            name: 'a longer text',
            blocks: () => [paragraph({ text: 'a'.repeat(MAX_TEXT_LENGTH) }, { type: 'break' }, { text: 'b' })],
        },
        {
            name: 'more values to copy',
            blocks: () => [
                {
                    type: 'paragraph',
                    copied: Array.from({ length: MAX_COPIED_VALUES }, () => 0),
                    children: [{ text: 'a' }],
                },
            ],
        },
    ])(
        'should give not-reversible with limit-exceeded for a document whose tree holds $name than the reader accepts',
        ({ blocks }) => {
            expect(toLegacyRichText({ version: 1, blocks: blocks() })).toStrictEqual(LIMIT_EXCEEDED);
        },
    );
});

describe('toLegacyRichText document size the reader accepts', () => {
    it.each([
        { name: 'ASCII text', unit: 'a' },
        { name: 'multibyte text', unit: '€' },
    ])('should write a document of $name whose tree serializes to the byte limit', ({ unit }) => {
        const result = toLegacy(paragraphsOfBytes(MAX_DOCUMENT_BYTES, unit));

        expect(byteLength(JSON.stringify(result.value))).toBe(MAX_DOCUMENT_BYTES);
        expect(result.outcome).toBe('exact');
        expectReadable(result);
    });

    it.each([
        { name: 'ASCII text', unit: 'a' },
        { name: 'multibyte text', unit: '€' },
    ])(
        'should give not-reversible with limit-exceeded for a document of $name whose tree serializes one byte over the limit',
        ({ unit }) => {
            const blocks = paragraphsOfBytes(MAX_DOCUMENT_BYTES + 1, unit);

            expect(toLegacyRichText({ version: 1, blocks })).toStrictEqual(LIMIT_EXCEEDED);
        },
    );
});
