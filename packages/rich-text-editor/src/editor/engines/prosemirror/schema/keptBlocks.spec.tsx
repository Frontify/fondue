/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { undo } from 'prosemirror-history';
import { afterEach, describe, expect, it } from 'vitest';

import {
    buildPluginRegistry,
    defineBlock,
    defineContent,
    definePlugin,
    PARAGRAPH,
    type RteBlockNode,
    type RteDocumentOf,
    type RtePlugin,
} from '#/core';

import { destroyEditors, editorWith, paragraph, text } from '../testing/testEditor';

import { keptOnlyTypesOf } from './keptBlocks';

// A box holds paragraphs and keeps stored notes, which no edit may add.
const keptPlugin: RtePlugin = definePlugin({
    id: 'kept',
    content: defineContent({
        blocks: {
            note: defineBlock({
                content: 'text',
                toHtml: () => ({ tag: 'aside', children: true }),
                parse: [{ tag: 'aside' }],
            }),
            box: defineBlock({
                content: { blocks: [PARAGRAPH], kept: ['note'] },
                toHtml: () => ({ tag: 'div', children: true }),
                parse: [{ tag: 'div' }],
            }),
        },
    }),
    inputRules: [{ kind: 'block', match: '! ', block: 'note' }],
});

const note = (label: string): RteBlockNode => ({ type: 'note', children: [text(label)] }) as RteBlockNode;

const box = (...children: RteBlockNode[]): RteBlockNode => ({ type: 'box', children }) as RteBlockNode;

const storedBox = (): RteBlockNode => box(paragraph(text('first')), note('kept words'));

afterEach(destroyEditors);

describe('keptOnlyTypesOf', () => {
    it('names the kept types of each block that declares any', () => {
        const kept = keptOnlyTypesOf(buildPluginRegistry([keptPlugin]));

        expect([...kept.keys()]).toEqual(['box']);
        expect([...(kept.get('box') ?? [])]).toEqual(['note']);
    });

    it('is empty when no block declares kept types', () => {
        expect(keptOnlyTypesOf(buildPluginRegistry([])).size).toBe(0);
    });
});

describe('a stored child its parent only keeps', () => {
    it('loads as itself, not as unknown content, and is stored back unchanged', () => {
        const editor = editorWith([keptPlugin], [storedBox()]);

        expect(editor.view.state.doc.child(0).child(1).type.name).toBe('note');
        expect(editor.editor.handle.document().blocks).toEqual([storedBox()]);
    });

    it('can be edited in place', () => {
        const editor = editorWith([keptPlugin], [storedBox()]);
        editor.caretAfter('kept words');
        editor.type('!');

        expect(editor.stored()).toEqual([box(paragraph(text('first')), note('kept words!'))]);
    });

    it('comes back when the host sets a document that holds one', () => {
        const editor = editorWith([keptPlugin], [box(paragraph(text('first')))]);
        editor.editor.setDoc({ version: 1, blocks: [storedBox()] } as RteDocumentOf);

        expect(editor.editor.handle.document().blocks).toEqual([storedBox()]);
    });

    it('comes back with undo after it is deleted', () => {
        const editor = editorWith([keptPlugin], [storedBox()]);
        const { view } = editor;
        const keptNote = view.state.doc.child(0).child(1);
        const from = 1 + view.state.doc.child(0).child(0).nodeSize;
        view.dispatch(view.state.tr.delete(from, from + keptNote.nodeSize));

        expect(editor.editor.handle.document().blocks).toEqual([box(paragraph(text('first')))]);

        undo(view.state, view.dispatch);

        expect(editor.editor.handle.document().blocks).toEqual([storedBox()]);
    });
});

describe('an edit that would add a child its parent only keeps', () => {
    it('is refused when it inserts one', () => {
        const editor = editorWith([keptPlugin], [box(paragraph(text('first')))]);
        editor.api.insert('box', { children: [paragraph(text('second')), note('added')] });

        expect(editor.editor.handle.document().blocks).toEqual([box(paragraph(text('first')))]);
    });

    it('still lets through an insert that adds none', () => {
        const editor = editorWith([keptPlugin], [box(paragraph(text('first')))]);
        editor.api.insert('box', { children: [paragraph(text('second'))] });

        expect(editor.editor.handle.document().blocks).toHaveLength(2);
    });

    it('types the text as it is when an input rule would add one', () => {
        const editor = editorWith([keptPlugin], [box(paragraph(text('first')))]);
        editor.caretBefore('first');
        editor.type('! ');

        expect(editor.stored()).toEqual([box(paragraph(text('! first')))]);
    });

    it('lets the same input rule run where the block is allowed', () => {
        const editor = editorWith([keptPlugin], [paragraph(text('first'))]);
        editor.caretBefore('first');
        editor.type('! ');

        expect(editor.stored()).toEqual([note('first')]);
    });
});
