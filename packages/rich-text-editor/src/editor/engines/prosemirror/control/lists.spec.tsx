/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { undo } from 'prosemirror-history';
import { AllSelection, NodeSelection } from 'prosemirror-state';
import { afterEach, describe, expect, it } from 'vitest';

import { defineBlock, defineContent, definePlugin, PARAGRAPH, type RteBlockNode, type RtePlugin } from '#/core';
import { tablePlugin } from '#/plugins';

import {
    destroyEditors,
    editorWith,
    paragraph,
    preformattedPlugin,
    shipped,
    tagPlugin,
    text,
} from '../testing/testEditor';

/**
 * The list commands, checked by the document they leave behind: wrapping,
 * unwrapping and converting, nesting, splitting, and flattening.
 */

const plugins = shipped('bullet-list', 'numbered-list', 'check-list');

const item = (...children: RteBlockNode[]): RteBlockNode => ({ type: 'listItem', children }) as RteBlockNode;
const list = (type: string, ...items: RteBlockNode[]): RteBlockNode => ({ type, children: items }) as RteBlockNode;
const numbered = (start: number, ...texts: string[]): RteBlockNode =>
    ({ ...list('numberedList', ...texts.map((value) => item(paragraph(text(value))))), start }) as RteBlockNode;
const bullets = (...texts: string[]): RteBlockNode =>
    list('bulletList', ...texts.map((value) => item(paragraph(text(value)))));

/** Two list types sharing the item type `row`, so one converts into the other in place. */
const listsPlugin: RtePlugin = definePlugin({
    id: 'test-lists',
    content: defineContent({
        blocks: {
            dotList: defineBlock({
                content: { items: 'row' },
                toHtml: () => ({ tag: 'ul', children: true }),
                parse: [{ tag: 'ul' }],
            }),
            stepList: defineBlock({
                content: { items: 'row' },
                toHtml: () => ({ tag: 'ol', children: true }),
                parse: [{ tag: 'ol' }],
            }),
            row: defineBlock({
                content: { blocks: [PARAGRAPH] },
                toHtml: () => ({ tag: 'li', children: true }),
                parse: [{ tag: 'li' }],
            }),
        },
    }),
});

const rows = (type: string, ...texts: string[]) => ({
    type,
    children: texts.map((value) => ({ type: 'row', children: [paragraph(text(value))] })),
});
const dots = (...texts: string[]) => rows('dotList', ...texts);
const steps = (...texts: string[]) => rows('stepList', ...texts);

afterEach(destroyEditors);

