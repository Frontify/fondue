/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { afterEach, describe, expect, it } from 'vitest';

import { type RteBlockNode } from '#/core';
import { destroyEditors, editorWith, paragraph, shipped, text } from '#/editor/engines/prosemirror/testing/testEditor';

import { parseMarkdown } from '../codecs';
import { convertLegacyRichText, toLegacyRichText, withLegacyRichTextLimits } from '../index';

/**
 * A text style in a list or check item, written to the legacy format and read back, for each way the editor makes one.
 * Each test checks the editor's output as it is today, then that it writes and reads back unchanged.
 */

const LIST_PLUGINS = ['bullet-list', 'numbered-list', 'check-list'];
const plugins = withLegacyRichTextLimits(shipped(...LIST_PLUGINS, 'text-style', 'history', 'align'));
const HEADING_HOTKEY = 'Mod-Alt-3';
const shippedWithBold = withLegacyRichTextLimits(shipped(...LIST_PLUGINS, 'text-style', 'history', 'bold'));

const styled = (style: string, label: string): RteBlockNode =>
    ({ type: 'textStyle', style, children: [{ text: label }] }) as RteBlockNode;

const styledEmpty = (style: string): RteBlockNode => ({ type: 'textStyle', style, children: [] }) as RteBlockNode;

const itemWith = (...children: RteBlockNode[]): RteBlockNode => ({ type: 'listItem', children }) as RteBlockNode;

const bulletsOf = (...items: RteBlockNode[]): RteBlockNode => ({ type: 'bulletList', children: items }) as RteBlockNode;

const numberedOf = (...items: RteBlockNode[]): RteBlockNode =>
    ({ type: 'numberedList', children: items }) as RteBlockNode;

const checkItemWith = (...children: RteBlockNode[]): RteBlockNode =>
    ({ type: 'checkItem', checked: false, children }) as RteBlockNode;

/** The reader leaves `checked` out of an unchecked item. */
const checkItemAsRead = (...children: RteBlockNode[]): RteBlockNode =>
    ({ type: 'checkItem', children }) as RteBlockNode;

const checksOf = (...items: RteBlockNode[]): RteBlockNode => ({ type: 'checkList', children: items }) as RteBlockNode;

/** The blocks the editor reported after the change; a change that reports none fails the test. */
const changedBlocks = (editor: ReturnType<typeof editorWith>): RteBlockNode[] => {
    const blocks = editor.stored();
    if (blocks === null) {
        throw new Error('the editor reported no change');
    }

    return blocks;
};

const expectRoundTrip = (blocks: RteBlockNode[], readBlocks: RteBlockNode[] = blocks): void => {
    const written = toLegacyRichText({ version: 1, blocks });
    if (written.outcome !== 'exact') {
        return expect.fail(`the write is ${written.outcome}: ${JSON.stringify(written.diagnostics)}`);
    }

    const read = convertLegacyRichText(JSON.stringify(written.value));
    if (read.outcome !== 'exact') {
        return expect.fail(`the read is ${read.outcome}: ${JSON.stringify(read.diagnostics)}`);
    }

    expect(read.document.blocks).toEqual(readBlocks);
    expect(toLegacyRichText(read.document)).toStrictEqual(written);
};

afterEach(destroyEditors);

