/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { type EditorView } from 'prosemirror-view';
import { afterEach, describe, expect, it } from 'vitest';

import { defaultPlugins } from '#/plugins';

import { destroyEditors, editorWith, paragraph, text } from './testEditor';

afterEach(destroyEditors);

const paragraphsOf = (view: EditorView): (string | null)[] =>
    [...view.dom.querySelectorAll('p')].map((element) => element.getAttribute('dir'));

describe('the direction of a paragraph in the editor', () => {
    it('is read off its own text when it holds a letter', () => {
        const { view } = editorWith(defaultPlugins, [paragraph(text('Hello world'))]);

        expect(paragraphsOf(view)).toEqual(['auto']);
    });

    it('is left to the page when it is empty or holds no letter', () => {
        const { view } = editorWith(defaultPlugins, [paragraph(), paragraph(text('123 – 456'))]);

        expect(paragraphsOf(view)).toEqual([null, null]);
    });

    it('turns to dir="auto" once a letter is typed into an empty paragraph', () => {
        const editor = editorWith(defaultPlugins, [paragraph()]);

        editor.type('م');

        expect(paragraphsOf(editor.view)).toEqual(['auto']);
    });

    it('is not stored in the document', () => {
        const editor = editorWith(defaultPlugins, [paragraph()]);

        editor.type('x');

        expect(JSON.stringify(editor.stored())).not.toContain('"dir"');
    });
});
