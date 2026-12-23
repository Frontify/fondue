/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { TextSelection } from 'prosemirror-state';
import { type EditorView } from 'prosemirror-view';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';

import { PARAGRAPH, type RteBlockNode, type RteInlineNode, type ToolbarItemProps } from '#/core';
import { convertLegacyRichText } from '#/legacy/convertLegacyRichText';
import { toLegacyRichText } from '#/legacy/toLegacyRichText';
import { columnBreakPlugin } from '#/plugins';
import { withLegacyRichTextLimits } from '#/withLegacyRichTextLimits';

import { destroyEditors, editorWith, paragraph, shipped, text } from '../testing/testEditor';

/**
 * A text style inside a list or check item, under the legacy limits, which allow one; the default editor keeps
 * its lists without it.
 */

const LIST_PLUGINS = ['bullet-list', 'numbered-list', 'check-list'];
const legacy = withLegacyRichTextLimits(shipped(...LIST_PLUGINS, 'text-style', 'history', 'align'));
const legacyWithReset = withLegacyRichTextLimits(
    shipped(...LIST_PLUGINS, 'text-style', 'history', 'align', 'reset-formatting'),
);
const legacyWithColumnBreak = withLegacyRichTextLimits([
    ...shipped(...LIST_PLUGINS, 'text-style'),
    columnBreakPlugin(),
]);
const RESET_LABEL = 'Reset formatting';

type ResetCase = {
    name: string;
    blocks: RteBlockNode[];
    /** The first and last text the selection runs from and to. */
    select: [first: string, last: string];
    reset: RteBlockNode[];
};