describe('a text style in a list or check item, written and read back', () => {
    it('round-trips a heading set on a bullet item by the block type command', () => {
        const editor = editorWith(plugins, [bulletsOf(itemWith(paragraph(text('item'))))]);
        editor.caretAfter('item');

        editor.api.blocks.setType('textStyle', { style: 'heading2' });

        expect(changedBlocks(editor)).toEqual([bulletsOf(itemWith(styled('heading2', 'item')))]);
        expectRoundTrip(changedBlocks(editor));
    });

    it('round-trips a heading set on a check item by the block type command', () => {
        const editor = editorWith(plugins, [checksOf(checkItemWith(paragraph(text('task'))))]);
        editor.caretAfter('task');

        editor.api.blocks.setType('textStyle', { style: 'heading2' });

        expect(changedBlocks(editor)).toEqual([checksOf(checkItemWith(styled('heading2', 'task')))]);
        expectRoundTrip(changedBlocks(editor), [checksOf(checkItemAsRead(styled('heading2', 'task')))]);
    });

    it('round-trips a heading set on a bullet item by the Mod-Alt heading hotkey', () => {
        const editor = editorWith(plugins, [bulletsOf(itemWith(paragraph(text('item'))))]);
        editor.caretAfter('item');
        const [textStylePlugin] = shipped('text-style');

        textStylePlugin?.hotkeys?.[HEADING_HOTKEY]?.run(editor.api);

        expect(changedBlocks(editor)).toEqual([bulletsOf(itemWith(styled('heading3', 'item')))]);
        expectRoundTrip(changedBlocks(editor));
    });

    it('round-trips the empty item that Enter at the end of a styled item makes', () => {
        const editor = editorWith(plugins, [bulletsOf(itemWith(styled('heading3', 'Head')))]);
        editor.caretAfter('Head');

        editor.api.lists.split();

        expect(changedBlocks(editor)).toEqual([
            bulletsOf(itemWith(styled('heading3', 'Head')), itemWith(styledEmpty('heading3'))),
        ]);
        expectRoundTrip(changedBlocks(editor));
    });

    it('round-trips the text typed after Enter at the end of a styled item', () => {
        const editor = editorWith(plugins, [bulletsOf(itemWith(styled('heading3', 'Head')))]);
        editor.caretAfter('Head');
        editor.api.lists.split();

        editor.type('Next');

        expect(changedBlocks(editor)).toEqual([
            bulletsOf(itemWith(styled('heading3', 'Head')), itemWith(styled('heading3', 'Next'))),
        ]);
        expectRoundTrip(changedBlocks(editor));
    });

    it('round-trips the two halves of a styled item that Enter splits in the middle', () => {
        const editor = editorWith(plugins, [bulletsOf(itemWith(styled('heading3', 'Head')))]);
        editor.caretAfter('He');

        editor.api.lists.split();

        expect(changedBlocks(editor)).toEqual([
            bulletsOf(itemWith(styled('heading3', 'He')), itemWith(styled('heading3', 'ad'))),
        ]);
        expectRoundTrip(changedBlocks(editor));
    });

    it('round-trips a top-level heading turned into a bullet list', () => {
        const editor = editorWith(plugins, [styled('heading1', 'Note')]);
        editor.caretAfter('No');

        editor.api.lists.toggle('bulletList');

        expect(changedBlocks(editor)).toEqual([bulletsOf(itemWith(styled('heading1', 'Note')))]);
        expectRoundTrip(changedBlocks(editor));
    });

    it('round-trips a top-level heading turned into a numbered list', () => {
        const editor = editorWith(plugins, [styled('heading1', 'Note')]);
        editor.caretAfter('No');

        editor.api.lists.toggle('numberedList');

        expect(changedBlocks(editor)).toEqual([numberedOf(itemWith(styled('heading1', 'Note')))]);
        expectRoundTrip(changedBlocks(editor));
    });

    it('round-trips a top-level heading turned into a check list', () => {
        const editor = editorWith(plugins, [styled('heading1', 'Note')]);
        editor.caretAfter('No');

        editor.api.lists.toggle('checkList');

        expect(changedBlocks(editor)).toEqual([checksOf(checkItemWith(styled('heading1', 'Note')))]);
        expectRoundTrip(changedBlocks(editor), [checksOf(checkItemAsRead(styled('heading1', 'Note')))]);
    });

    it('round-trips a styled bullet item whose list is switched to a numbered list', () => {
        const editor = editorWith(plugins, [bulletsOf(itemWith(styled('heading2', 'Head')))]);
        editor.caretAfter('He');

        editor.api.lists.toggle('numberedList');

        expect(changedBlocks(editor)).toEqual([numberedOf(itemWith(styled('heading2', 'Head')))]);
        expectRoundTrip(changedBlocks(editor));
    });

    it('round-trips a styled item nested under the item above by Tab', () => {
        const editor = editorWith(plugins, [
            bulletsOf(itemWith(paragraph(text('one'))), itemWith(styled('heading2', 'two'))),
        ]);
        editor.caretAfter('tw');

        editor.api.lists.indent();

        expect(changedBlocks(editor)).toEqual([
            bulletsOf(itemWith(paragraph(text('one')), bulletsOf(itemWith(styled('heading2', 'two'))))),
        ]);
        expectRoundTrip(changedBlocks(editor));
    });

    it('round-trips a heading made by typing "# " at the start of a bullet item', () => {
        const editor = editorWith(plugins, [bulletsOf(itemWith(paragraph(text('x'))))]);
        editor.caretBefore('x');

        editor.type('# ');

        expect(changedBlocks(editor)).toEqual([bulletsOf(itemWith(styled('heading1', 'x')))]);
        expectRoundTrip(changedBlocks(editor));
    });

    it('round-trips a heading pasted as HTML inside a list item', () => {
        const editor = editorWith(plugins, [paragraph()]);

        editor.pasteHTML('<ul><li><h2>x</h2></li></ul>');

        expect(changedBlocks(editor)).toEqual([bulletsOf(itemWith(styled('heading2', 'x')))]);
        expectRoundTrip(changedBlocks(editor));
    });

    it('round-trips a heading parsed from Markdown as a list item', () => {
        const { blocks } = parseMarkdown('- # x', { plugins });

        expect(blocks).toEqual([bulletsOf(itemWith(styled('heading1', 'x')))]);
        expectRoundTrip(blocks);
    });

    it('round-trips "Text" on an item made from a legacy heading whose text stored the style', () => {
        const read = convertLegacyRichText(
            JSON.stringify([{ type: 'heading1', children: [{ text: 'Note', textStyle: 'heading1' }] }]),
        );
        if (read.outcome !== 'exact') {
            return expect.fail(`the read is ${read.outcome}: ${JSON.stringify(read.diagnostics)}`);
        }
        const editor = editorWith(plugins, read.document.blocks);
        editor.caretAfter('No');
        editor.api.lists.toggle('bulletList');

        editor.api.blocks.setType('paragraph');

        expect(changedBlocks(editor)).toEqual([bulletsOf(itemWith(paragraph(text('Note'))))]);
        expectRoundTrip(changedBlocks(editor));
    });

    it('round-trips "Text" on a legacy heading whose text stored the style, made into a list after', () => {
        const editor = editorWith(plugins, [
            {
                type: 'textStyle',
                style: 'heading1',
                children: [{ text: 'Note', textStyle: 'heading1' }],
            } as RteBlockNode,
        ]);
        editor.caretAfter('No');
        editor.api.blocks.setType('paragraph');

        editor.api.lists.toggle('bulletList');

        expect(changedBlocks(editor)).toEqual([bulletsOf(itemWith(paragraph(text('Note'))))]);
        expectRoundTrip(changedBlocks(editor));
    });

    it('keeps the style the text stored when "Text" is chosen outside the legacy limits', () => {
        const editor = editorWith(shipped(...LIST_PLUGINS, 'text-style'), [
            {
                type: 'textStyle',
                style: 'heading1',
                children: [{ text: 'Note', textStyle: 'heading1' }],
            } as RteBlockNode,
        ]);
        editor.caretAfter('No');

        editor.api.blocks.setType('paragraph');

        expect(changedBlocks(editor)).toEqual([paragraph(text('Note', { textStyle: 'heading1' }))]);
    });
});

describe('a style the text of an item stored, when the type is set in place', () => {
    const stored = [
        bulletsOf(
            itemWith({
                type: 'textStyle',
                style: 'heading1',
                children: [
                    { text: 'No', textStyle: 'heading1', glow: 'soft' },
                    { text: 'te', textStyle: 'heading1', bold: true },
                ],
            } as RteBlockNode),
        ),
    ];

    it('leaves every text of the block, and the other stored keys stay', () => {
        const editor = editorWith(shippedWithBold, stored);
        editor.caretAfter('N');

        editor.api.blocks.setType('paragraph');

        expect(changedBlocks(editor)).toStrictEqual([
            bulletsOf(itemWith(paragraph({ text: 'No', glow: 'soft' }, { text: 'te', bold: true }))),
        ]);
    });

    it('comes back with one undo', () => {
        const editor = editorWith(shippedWithBold, stored);
        editor.caretAfter('N');
        editor.api.blocks.setType('paragraph');

        editor.api.history.undo();

        expect(editor.editor.handle.document().blocks).toEqual(stored);
    });
});