describe('toggling a list', () => {
    it('wraps the paragraph at the caret', () => {
        const editor = editorWith(plugins, [paragraph(text('one'))]);
        editor.caretAfter('on');

        editor.api.lists.toggle('bulletList');

        expect(editor.stored()).toEqual([bullets('one')]);
    });

    it('wraps every paragraph a range touches, one item each', () => {
        const editor = editorWith(plugins, [paragraph(text('one')), paragraph(text('two'))]);
        editor.selectBetween('one', 'two');

        editor.api.lists.toggle('numberedList');

        expect(editor.stored()).toEqual([
            list('numberedList', item(paragraph(text('one'))), item(paragraph(text('two')))),
        ]);
    });

    it('turns a styled block into a bullet list item holding a paragraph, and one undo restores the block', () => {
        const styledBlock = { type: 'textStyle', style: 'heading1', children: [text('Note')] };
        const editor = editorWith([...shipped('history', 'text-style'), ...plugins], [styledBlock]);
        editor.caretAfter('No');

        editor.api.lists.toggle('bulletList');

        expect(editor.stored()).toEqual([bullets('Note')]);

        undo(editor.view.state, editor.view.dispatch);

        expect(editor.stored()).toEqual([styledBlock]);
    });

    it('leaves a code block as it is, because paragraphs would lose its whitespace', () => {
        const codeBlock = { type: 'preformatted', children: [text('a  b\nc')] };
        const editor = editorWith([preformattedPlugin, ...plugins], [codeBlock]);
        editor.caretAfter('a  ');

        editor.api.lists.toggle('bulletList');

        expect(editor.onDocChange).not.toHaveBeenCalled();
    });

    it('turns a quote into a bullet list item holding a paragraph with its text', () => {
        const editor = editorWith([...shipped('quote'), ...plugins], [{ type: 'quote', children: [text('Said')] }]);
        editor.caretAfter('Sa');

        editor.api.lists.toggle('bulletList');

        expect(editor.stored()).toEqual([bullets('Said')]);
    });

    it('unwraps the item when the list is already of that type', () => {
        const editor = editorWith(plugins, [bullets('one')]);
        editor.caretAfter('on');

        editor.api.lists.toggle('bulletList');

        expect(editor.stored()).toEqual([paragraph(text('one'))]);
    });

    it('converts a bullet list into a numbered one in place, every item kept', () => {
        const editor = editorWith(plugins, [bullets('one', 'two')]);
        editor.caretAfter('tw');

        editor.api.lists.toggle('numberedList');

        expect(editor.stored()).toEqual([
            list('numberedList', item(paragraph(text('one'))), item(paragraph(text('two')))),
        ]);
    });

    it('converts a bullet list into a check list, its items unchecked', () => {
        const editor = editorWith(plugins, [bullets('one')]);
        editor.caretAfter('on');

        editor.api.lists.toggle('checkList');

        expect(editor.stored()).toEqual([
            list('checkList', {
                type: 'checkItem',
                checked: false,
                children: [paragraph(text('one'))],
            } as RteBlockNode),
        ]);
    });

    it('converts a check list into a bullet list', () => {
        const editor = editorWith(plugins, [
            list('checkList', {
                type: 'checkItem',
                checked: true,
                children: [paragraph(text('done'))],
            } as RteBlockNode),
        ]);
        editor.caretAfter('do');

        editor.api.lists.toggle('bulletList');

        expect(editor.stored()).toEqual([bullets('done')]);
    });

    it('converts only the innermost list around the caret', () => {
        const editor = editorWith(plugins, [
            list('bulletList', item(paragraph(text('outer')), list('numberedList', item(paragraph(text('inner')))))),
        ]);
        editor.caretAfter('inn');

        editor.api.lists.toggle('bulletList');

        expect(editor.stored()).toEqual([list('bulletList', item(paragraph(text('outer')), bullets('inner')))]);
    });

    it('keeps the caret where it was when a converted list joins the one after it', () => {
        const editor = editorWith([listsPlugin], [dots('one'), steps('two')]);
        editor.caretAfter('on');

        editor.api.lists.toggle('stepList');

        const { $from } = editor.view.state.selection;
        expect([$from.parent.textContent, $from.parentOffset]).toEqual(['one', 2]);
    });

    it('keeps a selected block selected when its list is converted', () => {
        const editor = editorWith([listsPlugin], [dots('one')]);
        let paragraphAt = -1;
        editor.view.state.doc.descendants((node, pos) => {
            if (node.type.name === 'paragraph' && paragraphAt === -1) {
                paragraphAt = pos;
            }
        });
        editor.view.dispatch(
            editor.view.state.tr.setSelection(NodeSelection.create(editor.view.state.doc, paragraphAt)),
        );

        editor.api.lists.toggle('stepList');

        expect(editor.view.state.selection instanceof NodeSelection).toBe(true);
    });

    it('joins the list with the lists of its type on both sides when a paragraph between is wrapped', () => {
        const editor = editorWith([listsPlugin], [steps('one'), paragraph(text('two')), steps('three')]);
        editor.caretAfter('tw');

        editor.api.lists.toggle('stepList');

        expect(editor.stored()).toEqual([steps('one', 'two', 'three')]);
    });

    it('joins a converted list with a neighbour of the new type', () => {
        const editor = editorWith([listsPlugin], [steps('one'), dots('two')]);
        editor.caretAfter('tw');

        editor.api.lists.toggle('stepList');

        expect(editor.stored()).toEqual([steps('one', 'two')]);
    });

    it('does not join a list with a neighbour of another type', () => {
        const editor = editorWith([listsPlugin], [dots('one'), paragraph(text('two'))]);
        editor.caretAfter('tw');

        editor.api.lists.toggle('stepList');

        expect(editor.stored()).toEqual([dots('one'), steps('two')]);
    });

    it('joins a converted list with neighbours of the new type on both sides', () => {
        const editor = editorWith([listsPlugin], [steps('one'), dots('two'), steps('three')]);
        editor.caretAfter('tw');

        editor.api.lists.toggle('stepList');

        expect(editor.stored()).toEqual([steps('one', 'two', 'three')]);
    });

    describe('with a range, Select All or a selected node', () => {
        const tag = { type: 'tag', name: 'Ada' };

        it('unwraps a list that Select All covers', () => {
            const editor = editorWith(plugins, [bullets('one', 'two')]);
            editor.selectAll();

            editor.api.lists.toggle('bulletList');

            expect(editor.stored()).toEqual([paragraph(text('one')), paragraph(text('two'))]);
        });

        it('joins a paragraph above a list into it when Select All covers both, without nesting the list', () => {
            const editor = editorWith(plugins, [paragraph(text('before')), bullets('one')]);
            editor.selectAll();

            editor.api.lists.toggle('bulletList');

            expect(editor.stored()).toEqual([bullets('before', 'one')]);
        });

        it('joins a paragraph above a list into it when a range runs from the paragraph into the list', () => {
            const editor = editorWith(plugins, [paragraph(text('before')), bullets('one')]);
            editor.selectBetween('before', 'one');

            editor.api.lists.toggle('bulletList');

            expect(editor.stored()).toEqual([bullets('before', 'one')]);
        });

        it('converts a list of another type in place and joins it with the paragraph above', () => {
            const editor = editorWith(plugins, [paragraph(text('a')), numbered(1, 'b')]);
            editor.selectAll();

            editor.api.lists.toggle('bulletList');

            expect(editor.stored()).toEqual([bullets('a', 'b')]);
        });

        it('lifts one level of a list holding a nested list, never nesting a list in a new one', () => {
            const editor = editorWith(plugins, [list('bulletList', item(paragraph(text('one')), bullets('nested')))]);
            editor.selectAll();

            editor.api.lists.toggle('bulletList');

            expect(editor.stored()).toEqual([paragraph(text('one')), bullets('nested')]);
        });

        it('joins every paragraph above a list into it', () => {
            const editor = editorWith(plugins, [paragraph(text('a')), paragraph(text('b')), bullets('c')]);
            editor.selectAll();

            editor.api.lists.toggle('bulletList');

            expect(editor.stored()).toEqual([bullets('a', 'b', 'c')]);
        });

        it('unwraps a selected list node', () => {
            const editor = editorWith(plugins, [bullets('one')]);
            editor.selectEnclosing('one', 'bulletList');

            editor.api.lists.toggle('bulletList');

            expect(editor.stored()).toEqual([paragraph(text('one'))]);
        });

        it('joins a styled block above a paragraph into one list', () => {
            const styledBlock = { type: 'textStyle', style: 'heading1', children: [text('Note')] };
            const editor = editorWith([...shipped('text-style'), ...plugins], [styledBlock, paragraph(text('two'))]);
            editor.selectAll();

            editor.api.lists.toggle('bulletList');

            expect(editor.stored()).toEqual([bullets('Note', 'two')]);
        });

        it('changes nothing when one block of the selection cannot become an item', () => {
            const codeBlock = { type: 'preformatted', children: [text('code')] };
            const editor = editorWith(
                [preformattedPlugin, ...plugins],
                [paragraph(text('a')), codeBlock, paragraph(text('c'))],
            );
            editor.selectAll();

            editor.api.lists.toggle('bulletList');

            expect(editor.onDocChange).not.toHaveBeenCalled();
        });

        it('leaves a divider between lists untouched when Select All unwraps them', () => {
            const editor = editorWith(
                [...shipped('horizontal-rule'), ...plugins],
                [bullets('a'), { type: 'divider' }, bullets('b')],
            );
            editor.selectAll();

            editor.api.lists.toggle('bulletList');

            expect(editor.stored()).toEqual([paragraph(text('a')), { type: 'divider' }, paragraph(text('b'))]);
        });

        it('leaves a divider between paragraphs untouched when Select All wraps them', () => {
            const editor = editorWith(
                [...shipped('horizontal-rule'), ...plugins],
                [paragraph(text('a')), { type: 'divider' }, paragraph(text('b'))],
            );
            editor.selectAll();

            editor.api.lists.toggle('bulletList');

            expect(editor.stored()).toEqual([bullets('a'), { type: 'divider' }, bullets('b')]);
        });

        it('joins two adjacent lists again when toggled back on', () => {
            const editor = editorWith(plugins, [bullets('a'), bullets('b')]);
            editor.selectAll();

            editor.api.lists.toggle('bulletList');
            editor.api.lists.toggle('bulletList');

            expect(editor.stored()).toEqual([bullets('a', 'b')]);
        });

        it('is one undo step for two adjacent lists', () => {
            const editor = editorWith([...shipped('history'), ...plugins], [bullets('a'), bullets('b')]);
            editor.selectAll();

            editor.api.lists.toggle('bulletList');
            undo(editor.view.state, editor.view.dispatch);

            expect(editor.stored()).toEqual([bullets('a'), bullets('b')]);
        });

        it('is one undo step when it joins a paragraph above a list', () => {
            const editor = editorWith([...shipped('history'), ...plugins], [paragraph(text('before')), bullets('one')]);
            editor.selectAll();

            editor.api.lists.toggle('bulletList');
            undo(editor.view.state, editor.view.dispatch);

            expect(editor.stored()).toEqual([paragraph(text('before')), bullets('one')]);
        });

        it('keeps a range over the text it covered when a paragraph and a list of another type join', () => {
            const editor = editorWith(plugins, [paragraph(text('a')), numbered(1, 'b')]);
            editor.selectBetween('a', 'b');

            editor.api.lists.toggle('bulletList');

            const { doc, selection } = editor.view.state;
            expect(editor.stored()).toEqual([bullets('a', 'b')]);
            expect(doc.textBetween(selection.from, selection.to, ' ')).toBe('a b');
        });

        it('keeps the text of a selected list selected when the list is unwrapped', () => {
            const editor = editorWith(plugins, [bullets('one', 'two')]);
            editor.selectEnclosing('one', 'bulletList');

            editor.api.lists.toggle('bulletList');

            const { doc, selection } = editor.view.state;
            expect(editor.stored()).toEqual([paragraph(text('one')), paragraph(text('two'))]);
            expect(doc.textBetween(selection.from, selection.to, ' ')).toBe('one two');
        });

        it('keeps Select All as Select All when the lists in it are unwrapped', () => {
            const editor = editorWith(
                [...shipped('horizontal-rule'), ...plugins],
                [bullets('a', 'b'), { type: 'divider' }],
            );
            editor.selectAll();

            editor.api.lists.toggle('bulletList');

            expect(editor.stored()).toEqual([paragraph(text('a')), paragraph(text('b')), { type: 'divider' }]);
            expect(editor.view.state.selection).toBeInstanceOf(AllSelection);
        });

        it('reports one change when it unwraps two adjacent lists', () => {
            const editor = editorWith(plugins, [bullets('a'), bullets('b')]);
            editor.selectAll();

            editor.api.lists.toggle('bulletList');

            expect(editor.onDocChange).toHaveBeenCalledTimes(1);
        });

        it('converts the innermost list at the start of a range that ends in the list around it', () => {
            const editor = editorWith(plugins, [
                list('bulletList', item(paragraph(text('a')), numbered(1, 'a1')), item(paragraph(text('b')))),
            ]);
            editor.selectBetween('a1', 'b');

            editor.api.lists.toggle('bulletList');

            expect(editor.stored()).toEqual([
                list('bulletList', item(paragraph(text('a')), bullets('a1')), item(paragraph(text('b')))),
            ]);
        });

        it('keeps a backwards selection backwards when it unwraps a list', () => {
            const editor = editorWith(plugins, [bullets('a', 'b')]);
            editor.selectBackwards('a', 'b');

            editor.api.lists.toggle('bulletList');

            const { anchor, head } = editor.view.state.selection;
            expect(editor.stored()).toEqual([paragraph(text('a')), paragraph(text('b'))]);
            expect(anchor).toBeGreaterThan(head);
        });

        it('keeps a backwards selection backwards when a paragraph and a list of another type join', () => {
            const editor = editorWith(plugins, [paragraph(text('a')), numbered(1, 'b')]);
            editor.selectBackwards('a', 'b');

            editor.api.lists.toggle('bulletList');

            const { anchor, head } = editor.view.state.selection;
            expect(editor.stored()).toEqual([bullets('a', 'b')]);
            expect(anchor).toBeGreaterThan(head);
        });

        it('keeps a selected inline element selected when its paragraph is wrapped', () => {
            const editor = editorWith([tagPlugin, ...plugins], [paragraph(text('a'), tag)]);
            editor.selectNodeAfter('a');

            editor.api.lists.toggle('bulletList');

            const { selection } = editor.view.state;
            expect(editor.stored()).toEqual([list('bulletList', item(paragraph(text('a'), tag)))]);
            expect(selection).toBeInstanceOf(NodeSelection);
            expect(selection).toMatchObject({ node: { type: { name: 'tag' } } });
        });

        it('keeps a selected inline element selected when its list is unwrapped', () => {
            const editor = editorWith([tagPlugin, ...plugins], [list('bulletList', item(paragraph(text('a'), tag)))]);
            editor.selectNodeAfter('a');

            editor.api.lists.toggle('bulletList');

            const { selection } = editor.view.state;
            expect(editor.stored()).toEqual([paragraph(text('a'), tag)]);
            expect(selection).toBeInstanceOf(NodeSelection);
            expect(selection).toMatchObject({ node: { type: { name: 'tag' } } });
        });

        it('keeps a selected paragraph selected when it is wrapped', () => {
            const editor = editorWith(plugins, [paragraph(text('a'))]);
            editor.selectBlock('a');

            editor.api.lists.toggle('bulletList');

            const { selection } = editor.view.state;
            expect(editor.stored()).toEqual([bullets('a')]);
            expect(selection).toBeInstanceOf(NodeSelection);
            expect(selection).toMatchObject({ node: { type: { name: 'paragraph' } } });
        });

        it('lifts only the item of a selected paragraph from its list', () => {
            const editor = editorWith(plugins, [bullets('a', 'b')]);
            editor.selectBlock('b');

            editor.api.lists.toggle('bulletList');

            expect(editor.stored()).toEqual([bullets('a'), paragraph(text('b'))]);
        });

        it('changes nothing when only a divider is selected', () => {
            const editor = editorWith([...shipped('horizontal-rule'), ...plugins], [bullets('a'), { type: 'divider' }]);
            editor.selectDocumentBlock(1);

            editor.api.lists.toggle('bulletList');

            expect(editor.onDocChange).not.toHaveBeenCalled();
        });

        it('keeps the text of a selected list selected when it converts and joins the list before it', () => {
            const editor = editorWith(plugins, [bullets('a'), numbered(1, 'b')]);
            editor.selectEnclosing('b', 'numberedList');

            editor.api.lists.toggle('bulletList');

            const { doc, selection } = editor.view.state;
            expect(editor.stored()).toEqual([bullets('a', 'b')]);
            expect(doc.textBetween(selection.from, selection.to, ' ')).toBe('b');
        });

        it('keeps the text of a selected list selected when it converts and joins the list after it', () => {
            const editor = editorWith(plugins, [numbered(1, 'a'), bullets('b')]);
            editor.selectEnclosing('a', 'numberedList');

            editor.api.lists.toggle('bulletList');

            const { doc, selection } = editor.view.state;
            expect(editor.stored()).toEqual([bullets('a', 'b')]);
            expect(doc.textBetween(selection.from, selection.to, ' ')).toBe('a');
        });

        it('changes nothing when Select All covers a table', () => {
            const cell = { type: 'tableCell', colspan: 1, rowspan: 1, children: [paragraph(text('b'))] };
            const table = { type: 'table', children: [{ type: 'tableRow', children: [cell] }] };
            const editor = editorWith([tablePlugin(), ...plugins], [paragraph(text('a')), table]);
            editor.selectAll();

            editor.api.lists.toggle('bulletList');

            expect(editor.onDocChange).not.toHaveBeenCalled();
        });

        it('lifts the selected item of the outer list, not the item nested in it', () => {
            const editor = editorWith(plugins, [list('bulletList', item(bullets('x')), item(paragraph(text('b'))))]);
            editor.selectOutermost('x', 'listItem');

            editor.api.lists.toggle('bulletList');

            expect(editor.stored()).toEqual([bullets('x'), bullets('b')]);
        });

        it('keeps a selected nested list selected when its items are lifted out of the item around it', () => {
            const editor = editorWith(plugins, [list('bulletList', item(paragraph(text('a')), bullets('a1')))]);
            editor.selectEnclosing('a1', 'bulletList');

            editor.api.lists.toggle('bulletList');

            const { selection } = editor.view.state;
            expect(editor.stored()).toEqual([paragraph(text('a')), bullets('a1')]);
            expect(selection).toBeInstanceOf(NodeSelection);
            expect(selection).toMatchObject({ node: { type: { name: 'bulletList' } } });
        });

        it('leaves a caret at the start of a lifted item that was selected as a node', () => {
            const editor = editorWith(plugins, [bullets('a', 'b')]);
            editor.selectOutermost('b', 'listItem');

            editor.api.lists.toggle('bulletList');

            const { selection } = editor.view.state;
            expect(editor.stored()).toEqual([bullets('a'), paragraph(text('b'))]);
            expect(selection.empty).toBe(true);
            expect(selection.$from.parent.textContent).toBe('b');
            expect(selection.$from.parentOffset).toBe(0);
        });

        it('unwraps a list and leaves the paragraph after it when a range runs from the list into the paragraph', () => {
            const editor = editorWith(plugins, [bullets('one'), paragraph(text('after'))]);
            editor.selectBetween('one', 'after');

            editor.api.lists.toggle('bulletList');

            expect(editor.stored()).toEqual([paragraph(text('one')), paragraph(text('after'))]);
        });

        it('unwraps a list and leaves the paragraph after it when Select All covers both', () => {
            const editor = editorWith(plugins, [bullets('one'), paragraph(text('after'))]);
            editor.selectAll();

            editor.api.lists.toggle('bulletList');

            expect(editor.stored()).toEqual([paragraph(text('one')), paragraph(text('after'))]);
            expect(editor.view.state.selection).toBeInstanceOf(AllSelection);
        });

        it('unwraps every list of that type and leaves the paragraph between them when Select All covers them', () => {
            const editor = editorWith(plugins, [bullets('a'), paragraph(text('p')), bullets('b')]);
            editor.selectAll();

            editor.api.lists.toggle('bulletList');

            expect(editor.stored()).toEqual([paragraph(text('a')), paragraph(text('p')), paragraph(text('b'))]);
            expect(editor.view.state.selection).toBeInstanceOf(AllSelection);
        });

        it('leaves a list of another type as it is when Select All unwraps the lists of the toggled type', () => {
            const editor = editorWith(plugins, [bullets('a'), paragraph(text('p')), numbered(1, 'n')]);
            editor.selectAll();

            editor.api.lists.toggle('bulletList');

            expect(editor.stored()).toEqual([paragraph(text('a')), paragraph(text('p')), numbered(1, 'n')]);
        });

        describe('with a list of another type nested in the list of the toggled type', () => {
            const nested = [list('bulletList', item(paragraph(text('a')), numbered(1, 'n'))), paragraph(text('after'))];

            it('lifts the item of the toggled list when a range runs from the nested list out of it', () => {
                const editor = editorWith(plugins, nested);
                editor.selectBetween('n', 'after');

                editor.api.lists.toggle('bulletList');

                expect(editor.stored()).toEqual([paragraph(text('a')), numbered(1, 'n'), paragraph(text('after'))]);
            });

            it('lifts the item of the toggled list when Select All covers both', () => {
                const editor = editorWith(plugins, nested);
                editor.selectAll();

                editor.api.lists.toggle('bulletList');

                expect(editor.stored()).toEqual([paragraph(text('a')), numbered(1, 'n'), paragraph(text('after'))]);
                expect(editor.view.state.selection).toBeInstanceOf(AllSelection);
            });

            it('lifts the item of a numbered list around a bullet list the same way', () => {
                const editor = editorWith(plugins, [
                    list('numberedList', item(paragraph(text('a')), bullets('b1'))),
                    paragraph(text('after')),
                ]);
                editor.selectBetween('b1', 'after');

                editor.api.lists.toggle('numberedList');

                expect(editor.stored()).toEqual([paragraph(text('a')), bullets('b1'), paragraph(text('after'))]);
            });
        });

        it('wraps a paragraph above a list into one list with it when Select All covers both', () => {
            const editor = editorWith(plugins, [paragraph(text('before')), bullets('one')]);
            editor.selectAll();

            editor.api.lists.toggle('bulletList');

            expect(editor.stored()).toEqual([bullets('before', 'one')]);
        });

        it('lifts the items of a selected nested list out of the item around it', () => {
            const editor = editorWith(plugins, [list('bulletList', item(paragraph(text('a')), bullets('a1')))]);
            editor.selectEnclosing('a1', 'bulletList');

            editor.api.lists.toggle('bulletList');

            expect(editor.stored()).toEqual([paragraph(text('a')), bullets('a1')]);
        });
    });

    describe('with a list type whose attributes differ', () => {
        const markedList: RtePlugin = definePlugin({
            id: 'marked-list',
            content: defineContent({
                blocks: {
                    markedList: defineBlock<{ marker: string }>({
                        content: { items: 'markedItem' },
                        defaults: { marker: 'dots' },
                        toHtml: () => ({ tag: 'ol', children: true }),
                        parse: [{ tag: 'ol.marked' }],
                    }),
                    markedItem: defineBlock({
                        content: { blocks: [PARAGRAPH] },
                        toHtml: () => ({ tag: 'li', children: true }),
                        parse: [{ tag: 'li.marked' }],
                    }),
                },
            }),
        });
        // A host plugin's block carries its own attributes, which the open RteBlockNode cannot name.
        const marked = (marker: string, ...values: string[]) => ({
            type: 'markedList',
            marker,
            children: values.map((value) => ({ type: 'markedItem', children: [paragraph(text(value))] })),
        });

        it('does not join the list before when its attributes differ', () => {
            const editor = editorWith(
                [markedList],
                [marked('roman', 'one'), paragraph(text('two')), marked('dots', 'three')],
            );
            editor.caretAfter('tw');

            editor.api.lists.toggle('markedList');

            expect(editor.stored()).toEqual([marked('roman', 'one'), marked('dots', 'two', 'three')]);
        });

        it('does not join the list after when its attributes differ', () => {
            const editor = editorWith(
                [markedList],
                [marked('dots', 'one'), paragraph(text('two')), marked('roman', 'three')],
            );
            editor.caretAfter('tw');

            editor.api.lists.toggle('markedList');

            expect(editor.stored()).toEqual([marked('dots', 'one', 'two'), marked('roman', 'three')]);
        });
    });

    it('is one undo step when it joins', () => {
        const editor = editorWith([listsPlugin], [steps('one'), paragraph(text('two'))]);
        editor.caretAfter('tw');

        editor.api.lists.toggle('stepList');
        undo(editor.view.state, editor.view.dispatch);

        expect(editor.stored()).toEqual([steps('one'), paragraph(text('two'))]);
    });

    it('ignores a type that is not a list', () => {
        const editor = editorWith(plugins, [paragraph(text('one'))]);

        editor.api.lists.toggle('paragraph');

        expect(editor.onDocChange).not.toHaveBeenCalled();
    });
});

