/* (c) Copyright Frontify Ltd., all rights reserved. */

import { EditorState } from 'prosemirror-state';
import { afterEach, beforeEach, describe, expect, it, type MockInstance, vi } from 'vitest';

import {
    ANY_LIST,
    buildPluginRegistry,
    defineBlock,
    defineContent,
    defineInline,
    defineMark,
    definePlugin,
    emptyDocument,
    type HtmlSpec,
    PARAGRAPH,
    type RteDocumentOf,
    type RtePlugin,
} from '#/core';

import { preformattedPlugin } from '../testing/testEditor';

import { EXTRA_ATTR, rootExtrasOf, toEngineDocument, toRteDocument, UNKNOWN_BLOCK } from './documentConversion';
import { buildSchema } from './schema';

/**
 * Enough of a plugin set to exercise every shape the boundary has to carry: a
 * mark that holds nothing, a mark that holds a value, a block with an attribute
 * of its own, an attribute injected into every text block, a void inline, and a
 * list that nests.
 */
const plugins: RtePlugin[] = [
    definePlugin({
        id: 'bold',
        content: defineContent({
            marks: {
                bold: defineMark({
                    toHtml: () => ({ tag: 'strong', children: true }),
                    parse: [{ tag: 'strong' }],
                }),
            },
        }),
    }),
    definePlugin({
        id: 'link',
        content: defineContent({
            marks: {
                link: defineMark<{ href: string }>({
                    toHtml: ({ href }) => ({ tag: 'a', attrs: { href }, children: true }),
                    parse: [{ tag: 'a', value: (element) => ({ href: element.getAttribute('href') ?? '' }) }],
                }),
            },
        }),
    }),
    definePlugin({
        id: 'heading',
        content: defineContent({
            blocks: {
                heading: defineBlock({
                    content: 'text',
                    defaults: { level: 1 },
                    toHtml: () => ({ tag: 'h1', children: true }),
                    parse: [{ tag: 'h1' }],
                }),
            },
        }),
    }),
    definePlugin({
        id: 'mention',
        content: defineContent({
            inlines: {
                mention: defineInline<{ id: string }>({
                    toHtml: ({ id }) => ({ tag: 'span', children: id }),
                    parse: [{ tag: 'span', value: (element) => ({ id: element.textContent ?? '' }) }],
                }),
            },
        }),
    }),
    definePlugin({
        id: 'list',
        content: defineContent({
            blocks: {
                bulletList: defineBlock({
                    content: { items: 'listItem' },
                    toHtml: () => ({ tag: 'ul', children: true }),
                    parse: [{ tag: 'ul' }],
                }),
                listItem: defineBlock({
                    content: { blocks: [PARAGRAPH, ANY_LIST] },
                    toHtml: () => ({ tag: 'li', children: true }),
                    parse: [{ tag: 'li' }],
                }),
            },
        }),
    }),
    definePlugin({
        id: 'divider',
        content: defineContent({
            blocks: { divider: defineBlock({ toHtml: () => ({ tag: 'hr' }), parse: [{ tag: 'hr' }] }) },
        }),
    }),
    definePlugin({
        id: 'align',
        content: defineContent({ blockAttributes: { align: { style: (value) => ({ 'text-align': value }) } } }),
    }),
];

const schema = buildSchema(buildPluginRegistry(plugins));

const document: RteDocumentOf = {
    version: 1,
    blocks: [
        {
            type: 'paragraph',
            align: 'center',
            children: [
                { text: 'plain ' },
                { text: 'bold', bold: true },
                { text: 'linked', link: { href: 'https://example.com' } },
                { type: 'mention', id: 'jane' },
            ],
        },
        { type: 'heading', level: 2, children: [{ text: 'Title' }] },
        {
            type: 'bulletList',
            children: [
                {
                    type: 'listItem',
                    children: [
                        { type: 'paragraph', children: [{ text: 'one' }] },
                        {
                            type: 'bulletList',
                            children: [
                                { type: 'listItem', children: [{ type: 'paragraph', children: [{ text: 'nested' }] }] },
                            ],
                        },
                    ],
                },
            ],
        },
    ] as RteDocumentOf['blocks'],
};

