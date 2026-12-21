/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { TextSelection } from 'prosemirror-state';
import { afterEach, describe, expect, it } from 'vitest';

import { PARAGRAPH, type RteBlockNode } from '#/core';
import { withLegacyRichTextLimits } from '#/withLegacyRichTextLimits';

import { destroyEditors, editorWith, paragraph, shipped, text } from '../testing/testEditor';

/**
 * A text style inside a list or check item, under the legacy limits, which allow one; the default editor keeps
 * its lists without it.
 */

const LIST_PLUGINS = ['bullet-list', 'numbered-list', 'check-list'];
const legacy = withLegacyRichTextLimits(shipped(...LIST_PLUGINS, 'text-style'));

const styled = (style: string, label: string): RteBlockNode =>
    ({ type: 'textStyle', style, children: [text(label)] }) as RteBlockNode;

const itemWith = (...children: RteBlockNode[]): RteBlockNode => ({ type: 'listItem', children }) as RteBlockNode;

const bulletsOf = (...items: RteBlockNode[]): RteBlockNode => ({ type: 'bulletList', children: items }) as RteBlockNode;

const checkItemWith = (...children: RteBlockNode[]): RteBlockNode =>
    ({ type: 'checkItem', checked: false, children }) as RteBlockNode;

const checksOf = (...items: RteBlockNode[]): RteBlockNode => ({ type: 'checkList', children: items }) as RteBlockNode;

afterEach(destroyEditors);

describe('a text style in a list item under the legacy limits', () => {
    it('loads a heading in an item and keeps the document unchanged', () => {
        const blocks = [bulletsOf(itemWith(styled('heading3', 'Head')))];
        const editor = editorWith(legacy, blocks);

        expect(editor.editor.handle.document().blocks).toEqual(blocks);
    });

    it('styles a bullet item in place, still in its list', () => {
        const editor = editorWith(legacy, [bulletsOf(itemWith(paragraph(text('item'))))]);
        editor.caretAfter('item');

        editor.api.blocks.setType('textStyle', { style: 'heading2' });

        expect(editor.stored()).toEqual([bulletsOf(itemWith(styled('heading2', 'item')))]);
    });

    it('styles a check item in place, still in its check list', () => {
        const editor = editorWith(legacy, [checksOf(checkItemWith(paragraph(text('task'))))]);
        editor.caretAfter('task');

        editor.api.blocks.setType('textStyle', { style: 'heading2' });

        expect(editor.stored()).toEqual([checksOf(checkItemWith(styled('heading2', 'task')))]);
    });

    it('turns a styled item into plain text in place when "Text" is chosen', () => {
        const editor = editorWith(legacy, [bulletsOf(itemWith(styled('heading3', 'Head')))]);
        editor.caretAfter('Head');

        editor.api.blocks.setType(PARAGRAPH);

        expect(editor.stored()).toEqual([bulletsOf(itemWith(paragraph(text('Head'))))]);
    });

    it('changes nothing when "Text" is chosen on a plain item', () => {
        const editor = editorWith(legacy, [bulletsOf(itemWith(paragraph(text('item'))))]);
        editor.caretAfter('item');

        editor.api.blocks.setType(PARAGRAPH);

        expect(editor.stored()).toBeNull();
        expect(editor.api.blocks.canSetType(PARAGRAPH)).toBeFalsy();
    });

    it('continues the style on Enter at the end of a styled item', () => {
        const editor = editorWith(legacy, [bulletsOf(itemWith(styled('heading3', 'Head')))]);
        editor.caretAfter('Head');

        editor.api.lists.split();

        expect(editor.stored()).toEqual([
            bulletsOf(
                itemWith(styled('heading3', 'Head')),
                itemWith({ type: 'textStyle', style: 'heading3', children: [] } as RteBlockNode),
            ),
        ]);
    });

    it('keeps the style on Enter in the middle of a styled item', () => {
        const editor = editorWith(legacy, [bulletsOf(itemWith(styled('heading3', 'Head')))]);
        editor.caretAfter('He');

        editor.api.lists.split();

        expect(editor.stored()).toEqual([
            bulletsOf(itemWith(styled('heading3', 'He')), itemWith(styled('heading3', 'ad'))),
        ]);
    });

    it('leaves a plain empty item above on Enter at the start of a styled item', () => {
        const editor = editorWith(legacy, [bulletsOf(itemWith(styled('heading3', 'Head')))]);
        editor.caretBefore('Head');

        editor.api.lists.split();

        expect(editor.stored()).toEqual([bulletsOf(itemWith(paragraph()), itemWith(styled('heading3', 'Head')))]);
    });

    it('leaves the list on Enter in an empty styled item', () => {
        const editor = editorWith(legacy, [
            bulletsOf(itemWith({ type: 'textStyle', style: 'heading3', children: [] } as RteBlockNode)),
        ]);
        // Document start, the list, the item, then the empty block's content start.
        editor.view.dispatch(editor.view.state.tr.setSelection(TextSelection.create(editor.view.state.doc, 3)));

        editor.api.lists.split();

        expect(editor.stored()?.[0]?.type).not.toBe('bulletList');
    });
});

describe('turning a styled item into a text style without the legacy limits', () => {
    it('lifts a plain item out of its list', () => {
        const editor = editorWith(shipped(...LIST_PLUGINS, 'text-style'), [
            bulletsOf(itemWith(paragraph(text('item')))),
        ]);
        editor.caretAfter('item');

        editor.api.blocks.setType('textStyle', { style: 'heading2' });

        expect(editor.stored()).toEqual([styled('heading2', 'item')]);
    });
});

describe('the legacy limits without a text-style plugin', () => {
    it('still builds an editor with lists', () => {
        const limited = withLegacyRichTextLimits(shipped(...LIST_PLUGINS));
        const blocks = [bulletsOf(itemWith(paragraph(text('one'))))];
        const editor = editorWith(limited, blocks);

        expect(editor.editor.handle.document().blocks).toEqual(blocks);
    });
});

describe('the default editor', () => {
    it('turns a heading in a list toggle into a paragraph item, never a text style in an item', () => {
        const editor = editorWith(shipped(...LIST_PLUGINS, 'text-style'), [styled('heading3', 'Head')]);
        editor.caretAfter('Head');

        editor.api.lists.toggle('bulletList');

        expect(editor.stored()).toEqual([bulletsOf(itemWith(paragraph(text('Head'))))]);
        expect(JSON.stringify(editor.stored())).not.toContain('textStyle');
    });
});
