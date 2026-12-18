/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';

import { documentTree } from '../../codecs/html/documentTree';
import { buildPluginRegistry } from '../../core';
import {
    defineBlock,
    defineContent,
    defineMark,
    definePlugin,
    type RteDocument,
    type RteDocumentWith,
    type RtePlugin,
    serializeToHtml,
} from '../../index';
import { codeBlockPlugin, columnBreakPlugin, defaultPlugins, mentionPlugin } from '../../plugins';
import { toReact } from '../../renderer/toReact';

// A node's `toHtml` reaches the page as React elements (readonly view) and as
// attributes written directly (editor, HTML export). This holds the one place
// the two translate the `HtmlSpec` differently — attributes to React props —
// to the same output. Drawn with `react-dom/client`, never `react-dom/server`.

declare global {
    // eslint-disable-next-line no-var
    var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const plugins = [
    ...defaultPlugins,
    codeBlockPlugin(),
    mentionPlugin({ items: [], href: (mention) => (mention.kind === 'all' ? undefined : `/people/${mention.id}`) }),
    columnBreakPlugin(),
];

/** Every block, mark and inline the shipped plugins write. */
const doc: RteDocumentWith<{ block: { type: 'columnBreak' } }> = {
    version: 1,
    blocks: [
        { type: 'textStyle', style: 'heading2', children: [{ text: 'A heading' }] },
        { type: 'textStyle', style: 'imageCaption', children: [{ text: 'A caption' }] },
        {
            type: 'paragraph',
            align: 'center',
            children: [
                { text: 'bold', bold: true },
                { text: 'italic', italic: true },
                { text: 'underline', underline: true },
                { text: 'struck', strikethrough: true },
                { text: 'code', code: true },
                { text: 'sub', subscript: true },
                { text: 'sup', superscript: true },
                { text: 'red', fontColor: { color: '#ff0000' } },
                { text: 'tint', fontColor: { color: '#ff000080' } },
                { text: 'link', link: { href: 'https://example.com', openInNewTab: true } },
                { type: 'break' },
                { type: 'mention', id: 'jane', username: 'jane', name: 'Jane Doe' },
                { type: 'mention', id: 'design', username: 'design', name: 'Design team', kind: 'group' },
                { type: 'mention', id: 'all', username: 'all', name: 'Everyone', kind: 'all' },
            ],
        },
        { type: 'paragraph', children: [{ text: '' }] },
        { type: 'quote', children: [{ text: 'A quote' }] },
        { type: 'codeBlock', language: 'ts', children: [{ text: 'const a = 1;\nconst b = 2;' }] },
        { type: 'codeBlock', children: [] },
        {
            type: 'numberedList',
            start: 3,
            children: [{ type: 'listItem', children: [{ type: 'paragraph', children: [{ text: 'One' }] }] }],
        },
        {
            type: 'checkList',
            children: [
                { type: 'checkItem', checked: true, children: [{ type: 'paragraph', children: [{ text: 'Done' }] }] },
                { type: 'checkItem', checked: false, children: [{ type: 'paragraph', children: [{ text: 'Open' }] }] },
                {
                    type: 'checkItem',
                    checked: 'inProgress',
                    children: [{ type: 'paragraph', children: [{ text: 'Started' }] }],
                },
            ],
        },
        { type: 'columnBreak' },
    ],
};

/** The React path, rendered into the test DOM. */
const drawnWithReact = (
    value: Parameters<typeof documentTree>[0],
    withPlugins: readonly RtePlugin[] = plugins,
): string => {
    const container = window.document.createElement('div');
    const root = createRoot(container);
    act(() => {
        root.render(toReact(documentTree(value, buildPluginRegistry(withPlugins), { useComponents: false })));
    });
    const html = container.innerHTML;
    act(() => root.unmount());
    return html;
};

/**
 * Markup as the DOM reads it, attributes sorted: their order means nothing in
 * HTML, and React sets some (`checked`) after the rest.
 */
const normalized = (html: string): string => {
    const container = window.document.createElement('div');
    container.innerHTML = html;
    for (const element of container.querySelectorAll('*')) {
        const attributes = [...element.attributes].map(({ name, value }) => [name, value] as const);
        for (const [name] of attributes) {
            element.removeAttribute(name);
        }
        for (const [name, value] of [...attributes].sort(([left], [right]) => left.localeCompare(right))) {
            element.setAttribute(name, value);
        }
    }
    return container.innerHTML;
};

describe('toHtml drawn by React and written out directly', () => {
    it('is the same HTML for every shipped node', () => {
        expect(normalized(drawnWithReact(doc))).toBe(normalized(serializeToHtml(doc, { plugins, wrap: false })));
    });
});

describe('a style value that could break out of its declaration', () => {
    // A plugin passing a stored value straight into `style`; the core drops
    // what it must not write, the same way on both paths.
    const tintPlugin: RtePlugin = definePlugin({
        id: 'tint',
        content: defineContent({
            marks: {
                tint: defineMark<{ color: string }>({
                    defaults: { color: 'inherit' },
                    toHtml: ({ color }) => ({
                        tag: 'span',
                        attrs: { style: { color, 'font-weight': 'bold' } },
                        children: true,
                    }),
                    parse: [],
                }),
            },
        }),
    });
    const tinted = (color: string): RteDocumentWith<{ mark: { tint?: { color: string } } }> => ({
        version: 1,
        blocks: [{ type: 'paragraph', children: [{ text: 'x', tint: { color } }] }],
    });

    it.each([
        'red; background: blue',
        'red} p { color: blue',
        'url(https://example.com/track.png)',
        'URL(x)',
        'expression(alert(1))',
        String.raw`red\3b`,
        '</style><script>',
    ])('is dropped from the style, keeping the rest: %s', (color) => {
        const exported = serializeToHtml(tinted(color), { plugins: [tintPlugin], wrap: false });

        expect(exported).toBe('<p dir="auto"><span style="font-weight: bold;">x</span></p>');
        expect(normalized(drawnWithReact(tinted(color), [tintPlugin]))).toBe(normalized(exported));
    });

    it('keeps an ordinary value', () => {
        const exported = serializeToHtml(tinted('rgb(255, 0, 0)'), { plugins: [tintPlugin], wrap: false });

        expect(exported).toContain('color: rgb(255, 0, 0);');
        expect(normalized(drawnWithReact(tinted('rgb(255, 0, 0)'), [tintPlugin]))).toBe(normalized(exported));
    });
});

describe('attributes that say how far an element spans', () => {
    // A block made of parts that writes `colspan`, `rowspan` and `scope`: React
    // spells the first two `colSpan` and `rowSpan`, the export as HTML does.
    const spanPlugin: RtePlugin = definePlugin({
        id: 'span',
        content: defineContent({
            blocks: {
                outer: defineBlock({
                    content: { parts: ['middle'] },
                    toHtml: () => ({ tag: 'table', children: true }),
                    parse: [],
                }),
                middle: defineBlock({
                    content: { parts: ['inner', 'innerHead'] },
                    toHtml: () => ({ tag: 'tr', children: true }),
                    parse: [],
                }),
                inner: defineBlock<{ across: number; down: number }>({
                    content: { blocks: ['paragraph'] },
                    defaults: { across: 1, down: 1 },
                    toHtml: ({ across, down }) => ({
                        tag: 'td',
                        attrs: { colspan: String(across), rowspan: String(down) },
                        children: true,
                    }),
                    parse: [],
                }),
                innerHead: defineBlock({
                    content: { blocks: ['paragraph'] },
                    toHtml: () => ({ tag: 'th', attrs: { scope: 'col' }, children: true }),
                    parse: [],
                }),
            },
        }),
    });
    const spanning = {
        version: 1,
        blocks: [
            {
                type: 'outer',
                children: [
                    {
                        type: 'middle',
                        children: [
                            { type: 'innerHead', children: [{ type: 'paragraph', children: [{ text: 'Head' }] }] },
                            {
                                type: 'inner',
                                across: 2,
                                down: 3,
                                children: [{ type: 'paragraph', children: [{ text: 'Wide' }] }],
                            },
                        ],
                    },
                ],
            },
        ],
    } as unknown as RteDocument;
    const withSpans = [...defaultPlugins, spanPlugin];

    it('writes them as HTML spells them', () => {
        const exported = serializeToHtml(spanning, { plugins: withSpans, wrap: false });

        expect(exported).toContain('<th scope="col">');
        expect(exported).toContain('<td colspan="2" rowspan="3">');
    });

    it('is the same HTML drawn by React', () => {
        const exported = serializeToHtml(spanning, { plugins: withSpans, wrap: false });

        expect(normalized(drawnWithReact(spanning, withSpans))).toBe(normalized(exported));
    });
});