describe('indenting a list item', () => {
    it('nests it under the item above, in a list of the same type', () => {
        const editor = editorWith(plugins, [bullets('one', 'two')]);
        editor.caretAfter('tw');

        expect(editor.api.lists.indent()).toBe(true);

        expect(editor.stored()).toEqual([list('bulletList', item(paragraph(text('one')), bullets('two')))]);
    });

    it('does nothing to the first item, which has nothing to nest under', () => {
        const editor = editorWith(plugins, [bullets('one', 'two')]);
        editor.caretAfter('on');

        expect(editor.api.lists.indent()).toBe(false);
        expect(editor.onDocChange).not.toHaveBeenCalled();
    });

    it('does nothing outside a list', () => {
        const editor = editorWith(plugins, [paragraph(text('one'))]);

        expect(editor.api.lists.indent()).toBe(false);
    });
});

describe('outdenting a list item', () => {
    it('lifts a nested item one level', () => {
        const editor = editorWith(plugins, [list('bulletList', item(paragraph(text('one')), bullets('two')))]);
        editor.caretAfter('tw');

        expect(editor.api.lists.outdent()).toBe(true);

        expect(editor.stored()).toEqual([bullets('one', 'two')]);
    });

    it('takes a top-level item out of the list', () => {
        const editor = editorWith(plugins, [bullets('one', 'two')]);
        editor.caretAfter('tw');

        expect(editor.api.lists.outdent()).toBe(true);

        expect(editor.stored()).toEqual([bullets('one'), paragraph(text('two'))]);
    });

    it('keeps the start on both halves of a list it splits, as ProseMirror and Tiptap do', () => {
        const editor = editorWith(plugins, [numbered(3, 'one', 'two', 'three')]);
        editor.caretAfter('tw');

        expect(editor.api.lists.outdent()).toBe(true);

        expect(editor.stored()).toEqual([numbered(3, 'one'), paragraph(text('two')), numbered(3, 'three')]);
    });

    it('does nothing outside a list', () => {
        const editor = editorWith(plugins, [paragraph(text('one'))]);

        expect(editor.api.lists.outdent()).toBe(false);
    });
});

