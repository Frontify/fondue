/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import {
    ANY_LIST,
    defineBlock,
    defineContent,
    defineInline,
    defineMark,
    definePlugin,
    type RteBlockNode,
    type RteDocumentOf,
    type RteInlineNode,
    type RtePlugin,
} from '#/core';

import { findUncoveredContent } from './findUncoveredContent';

const doc = (...blocks: RteBlockNode[]): RteDocumentOf => ({
    version: 1,
    blocks,
});
const paragraph = (...children: NonNullable<RteBlockNode['children']>): RteBlockNode => ({
    type: 'paragraph',
    children,
});
/** A block with attributes stored flat on it, as plugins declare them. */
const withAttributes = (block: RteBlockNode, attributes: Record<string, unknown>): RteBlockNode => ({
    ...block,
    ...attributes,
});
const GENERIC_ATTRIBUTE = 'align';
const OWN_ATTRIBUTE = 'tone';

const plugins: RtePlugin[] = [
    definePlugin({
        id: 'text',
        content: defineContent({
            blocks: {
                quote: defineBlock({
                    content: 'text',
                    toHtml: () => ({ tag: 'blockquote', children: true }),
                    parse: [],
                }),
                tinted: defineBlock({
                    content: 'text',
                    defaults: { [OWN_ATTRIBUTE]: 'info' },
                    toHtml: () => ({ tag: 'p', children: true }),
                    parse: [],
                }),
                snippet: defineBlock({
                    content: 'code',
                    toHtml: () => ({ tag: 'pre', children: true }),
                    parse: [],
                }),
                divider: defineBlock({
                    toHtml: () => ({ tag: 'hr' }),
                    parse: [],
                }),
            },
            marks: { bold: defineMark({ tag: 'strong' }) },
            inlines: {
                mention: defineInline({
                    toHtml: () => ({ tag: 'span' }),
                    parse: [],
                }),
            },
            blockAttributes: { [GENERIC_ATTRIBUTE]: { style: () => null } },
        }),
    }),
    definePlugin({
        id: 'list',
        content: defineContent({
            blocks: {
                list: defineBlock({
                    content: { items: 'item' },
                    toHtml: () => ({ tag: 'ul', children: true }),
                    parse: [],
                }),
                panel: defineBlock({
                    content: { blocks: ['paragraph'] },
                    toHtml: () => ({ tag: 'section', children: true }),
                    parse: [],
                }),
                wrapper: defineBlock({
                    content: { blocks: [ANY_LIST] },
                    toHtml: () => ({ tag: 'div', children: true }),
                    parse: [],
                }),
                item: defineBlock({
                    content: { blocks: ['paragraph', 'list'] },
                    toHtml: () => ({ tag: 'li', children: true }),
                    parse: [],
                }),
            },
        }),
    }),
];

