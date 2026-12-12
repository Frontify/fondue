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

    it('reports a mark no plugin defines at its text run', () => {
        const stored = doc(paragraph({ text: 'a', bold: true }, { text: 'b', italic: true }));

        expect(findUncoveredContent(stored, { plugins })).toStrictEqual([
            { kind: 'mark', name: 'italic', path: [0, 1] },
        ]);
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

    it('covers a block attribute on a text block and reports it on a block that holds blocks', () => {
        const stored = doc(
            withAttributes({ type: 'quote', children: [{ text: 'a' }] }, { [GENERIC_ATTRIBUTE]: 'center' }),
            withAttributes(
                {
                    type: 'list',
                    children: [withAttributes({ type: 'item', children: [] }, { [GENERIC_ATTRIBUTE]: 'center' })],
                },
                { [GENERIC_ATTRIBUTE]: 'center' },
            ),
        );

        expect(findUncoveredContent(stored, { plugins })).toStrictEqual([
            { kind: 'attribute', name: GENERIC_ATTRIBUTE, path: [1] },
            { kind: 'attribute', name: GENERIC_ATTRIBUTE, path: [1, 0] },
        ]);
    });

    it('covers a key of the block’s own defaults and reports a key it does not declare', () => {
        const stored = doc(
            withAttributes({ type: 'tinted', children: [{ text: 'a' }] }, { [OWN_ATTRIBUTE]: 'warn', size: 2 }),
        );

        expect(findUncoveredContent(stored, { plugins })).toStrictEqual([
            { kind: 'attribute', name: 'size', path: [0] },
        ]);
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

    it('reports marks and inlines inside a code block', () => {
        const stored = doc({
            type: 'snippet',
            children: [{ text: 'a', bold: true }, { type: 'mention' }],
        });

        expect(findUncoveredContent(stored, { plugins })).toStrictEqual([
            { kind: 'mark', name: 'bold', path: [0, 0] },
            { kind: 'inline', name: 'mention', path: [0, 1] },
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
            children: [paragraph({ text: 'a' }, { text: 'b', italic: true })],
        };
        const stored = doc(paragraph({ text: 'a' }), {
            type: 'list',
            children: [nested],
        });

        expect(findUncoveredContent(stored, { plugins })).toStrictEqual([
            { kind: 'mark', name: 'italic', path: [1, 0, 0, 1] },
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

    it.each([undefined, null, false])('does not report a mark whose value is %s in a text block', (value) => {
        expect(findUncoveredContent(doc(paragraph({ text: 'a', italic: value })), { plugins })).toStrictEqual([]);
    });

    it('reports a key of a code block run whatever its value', () => {
        const stored = doc({ type: 'snippet', children: [{ text: 'a', bold: false }] });

        expect(findUncoveredContent(stored, { plugins })).toStrictEqual([{ kind: 'mark', name: 'bold', path: [0, 0] }]);
    });

    it('does not report a mark of a run without text in a text block', () => {
        expect(findUncoveredContent(doc(paragraph({ text: '', glow: true })), { plugins })).toStrictEqual([]);
    });

    it('reads a child with a text as a text run, whatever its type', () => {
        // Malformed on purpose: the types keep `type` and `text` apart, stored JSON does not.
        const stored = doc(paragraph({ type: 'emoji', text: 'x' } as unknown as RteInlineNode));

        expect(findUncoveredContent(stored, { plugins })).toStrictEqual([]);
    });
});