describe('the document boundary', () => {
    it('round-trips every shape a document can hold', () => {
        expect(toRteDocument(toEngineDocument(document, schema))).toEqual(document);
    });

    describe('content no mounted plugin defines', () => {
        const withUnknown = {
            version: 1,
            blocks: [
                {
                    type: PARAGRAPH,
                    children: [
                        { text: 'glowing', highlight: { color: 'gold' }, bold: true },
                        { type: 'emoji', name: 'wave', text: undefined },
                        { text: ' after' },
                    ],
                },
                { type: 'callout', tone: 'info', children: [{ type: PARAGRAPH, children: [{ text: 'inside' }] }] },
                {
                    type: 'bulletList',
                    children: [{ type: 'listItem', children: [{ type: 'table', rows: [] }] }],
                },
            ],
        } as unknown as RteDocumentOf;

        const asStoredJson = (document: RteDocumentOf): unknown =>
            // oxlint-disable-next-line unicorn/prefer-structured-clone -- the JSON a host stores, which drops undefined keys; a clone keeps them
            JSON.parse(JSON.stringify(document));

        it('is kept as it was, warning once per type', () => {
            const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
            try {
                const engineDoc = toEngineDocument(withUnknown, schema);

                expect(asStoredJson(toRteDocument(engineDoc))).toEqual(asStoredJson(withUnknown));
                expect(warn).toHaveBeenCalledWith(expect.stringContaining('Unknown mark type "highlight"'));
                expect(warn).toHaveBeenCalledWith(expect.stringContaining('Unknown inline type "emoji"'));
                expect(warn).toHaveBeenCalledWith(expect.stringContaining('Unknown block type "callout"'));
            } finally {
                warn.mockRestore();
            }
        });

        it('survives an edit elsewhere in the document', () => {
            const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
            try {
                const state = EditorState.create({ doc: toEngineDocument(withUnknown, schema) });
                // Typed at the very end of the first paragraph, after " after".
                const end = (state.doc.firstChild?.nodeSize ?? 2) - 1;
                const edited = toRteDocument(state.apply(state.tr.insertText('!', end)).doc);

                expect(edited.blocks[0]?.children).toEqual([
                    { text: 'glowing', bold: true, highlight: { color: 'gold' } },
                    { type: 'emoji', name: 'wave', text: undefined },
                    { text: ' after!' },
                ]);
                expect(edited.blocks.slice(1)).toEqual(withUnknown.blocks.slice(1));
            } finally {
                warn.mockRestore();
            }
        });
    });

    it('keeps a key of a link value that the link mark does not declare', () => {
        const withTarget = {
            version: 1,
            blocks: [{ type: PARAGRAPH, children: [{ text: 'linked', link: { href: '/page', target: '_top' } }] }],
        } as unknown as RteDocumentOf;

        expect(toRteDocument(toEngineDocument(withTarget, schema))).toEqual(withTarget);
    });

    it('drops the empty text run an empty document is written with', () => {
        expect(toRteDocument(toEngineDocument(emptyDocument(), schema))).toEqual({
            version: 1,
            blocks: [{ type: PARAGRAPH, children: [] }],
        });
    });

    it('reuses the conversion of blocks an edit did not touch', () => {
        const state = EditorState.create({ doc: toEngineDocument(document, schema) });
        const before = toRteDocument(state.doc);

        const after = toRteDocument(state.apply(state.tr.insertText('!', 1)).doc);

        expect(after.blocks[0]).not.toBe(before.blocks[0]);
        expect(after.blocks[1]).toBe(before.blocks[1]);
        expect(after.blocks[2]).toBe(before.blocks[2]);
    });

    it('is still correct where it did rebuild', () => {
        const state = EditorState.create({ doc: toEngineDocument(document, schema) });

        const after = toRteDocument(state.apply(state.tr.insertText('!', 1)).doc);

        expect(after.blocks[0]).toEqual({
            type: PARAGRAPH,
            align: 'center',
            children: [
                { text: '!plain ' },
                { text: 'bold', bold: true },
                { text: 'linked', link: { href: 'https://example.com' } },
                { type: 'mention', id: 'jane' },
            ],
        });
    });

    it('refuses blocks that do not fit together, rather than storing them', () => {
        const listHoldingParagraph = {
            version: 1,
            blocks: [{ type: 'bulletList', children: [{ type: PARAGRAPH, children: [{ text: 'x' }] }] }],
        } as RteDocumentOf;

        expect(() => toEngineDocument(listHoldingParagraph, schema)).toThrow(
            'Invalid document: a "bulletList" cannot hold "paragraph".',
        );
    });

    it('fills in content that is only missing, as an empty document is', () => {
        expect(toRteDocument(toEngineDocument({ version: 1, blocks: [] }, schema))).toEqual({
            version: 1,
            blocks: [{ type: PARAGRAPH, children: [] }],
        });
    });

    it('takes back a block it handed out as the node it came from', () => {
        const doc = toEngineDocument(document, schema);
        const handedOut = toRteDocument(doc);

        const echoed = toEngineDocument({ ...handedOut, blocks: [...handedOut.blocks] }, schema);

        expect(echoed.child(1)).toBe(doc.child(1));
        expect(echoed.eq(doc)).toBe(true);
    });
});

