/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { type EditorView } from 'prosemirror-view';
import { afterEach, describe, expect, it } from 'vitest';

import { defineBlock, defineContent, definePlugin, type RtePlugin } from '#/core';

import { destroyEditors, editorWith, paragraph, text } from '../testing/testEditor';

afterEach(destroyEditors);

const MARKER_FROM = 2;
const MARKER_CLASS = 'late';

/** A void block that gets a class from the third one on. */
const markerPlugin: RtePlugin = definePlugin({
    id: 'test-marker',
    content: defineContent({
        blocks: {
            marker: defineBlock({
                toHtml: () => ({ tag: 'hr' }),
                parse: [{ tag: 'hr' }],
                classNameAt: (index) => {
                    if (index >= MARKER_FROM) {
                        return MARKER_CLASS;
                    }

                    return undefined;
                },
            }),
        },
    }),
});

const plugins = [markerPlugin];
const marker = { type: 'marker' };

const lateFlagsOf = (view: EditorView): boolean[] =>
    [...view.dom.querySelectorAll('hr')].map((element) => element.classList.contains(MARKER_CLASS));

describe('the class of a block from its place among blocks of its type in the editor', () => {
    it('is put on the blocks the definition returns it for', () => {
        const { view } = editorWith(plugins, [marker, paragraph(text('a')), marker, marker, marker]);

        expect(lateFlagsOf(view)).toEqual([false, false, true, true]);
    });

    it('follows the blocks once one before them is removed', () => {
        const editor = editorWith(plugins, [marker, marker, marker]);
        expect(lateFlagsOf(editor.view)).toEqual([false, false, true]);

        editor.view.dispatch(editor.view.state.tr.delete(0, editor.view.state.doc.firstChild?.nodeSize ?? 0));

        expect(lateFlagsOf(editor.view)).toEqual([false, false]);
    });
});