describe('splitting a list item', () => {
    it('breaks the item in two at the caret', () => {
        const editor = editorWith(plugins, [bullets('onetwo')]);
        editor.caretAfter('one');

        expect(editor.api.lists.split()).toBe(true);

        expect(editor.stored()).toEqual([bullets('one', 'two')]);
    });

    it('does nothing outside a list', () => {
        const editor = editorWith(plugins, [paragraph(text('onetwo'))]);
        editor.caretAfter('one');

        expect(editor.api.lists.split()).toBe(false);
        expect(editor.onDocChange).not.toHaveBeenCalled();
    });
});

describe('unwrapping every list', () => {
    it('replaces nested lists with the paragraphs they held, in order', () => {
        const editor = editorWith(plugins, [
            paragraph(text('before')),
            list('bulletList', item(paragraph(text('outer')), list('numberedList', item(paragraph(text('inner')))))),
            bullets('second'),
            paragraph(text('after')),
        ]);
        editor.selectBetween('before', 'after');

        expect(editor.api.lists.unwrapAll()).toBe(true);

        expect(editor.stored()).toEqual([
            paragraph(text('before')),
            paragraph(text('outer')),
            paragraph(text('inner')),
            paragraph(text('second')),
            paragraph(text('after')),
        ]);
    });

    it('works from a caret inside a list', () => {
        const editor = editorWith(plugins, [bullets('one', 'two')]);
        editor.caretAfter('on');

        expect(editor.api.lists.unwrapAll()).toBe(true);

        expect(editor.stored()).toEqual([paragraph(text('one')), paragraph(text('two'))]);
    });

    it('reports false when the selection touches no list', () => {
        const editor = editorWith(plugins, [paragraph(text('one')), bullets('two')]);
        editor.select('one');

        expect(editor.api.lists.unwrapAll()).toBe(false);
        expect(editor.onDocChange).not.toHaveBeenCalled();
    });
});