describe('a known block its parent can never hold', () => {
    const paragraphContainer = (type: string, tag: HtmlSpec['tag']) =>
        definePlugin({
            id: type,
            content: defineContent({
                blocks: {
                    [type]: defineBlock({
                        content: { blocks: [PARAGRAPH] },
                        toHtml: () => ({ tag, children: true }),
                        parse: [{ tag }],
                    }),
                },
            }),
        });
    const containerSchema = buildSchema(
        buildPluginRegistry([
            ...plugins,
            paragraphContainer('container', 'div'),
            paragraphContainer('aside', 'aside'),
            paragraphContainer('note', 'section'),
        ]),
    );
    const paragraphOf = (text: string) => ({ type: PARAGRAPH, children: [{ text }] });
    const listInContainer = {
        version: 1,
        blocks: [
            {
                type: 'container',
                children: [
                    {
                        type: 'bulletList',
                        children: [{ type: 'listItem', children: [paragraphOf('inside')] }],
                    },
                ],
            },
        ],
    } as RteDocumentOf;

    let warn: MockInstance<typeof console.warn>;

    beforeEach(() => {
        warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    });

    afterEach(() => {
        warn.mockRestore();
    });

    it('loads without throwing', () => {
        expect(() => toEngineDocument(listInContainer, containerSchema)).not.toThrow();
    });

    it('loads as an unknown block in the parent', () => {
        const engineDoc = toEngineDocument(listInContainer, containerSchema);

        expect(engineDoc.firstChild?.childCount).toBe(1);
        expect(engineDoc.firstChild?.firstChild?.type.name).toBe(UNKNOWN_BLOCK);
    });

    it('converts back to the stored document unchanged', () => {
        expect(toRteDocument(toEngineDocument(listInContainer, containerSchema))).toEqual(listInContainer);
    });

    it('warns once per parent and type, however many are loaded', () => {
        const unholdableInContainers = {
            version: 1,
            blocks: [
                {
                    type: 'aside',
                    children: [
                        { type: 'divider' },
                        { type: 'divider' },
                        { type: 'bulletList', children: [{ type: 'listItem', children: [paragraphOf('a')] }] },
                    ],
                },
                {
                    type: 'note',
                    children: [
                        { type: 'divider' },
                        { type: 'bulletList', children: [{ type: 'listItem', children: [paragraphOf('b')] }] },
                    ],
                },
            ],
        } as RteDocumentOf;

        toEngineDocument(unholdableInContainers, containerSchema);
        toEngineDocument(unholdableInContainers, containerSchema);

        expect(warn).toHaveBeenCalledTimes(4);
    });

    it('keeps a block its parent can hold as that block', () => {
        const paragraphInContainer = {
            version: 1,
            blocks: [{ type: 'container', children: [paragraphOf('x')] }],
        } as RteDocumentOf;

        const engineDoc = toEngineDocument(paragraphInContainer, containerSchema);

        expect(engineDoc.firstChild?.firstChild?.type.name).toBe(PARAGRAPH);
        expect(warn).not.toHaveBeenCalled();
    });

    it('loads a list item at the document root as an unknown block', () => {
        const itemAtRoot = {
            version: 1,
            blocks: [{ type: 'listItem', children: [paragraphOf('x')] }],
        } as RteDocumentOf;

        const engineDoc = toEngineDocument(itemAtRoot, containerSchema);

        expect(engineDoc.childCount).toBe(1);
        expect(engineDoc.firstChild?.type.name).toBe(UNKNOWN_BLOCK);
        expect(toRteDocument(engineDoc)).toEqual(itemAtRoot);
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('its parent "doc"'));
    });

    it('warns an unknown type inside the container as unknown content', () => {
        const glowInContainer = {
            version: 1,
            blocks: [{ type: 'container', children: [{ type: 'glow' }] }],
        } as RteDocumentOf;

        toEngineDocument(glowInContainer, containerSchema);

        expect(warn).toHaveBeenCalledWith(expect.stringContaining('Unknown block type "glow"'));
        expect(warn).not.toHaveBeenCalledWith(expect.stringContaining('cannot hold it'));
    });
});