describe('findUncoveredContent', () => {
    it('reports a block no plugin defines and does not look inside it', () => {
        const stored = doc(withAttributes({ type: 'callout', children: [{ text: 'a', italic: true }] }, { note: 'x' }));

        expect(findUncoveredContent(stored, { plugins })).toStrictEqual([
            { kind: 'block', name: 'callout', path: [0] },
        ]);
    });

    it('covers a mark no plugin defines, as the editor carries it on its text run', () => {
        const stored = doc(paragraph({ text: 'a', bold: true }, { text: 'b', italic: true }, { text: 'c', glow: true }));

        expect(findUncoveredContent(stored, { plugins })).toStrictEqual([]);
    });

    it('reports an inline no plugin defines', () => {
        const stored = doc(paragraph({ type: 'mention' }, { type: 'emoji' }));

        expect(findUncoveredContent(stored, { plugins })).toStrictEqual([
            { kind: 'inline', name: 'emoji', path: [0, 1] },
        ]);
    });

    it('holds a paragraph without any plugin', () => {
        expect(
            findUncoveredContent(doc(paragraph({ text: 'a' })), {
                plugins: [],
            }),
        ).toStrictEqual([]);
    });

    it('covers a key a block does not declare, on a text block and on a block that holds blocks', () => {
        const stored = doc(
            withAttributes({ type: 'quote', children: [{ text: 'a' }] }, { [GENERIC_ATTRIBUTE]: 'center' }),
            withAttributes(
                {
                    type: 'list',
                    children: [withAttributes({ type: 'item', children: [] }, { [GENERIC_ATTRIBUTE]: 'center' })],
                },
                { [GENERIC_ATTRIBUTE]: 'center', size: 2 },
            ),
            withAttributes({ type: 'tinted', children: [{ text: 'a' }] }, { [OWN_ATTRIBUTE]: 'warn', size: 2 }),
        );

        expect(findUncoveredContent(stored, { plugins })).toStrictEqual([]);
    });

    it('reports a text run inside a block that holds blocks', () => {
        const stored = doc({
            type: 'list',
            children: [
                {
                    type: 'item',
                    children: [paragraph({ text: 'a' }), { text: 'stray' }],
                },
            ],
        });

        expect(findUncoveredContent(stored, { plugins })).toStrictEqual([{ kind: 'text', path: [0, 0, 1] }]);
    });

    it('reports a code block once, as a block, when a child is a mark or an inline', () => {
        const stored = doc({
            type: 'snippet',
            children: [{ text: 'a', bold: true }, { type: 'mention' }],
        });

        expect(findUncoveredContent(stored, { plugins })).toStrictEqual([
            { kind: 'block', name: 'snippet', path: [0] },
        ]);
    });

    it('covers a code block of bare text runs', () => {
        const stored = doc({ type: 'snippet', children: [{ text: 'a' }, { text: 'b' }] });

        expect(findUncoveredContent(stored, { plugins })).toStrictEqual([]);
    });

    it('reports a code block whose run text is not a string', () => {
        const stored = doc({ type: 'snippet', children: [{ text: 5 }] } as unknown as RteBlockNode);

        expect(findUncoveredContent(stored, { plugins })).toStrictEqual([
            { kind: 'block', name: 'snippet', path: [0] },
        ]);
    });

    it('reports every child of a void block', () => {
        const stored = doc({
            type: 'divider',
            children: [{ text: 'a' }, { type: 'paragraph', children: [] }],
        });

        expect(findUncoveredContent(stored, { plugins })).toStrictEqual([
            { kind: 'text', path: [0, 0] },
            { kind: 'block', name: 'paragraph', path: [0, 1] },
        ]);
    });

    it('gives the path of a nested finding as indexes from the document’s blocks', () => {
        const nested = {
            type: 'item',
            children: [paragraph({ text: 'a' }, { type: 'emoji' })],
        };
        const stored = doc(paragraph({ text: 'a' }), {
            type: 'list',
            children: [nested],
        });

        expect(findUncoveredContent(stored, { plugins })).toStrictEqual([
            { kind: 'inline', name: 'emoji', path: [1, 0, 0, 1] },
        ]);
    });

    it('reports an item at the top level without looking inside it', () => {
        const stored = doc({ type: 'item', children: [paragraph({ text: 'a', italic: true })] });

        expect(findUncoveredContent(stored, { plugins })).toStrictEqual([
            { kind: 'placement', name: 'item', path: [0] },
        ]);
    });

    it('reports a paragraph inside a list, which holds only its items', () => {
        const stored = doc({ type: 'list', children: [paragraph({ text: 'a' })] });

        expect(findUncoveredContent(stored, { plugins })).toStrictEqual([
            { kind: 'placement', name: 'paragraph', path: [0, 0] },
        ]);
    });

    it('reports a declared block the container’s content does not name, and an undeclared one as a block', () => {
        const stored = doc({
            type: 'panel',
            children: [
                { type: 'quote', children: [{ text: 'a' }] },
                { type: 'callout', children: [] },
            ],
        });

        expect(findUncoveredContent(stored, { plugins })).toStrictEqual([
            { kind: 'placement', name: 'quote', path: [0, 0] },
            { kind: 'block', name: 'callout', path: [0, 1] },
        ]);
    });

    it('lets a container that names any list hold a list', () => {
        const stored = doc({ type: 'wrapper', children: [{ type: 'list', children: [] }] });

        expect(findUncoveredContent(stored, { plugins })).toStrictEqual([]);
    });

    it('reports a code block with a key on a run whatever its value', () => {
        const stored = doc({ type: 'snippet', children: [{ text: 'a', bold: false }] });

        expect(findUncoveredContent(stored, { plugins })).toStrictEqual([
            { kind: 'block', name: 'snippet', path: [0] },
        ]);
    });

    it('reads a child with a text as a text run, whatever its type', () => {
        // Malformed on purpose: the types keep `type` and `text` apart, stored JSON does not.
        const stored = doc(paragraph({ type: 'emoji', text: 'x' } as unknown as RteInlineNode));

        expect(findUncoveredContent(stored, { plugins })).toStrictEqual([]);
    });
});