declare global {
    // eslint-disable-next-line no-var
    var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const styledWith = (style: string, children: RteInlineNode[]): RteBlockNode =>
    ({ type: 'textStyle', style, children }) as RteBlockNode;

const styled = (style: string, label: string): RteBlockNode => styledWith(style, [{ text: label }]);

const itemWith = (...children: RteBlockNode[]): RteBlockNode => ({ type: 'listItem', children }) as RteBlockNode;

const bulletsOf = (...items: RteBlockNode[]): RteBlockNode => ({ type: 'bulletList', children: items }) as RteBlockNode;

const checkItemWith = (...children: RteBlockNode[]): RteBlockNode =>
    ({ type: 'checkItem', checked: false, children }) as RteBlockNode;

const tickedItemWith = (...children: RteBlockNode[]): RteBlockNode =>
    ({ type: 'checkItem', checked: true, children }) as RteBlockNode;

const checksOf = (...items: RteBlockNode[]): RteBlockNode => ({ type: 'checkList', children: items }) as RteBlockNode;

const numbersOf = (...items: RteBlockNode[]): RteBlockNode =>
    ({ type: 'numberedList', children: items }) as RteBlockNode;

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

    it('takes a plain item out of its list when "Text" is chosen', () => {
        const editor = editorWith(legacy, [bulletsOf(itemWith(paragraph(text('item'))))]);
        editor.caretAfter('item');

        expect(editor.api.blocks.canSetType(PARAGRAPH)).toBeTruthy();
        editor.api.blocks.setType(PARAGRAPH);

        expect(editor.stored()).toEqual([paragraph(text('item'))]);
    });

    it('keeps a styled and a plain item in their list as paragraphs when "Text" is chosen on both', () => {
        const editor = editorWith(legacy, [
            bulletsOf(itemWith(styled('heading3', 'Head')), itemWith(paragraph(text('item')))),
        ]);
        editor.selectBetween('Head', 'item');

        editor.api.blocks.setType(PARAGRAPH);

        expect(editor.stored()).toEqual([
            bulletsOf(itemWith(paragraph(text('Head'))), itemWith(paragraph(text('item')))),
        ]);
    });

    it('continues the style on Enter at the end of a styled item', () => {
        const editor = editorWith(legacy, [bulletsOf(itemWith(styled('heading3', 'Head')))]);
        editor.caretAfter('Head');

        editor.api.lists.split();

        expect(editor.stored()).toEqual([
            bulletsOf(itemWith(styled('heading3', 'Head')), itemWith(styledWith('heading3', []))),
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
        const editor = editorWith(legacy, [bulletsOf(itemWith(styledWith('heading3', [])))]);
        // Document start, the list, the item, then the empty block's content start.
        editor.view.dispatch(editor.view.state.tr.setSelection(TextSelection.create(editor.view.state.doc, 3)));

        editor.api.lists.split();

        expect(editor.stored()).toEqual([{ type: 'textStyle', style: 'heading3', children: [] }]);
    });

    it.each([
        { name: 'bullet list', listOf: bulletsOf, itemOf: itemWith },
        { name: 'check list', listOf: checksOf, itemOf: tickedItemWith },
        { name: 'numbered list', listOf: numbersOf, itemOf: itemWith },
    ])(
        "splits a $name for a column break after the styled item with the caret and keeps the item's text style",
        ({ listOf, itemOf }) => {
            const head = itemOf(styled('heading3', 'Head'));
            const one = itemOf(paragraph(text('one')));
            const two = itemOf(paragraph(text('two')));
            const editor = editorWith(legacyWithColumnBreak, [listOf(head, one, two), paragraph(text('tail'))]);
            editor.caretAfter('He');

            editor.api.blocks.insertAfter('columnBreak');

            const split = [listOf(head), { type: 'columnBreak' }, listOf(one, two), paragraph(text('tail'))];
            expect(editor.stored()).toEqual(split);

            const written = toLegacyRichText({ version: 1, blocks: split }, { columns: 2 });
            expect(written.outcome).toBe('exact');
            expect(written).toHaveProperty('diagnostics', []);

            if (written.outcome === 'not-reversible') {
                throw new Error('The document has no legacy tree');
            }

            const read = convertLegacyRichText(JSON.stringify(written.value), { columns: 2 });
            expect(read.document?.blocks).toEqual(split);
        },
    );
});

/** Clicks the button the reset-formatting plugin draws, against this editor's control API. */
const pressReset = (editor: ReturnType<typeof editorWith>): void => {
    const [plugin] = shipped('reset-formatting');
    const entry = plugin?.toolbar?.[0];
    if (entry === undefined || !('render' in entry) || entry.render === undefined) {
        throw new Error('the reset formatting plugin draws no button');
    }
    const Button = entry.render;
    const container = window.document.createElement('div');
    window.document.body.append(container);
    const root = createRoot(container);
    const props: ToolbarItemProps = {
        api: editor.api,
        label: RESET_LABEL,
        selection: editor.api.selection.get(),
        selectedNode: null,
        isActive: false,
        toggle: () => {},
        openEditor: () => {},
    };
    act(() => root.render(<Button {...props} />));

    act(() => container.querySelector<HTMLButtonElement>(`button[aria-label="${RESET_LABEL}"]`)?.click());

    act(() => root.unmount());
};

describe('Reset formatting under the legacy limits', () => {
    const plain = () => itemWith(paragraph(text('item')));
    const headed = () => itemWith(styled('heading3', 'Head'));
    const cases: ResetCase[] = [
        {
            name: 'a plain item',
            blocks: [bulletsOf(plain())],
            select: ['item', 'item'],
            reset: [paragraph(text('item'))],
        },
        {
            name: 'a styled item',
            blocks: [bulletsOf(headed())],
            select: ['Head', 'Head'],
            reset: [paragraph(text('Head'))],
        },
        {
            name: 'a styled and a plain item',
            blocks: [bulletsOf(headed(), plain())],
            select: ['Head', 'item'],
            reset: [paragraph(text('Head')), paragraph(text('item'))],
        },
        {
            name: 'an item and a top-level paragraph',
            blocks: [bulletsOf(headed()), paragraph(text('tail'))],
            select: ['Head', 'tail'],
            reset: [paragraph(text('Head')), paragraph(text('tail'))],
        },
    ];

    it.each(cases)('leaves $name as top-level paragraphs, which one undo restores', ({ blocks, select, reset }) => {
        const editor = editorWith(legacyWithReset, blocks);
        editor.selectBetween(...select);

        pressReset(editor);

        expect(editor.stored()).toEqual(reset);
        act(() => editor.api.history.undo());
        expect(editor.editor.handle.document().blocks).toEqual(blocks);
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

const press = (view: EditorView, key: string, init: KeyboardEventInit = {}): boolean => {
    const event = new KeyboardEvent('keydown', { key, ...init });
    // happy-dom answers `getModifierState('AltGraph')` with `altKey`; browsers answer with `modifierAltGraph`.
    const getModifierState = event.getModifierState.bind(event);
    event.getModifierState = (modifier) =>
        modifier === 'AltGraph' ? init.modifierAltGraph === true : getModifierState(modifier);
    return view.someProp('handleKeyDown', (handle) => handle(view, event)) === true;
};

const mod: KeyboardEventInit = /Mac|iP(hone|[oa]d)/.test(navigator.platform) ? { metaKey: true } : { ctrlKey: true };

const headed = (label: string): RteBlockNode => styled('heading3', label);

describe('a styled item across list kinds and keys', () => {
    it('keeps the style when the list becomes a check list', () => {
        const editor = editorWith(legacy, [bulletsOf(itemWith(headed('Head')))]);
        editor.caretAfter('Head');

        editor.api.lists.toggle('checkList');

        expect(editor.stored()).toEqual([checksOf(checkItemWith(headed('Head')))]);
    });

    it('keeps the style when the list becomes a numbered list', () => {
        const editor = editorWith(legacy, [bulletsOf(itemWith(headed('Head')))]);
        editor.caretAfter('Head');

        editor.api.lists.toggle('numberedList');

        expect(editor.stored()).toEqual([
            { type: 'numberedList', children: [itemWith(headed('Head'))] } as RteBlockNode,
        ]);
    });

    it('leaves the styled text at the top level when the list is toggled off', () => {
        const editor = editorWith(legacy, [bulletsOf(itemWith(headed('Head')))]);
        editor.caretAfter('Head');

        editor.api.lists.toggle('bulletList');

        expect(editor.stored()).toEqual([headed('Head')]);
    });

    it('leaves the styled text at the top level on unwrapAll', () => {
        const editor = editorWith(legacy, [bulletsOf(itemWith(headed('Head')))]);
        editor.caretAfter('Head');

        editor.api.lists.unwrapAll();

        expect(editor.stored()).toEqual([headed('Head')]);
    });

    it('outdents a styled item on Backspace at its start and keeps the style', () => {
        const editor = editorWith(legacy, [bulletsOf(itemWith(paragraph(text('item'))), itemWith(headed('Head')))]);
        editor.caretBefore('Head');

        expect(press(editor.view, 'Backspace')).toBe(true);

        expect(editor.stored()).toEqual([bulletsOf(itemWith(paragraph(text('item')))), headed('Head')]);
    });

    it('nests a styled item on Tab and lifts it back on Shift-Tab', () => {
        const original = [bulletsOf(itemWith(paragraph(text('item'))), itemWith(headed('Head')))];
        const editor = editorWith(legacy, original);
        editor.caretAfter('Head');

        press(editor.view, 'Tab');
        expect(editor.stored()).toEqual([
            bulletsOf(itemWith(paragraph(text('item')), bulletsOf(itemWith(headed('Head'))))),
        ]);

        press(editor.view, 'Tab', { shiftKey: true });
        expect(editor.stored()).toEqual(original);
    });

    it('restores the document in one undo step after a turn-into', () => {
        const original = [bulletsOf(itemWith(paragraph(text('item'))))];
        const editor = editorWith(legacy, original);
        editor.caretAfter('item');

        editor.api.blocks.setType('textStyle', { style: 'heading2' });
        editor.api.history.undo();

        expect(editor.editor.handle.document().blocks).toEqual(original);
    });

    it('keeps the checked value when a checked check item is turned into a heading in place', () => {
        const checked = { type: 'checkItem', checked: true, children: [paragraph(text('done'))] } as RteBlockNode;
        const editor = editorWith(legacy, [checksOf(checked)]);
        editor.caretAfter('done');

        editor.api.blocks.setType('textStyle', { style: 'heading2' });

        expect(editor.stored()).toEqual([
            checksOf({ type: 'checkItem', checked: true, children: [styled('heading2', 'done')] } as RteBlockNode),
        ]);
    });

    it('keeps a plain item in its list when the heading hotkey styles it in place', () => {
        const editor = editorWith(legacy, [bulletsOf(itemWith(paragraph(text('item'))))]);
        editor.caretAfter('item');

        expect(press(editor.view, '2', { ...mod, altKey: true })).toBe(true);

        expect(editor.stored()).toEqual([bulletsOf(itemWith(styled('heading2', 'item')))]);
    });

    it('lifts a plain item out of its list on the heading hotkey without the legacy limits', () => {
        const editor = editorWith(shipped(...LIST_PLUGINS, 'text-style'), [
            bulletsOf(itemWith(paragraph(text('item')))),
        ]);
        editor.caretAfter('item');

        expect(press(editor.view, '2', { ...mod, altKey: true })).toBe(true);

        expect(editor.stored()).toEqual([styled('heading2', 'item')]);
    });
});

describe('Enter in a styled item, more cases', () => {
    it('keeps the style and align of the empty item above on Enter at the start of an aligned item', () => {
        const aligned = { ...styled('heading3', 'Head'), align: 'center' };
        const editor = editorWith(legacy, [bulletsOf(itemWith(aligned))]);
        editor.caretBefore('Head');

        editor.api.lists.split();

        expect(editor.stored()).toEqual([
            bulletsOf(
                itemWith({ type: 'paragraph', align: 'center', children: [] } as RteBlockNode),
                itemWith(aligned),
            ),
        ]);
    });

    it('keeps the style on Enter from mid-text to the end of a styled item', () => {
        const editor = editorWith(legacy, [bulletsOf(itemWith(headed('Head')))]);
        editor.select('ad');

        editor.api.lists.split();

        expect(editor.stored()).toEqual([bulletsOf(itemWith(headed('He')), itemWith(styledWith('heading3', [])))]);
    });

    it('leaves a plain empty paragraph above when a styled block after a paragraph is split at its start', () => {
        const editor = editorWith(legacy, [bulletsOf(itemWith(paragraph(text('x')), headed('Head')))]);
        editor.caretBefore('Head');

        editor.api.lists.split();

        expect(editor.stored()).toEqual([
            bulletsOf(itemWith(paragraph(text('x')), paragraph()), itemWith(headed('Head'))),
        ]);
    });
});