describe('keys no mounted plugin declares', () => {
    const roundTrip = (doc: unknown, mounted: RtePlugin[] = plugins): RteDocumentOf =>
        toRteDocument(
            toEngineDocument(doc as RteDocumentOf, buildSchema(buildPluginRegistry(mounted))),
            rootExtrasOf(doc as RteDocumentOf),
        );

    it('are kept on a paragraph, a list, a list item, a void block and the document', () => {
        const stored = {
            version: 1,
            site: { id: 'a' },
            blocks: [
                { type: PARAGRAPH, foo: 1, children: [{ text: 'x' }] },
                {
                    type: 'bulletList',
                    marker: 'dash',
                    children: [{ type: 'listItem', ref: 'i1', children: [{ type: PARAGRAPH, children: [] }] }],
                },
                { type: 'divider', thickness: 2 },
            ],
        };

        expect(roundTrip(stored)).toEqual(stored);
    });

    it('come after the type of a block and after the version and blocks of the document', () => {
        const stored = { site: 'a', version: 1, blocks: [{ id: 'x', type: PARAGRAPH, children: [{ text: 'x' }] }] };

        expect(JSON.stringify(roundTrip(stored))).toBe(
            JSON.stringify({
                version: 1,
                blocks: [{ type: PARAGRAPH, id: 'x', children: [{ text: 'x' }] }],
                site: 'a',
            }),
        );
    });

    it('keep null and nested values exactly as stored', () => {
        const stored = {
            version: 1,
            blocks: [
                { type: PARAGRAPH, gone: null, deep: { list: [1, { two: null }], flag: false }, children: [] },
                { type: 'divider', align: null },
            ],
        };

        expect(roundTrip(stored)).toStrictEqual({
            ...stored,
            blocks: [stored.blocks[0], { type: 'divider', align: null }],
        });
    });

    it('include a key named like the engine attribute that holds them', () => {
        const stored = {
            version: 1,
            [EXTRA_ATTR]: 'on the document',
            blocks: [{ type: PARAGRAPH, [EXTRA_ATTR]: { nested: true }, foo: 1, children: [] }],
        };

        expect(roundTrip(stored)).toEqual(stored);
    });

    it('include keys named like built-in object properties', () => {
        const stored = {
            version: 1,
            constructor: 'on the document',
            blocks: [{ type: PARAGRAPH, valueOf: 1, toString: 'x', hasOwnProperty: true, children: [] }],
        };

        expect(roundTrip(stored)).toEqual(stored);
    });

    it('include alignment where no plugin mounted declares it, on any block', () => {
        const stored = {
            version: 1,
            blocks: [
                { type: PARAGRAPH, align: 'center', children: [] },
                { type: 'bulletList', align: 'right', children: [{ type: 'listItem', children: [] }] },
                { type: 'divider', align: 'left' },
            ],
        };
        const withoutAlign = plugins.filter((plugin) => plugin.id !== 'align');

        expect(roundTrip(stored, withoutAlign).blocks).toEqual([
            stored.blocks[0],
            { ...stored.blocks[1], children: [{ type: 'listItem', children: [{ type: PARAGRAPH, children: [] }] }] },
            stored.blocks[2],
        ]);
    });

    it('are each named in a development warning, on the document too', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        try {
            rootExtrasOf({ version: 1, rootOnly: 1, blocks: [] } as unknown as RteDocumentOf);

            expect(warn).toHaveBeenCalledWith(expect.stringContaining('Key "rootOnly" on the document'));
        } finally {
            warn.mockRestore();
        }
    });

    it('leave no trace on a block or a document that has none', () => {
        const doc = toEngineDocument(document, schema);

        expect(rootExtrasOf(document)).toBeNull();
        expect(doc.firstChild?.attrs[EXTRA_ATTR]).toBeNull();
        expect(Object.keys(toRteDocument(doc))).toEqual(['version', 'blocks']);
    });

    it('lose to an attribute the block type declares, set or unset', () => {
        const doc = schema.node('doc', null, [
            schema.node('heading', { level: 3, [EXTRA_ATTR]: { level: 9, foo: 1 } }),
            schema.node(PARAGRAPH, { [EXTRA_ATTR]: { align: 'right', foo: 1 } }),
        ]);

        expect(toRteDocument(doc).blocks).toEqual([
            { type: 'heading', level: 3, foo: 1, children: [] },
            { type: PARAGRAPH, foo: 1, children: [] },
        ]);
    });
});

