/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { type EditorView } from 'prosemirror-view';
import { afterEach, describe, expect, it } from 'vitest';

import { defineBlock, defineContent, definePlugin, type RtePlugin } from '#/core';

import { destroyEditors, editorWith, paragraph, text } from '../testing/testEditor';

afterEach(destroyEditors);

/** A second kind of text block, beside the paragraph every editor has. */
const asidePlugin: RtePlugin = definePlugin({
    id: 'test-aside',
    content: defineContent({
        blocks: {
            aside: defineBlock({
                content: 'text',
                toHtml: () => ({ tag: 'aside', children: true }),
                parse: [{ tag: 'aside' }],
            }),
        },
    }),
});

const plugins = [asidePlugin];

const directionsOf = (view: EditorView, selector: string): (string | null)[] =>
    [...view.dom.querySelectorAll(selector)].map((element) => element.getAttribute('dir'));

describe('the direction of a paragraph in the editor', () => {
    it('is read off its own text when it holds a letter', () => {
        const { view } = editorWith(plugins, [paragraph(text('Hello world'))]);

        expect(directionsOf(view, 'p')).toEqual(['auto']);
    });

    it('is left to the page when it is empty or holds no letter', () => {
        const { view } = editorWith(plugins, [paragraph(), paragraph(text('123 – 456'))]);

        expect(directionsOf(view, 'p')).toEqual([null, null]);
    });

    it('turns to dir="auto" once a letter is typed into an empty paragraph', () => {
        const editor = editorWith(plugins, [paragraph()]);

        editor.type('م');

        expect(directionsOf(editor.view, 'p')).toEqual(['auto']);
    });

    it('is read off its own text in another kind of text block too', () => {
        const { view } = editorWith(plugins, [
            { type: 'aside', children: [text('An aside')] },
            { type: 'aside', children: [] },
        ]);

        expect(directionsOf(view, 'aside')).toEqual(['auto', null]);
    });

    it.each([
        ['digits', 'abc 123'],
        ['nothing', 'abc'],
    ])('loses its dir once the only letters are deleted, leaving %s', (_name, content) => {
        const editor = editorWith(plugins, [paragraph(text(content))]);
        expect(directionsOf(editor.view, 'p')).toEqual(['auto']);

        editor.select('abc');
        editor.view.dispatch(editor.view.state.tr.deleteSelection());

        expect(directionsOf(editor.view, 'p')).toEqual([null]);
    });
});