describe('a mark switched off in the document', () => {
    it('reads as absent when it is `false` or `null`', () => {
        const switchedOff = {
            version: 1,
            blocks: [{ type: PARAGRAPH, children: [{ text: 'plain', bold: false, link: null }] }],
        } as unknown as RteDocumentOf;

        const engine = toEngineDocument(switchedOff, schema);

        expect(engine.firstChild?.firstChild?.marks).toEqual([]);
        expect(toRteDocument(engine)).toEqual({
            version: 1,
            blocks: [{ type: PARAGRAPH, children: [{ text: 'plain' }] }],
        });
    });
});

describe('a block of code stored with more than text', () => {
    const codeSchema = buildSchema(buildPluginRegistry([...plugins, preformattedPlugin]));

    it('keeps a stored block as it is when a child holds a mark, and says so in a development warning', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        try {
            const stored = {
                version: 1,
                blocks: [{ type: 'preformatted', children: [{ text: 'a', bold: true }] }],
            } as RteDocumentOf;

            expect(toRteDocument(toEngineDocument(stored, codeSchema))).toEqual(stored);
            expect(warn).toHaveBeenCalledWith(expect.stringContaining('Block type "preformatted" kept as it is'));
        } finally {
            warn.mockRestore();
        }
    });

    it('keeps a stored block as it is when a child is an inline element', () => {
        const stored = {
            version: 1,
            blocks: [{ type: 'preformatted', children: [{ type: 'mention', id: 'jane' }] }],
        } as RteDocumentOf;

        expect(toRteDocument(toEngineDocument(stored, codeSchema))).toEqual(stored);
    });
});
