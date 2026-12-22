/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { type Node as PmNode } from 'prosemirror-model';
import { NodeSelection } from 'prosemirror-state';
import { type EditorView } from 'prosemirror-view';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
    buildPluginRegistry,
    defineBlock,
    ANY_LIST,
    defineContent,
    definePlugin,
    PARAGRAPH,
    type RteBlockNode,
    type RtePlugin,
} from '#/core';

import { destroyEditors, editorWith, paragraph, shipped, slotSelection, text } from '../testing/testEditor';

import { buildSchema } from './schema';

// A grid of the spec's own, in generic names: an outer block of rows, each
// row of slots and header slots, each slot holding paragraphs.
const gridPlugin: RtePlugin = definePlugin({
    id: 'grid',
    content: defineContent({
        blocks: {
            outer: defineBlock({
                content: { parts: ['band'] },
                gridRole: 'grid',
                toHtml: () => ({ tag: 'div', attrs: { class: 'outer' }, children: true }),
                parse: [{ tag: 'div.outer' }],
            }),
            band: defineBlock({
                content: { parts: ['slot', 'headSlot'] },
                gridRole: 'row',
                toHtml: () => ({ tag: 'div', attrs: { class: 'band' }, children: true }),
                parse: [{ tag: 'div.band' }],
            }),
            slot: defineBlock<{ colspan: number; rowspan: number }>({
                content: { blocks: [PARAGRAPH, ANY_LIST] },
                gridRole: 'slot',
                defaults: { colspan: 1, rowspan: 1 },
                toHtml: () => ({ tag: 'div', attrs: { class: 'slot' }, children: true }),
                parse: [{ tag: 'div.slot' }],
            }),
            headSlot: defineBlock<{ scope: string | null }>({
                content: { blocks: [PARAGRAPH] },
                gridRole: 'headerSlot',
                defaults: { scope: 'col' },
                toHtml: () => ({ tag: 'div', attrs: { class: 'head-slot' }, children: true }),
                parse: [{ tag: 'div.head-slot' }],
            }),
        },
    }),
});

const plugins: RtePlugin[] = [...shipped('history', 'bullet-list'), gridPlugin];

const slot = (label: string, spans: { colspan?: number; rowspan?: number } = {}) => ({
    type: 'slot',
    colspan: 1,
    rowspan: 1,
    ...spans,
    children: [paragraph(text(label))],
});

const band = (...slots: RteBlockNode[]): RteBlockNode => ({ type: 'band', children: slots });

const grid = (...bands: RteBlockNode[]): RteBlockNode => ({ type: 'outer', children: bands });

const press = (view: EditorView, key: string, init: KeyboardEventInit = {}): boolean =>
    view.someProp('handleKeyDown', (handle) => handle(view, new KeyboardEvent('keydown', { key, ...init }))) === true;

/** Where the slot holding this text starts. */
const slotAt = (doc: PmNode, label: string): number => {
    let found = -1;
    doc.descendants((node, position) => {
        if (found === -1 && node.type.name === 'slot' && node.textContent === label) {
            found = position;
        }
        return found === -1;
    });
    return found;
};

/** The text of the slot the caret is in. */
const caretSlot = (view: EditorView): string => view.state.selection.$from.node(-1).textContent;

afterEach(destroyEditors);
afterEach(() => vi.restoreAllMocks());

describe('a block laid out as a grid', () => {
    it('gives each role its engine role, and isolates the grid and its slots', () => {
        const schema = buildSchema(buildPluginRegistry(plugins));

        expect(schema.nodes.outer?.spec.tableRole).toBe('table');
        expect(schema.nodes.band?.spec.tableRole).toBe('row');
        expect(schema.nodes.slot?.spec.tableRole).toBe('cell');
        expect(schema.nodes.headSlot?.spec.tableRole).toBe('header_cell');
        expect(schema.nodes.outer?.spec.isolating).toBe(true);
        expect(schema.nodes.slot?.spec.isolating).toBe(true);
    });

    it('gives a slot spans while editing even when it stores none', () => {
        const schema = buildSchema(buildPluginRegistry(plugins));

        expect(schema.nodes.headSlot?.create().attrs).toMatchObject({ colspan: 1, rowspan: 1 });
    });

    it('stores the spans a slot declares, and round-trips them', () => {
        const blocks = [grid(band(slot('a', { colspan: 2 }), slot('b')), band(slot('c'), slot('d'), slot('e')))];
        const editor = editorWith(plugins, blocks);
        editor.select('a');
        editor.type('A');

        expect(editor.stored()).toEqual([
            grid(band(slot('A', { colspan: 2 }), slot('b')), band(slot('c'), slot('d'), slot('e'))),
        ]);
    });
});

describe('a stored span out of range', () => {
    // The grid stays rectangular, so other rows grow to match a wide slot: the cap bounds how far.
    it('is read as 1 to 50, so one slot can grow the other rows that far and no further', () => {
        const editor = editorWith(plugins, [
            grid(band(slot('a', { colspan: 400 }), slot('b', { rowspan: 0 })), band(slot('c'), slot('d'))),
        ]);
        editor.select('a');
        editor.type('A');

        const outer = editor.view.state.doc.child(0);
        expect(outer.child(0).child(0).attrs).toMatchObject({ colspan: 50, rowspan: 1 });
        expect(outer.child(0).child(1).attrs).toMatchObject({ colspan: 1, rowspan: 1 });
        expect(outer.child(1).childCount).toBe(51);
    });
});

describe('the selection snapshot over a grid', () => {
    it('reports a caret in a slot as text', () => {
        const editor = editorWith(plugins, [grid(band(slot('a1'), slot('b1')))]);
        editor.caretAfter('b1');

        expect(editor.api.selection.get()).toMatchObject({ kind: 'text', grid: null });
    });

    it('reports selected slots by the rows and columns they cover, counted from 0', () => {
        const editor = editorWith(plugins, [
            grid(band(slot('a1'), slot('b1'), slot('c1')), band(slot('a2'), slot('b2'), slot('c2'))),
        ]);
        const { view } = editor;
        const { doc } = view.state;
        view.dispatch(view.state.tr.setSelection(slotSelection(doc, slotAt(doc, 'b1'), slotAt(doc, 'c2'))));

        const snapshot = editor.api.selection.get();

        expect(snapshot.kind).toBe('grid');
        expect(snapshot.grid).toEqual({ rows: { from: 0, to: 1 }, columns: { from: 1, to: 2 } });
        expect(snapshot.text).toBe('b1 c1 b2 c2');
    });

    it('counts every row and column a spanning slot covers', () => {
        const editor = editorWith(plugins, [
            grid(band(slot('a1', { rowspan: 2 }), slot('b1', { colspan: 2 })), band(slot('b2'), slot('c2'))),
        ]);
        const { view } = editor;
        const { doc } = view.state;
        view.dispatch(view.state.tr.setSelection(slotSelection(doc, slotAt(doc, 'c2'))));

        expect(editor.api.selection.get().grid).toEqual({ rows: { from: 1, to: 1 }, columns: { from: 2, to: 2 } });
    });
});

describe('a document set by the host over selected slots', () => {
    it('leaves a caret when any selected slot changes, so typing keeps what the host sent', () => {
        const editor = editorWith(plugins, [grid(band(slot('a1'), slot('b1')))]);
        const { view } = editor;
        const { doc } = view.state;
        view.dispatch(view.state.tr.setSelection(slotSelection(doc, slotAt(doc, 'a1'), slotAt(doc, 'b1'))));

        editor.editor.setDoc({ version: 1, blocks: [grid(band(slot('host'), slot('b1')))] });
        editor.api.insertText('x');

        expect(view.state.doc.textContent).toBe('hostb1x');
    });
});

/** A slot holding a list of two items, the second reading `a1`. */
const listSlot = () => ({
    type: 'slot',
    colspan: 1,
    rowspan: 1,
    children: [
        {
            type: 'bulletList',
            children: [
                { type: 'listItem', children: [paragraph(text('item'))] },
                { type: 'listItem', children: [paragraph(text('a1'))] },
            ],
        },
    ],
});

describe('Tab and Shift-Tab in a grid', () => {
    it('move to the next and the previous slot', () => {
        const editor = editorWith(plugins, [grid(band(slot('a1'), slot('b1')), band(slot('a2'), slot('b2')))]);
        editor.caretAfter('a1');

        expect(press(editor.view, 'Tab')).toBe(true);
        expect(caretSlot(editor.view)).toBe('b1');
        expect(press(editor.view, 'Tab')).toBe(true);
        expect(caretSlot(editor.view)).toBe('a2');
        expect(press(editor.view, 'Tab', { shiftKey: true })).toBe(true);
        expect(caretSlot(editor.view)).toBe('b1');
    });

    it('add a row on Tab in the last slot, as one undo step', () => {
        const editor = editorWith(plugins, [grid(band(slot('a1'), slot('b1')))]);
        editor.caretAfter('b1');

        expect(press(editor.view, 'Tab')).toBe(true);

        const outer = editor.view.state.doc.child(0);
        expect(outer.childCount).toBe(2);
        expect(editor.view.state.selection.$from.node(-2)).toBe(outer.child(1));
        editor.api.history.undo();
        expect(editor.view.state.doc.child(0).childCount).toBe(1);
    });

    it('leave Shift-Tab in the first slot to the browser, so focus can leave', () => {
        const editor = editorWith(plugins, [grid(band(slot('a1'), slot('b1')))]);
        editor.caretAfter('a1');

        expect(press(editor.view, 'Tab', { shiftKey: true })).toBe(false);
    });

    it('take Tab from a list inside a slot', () => {
        const editor = editorWith(plugins, [grid(band(listSlot(), slot('b1')))]);
        editor.caretAfter('a1');

        expect(press(editor.view, 'Tab')).toBe(true);
        expect(editor.view.state.selection.$from.parent.textContent).toBe('b1');
    });

    // Tab from that list moves to the next slot, so Shift-Tab must not outdent it either.
    it('leave Shift-Tab from a list in the first slot to the browser, not to the list', () => {
        const editor = editorWith(plugins, [grid(band(listSlot(), slot('b1')))]);
        editor.caretAfter('a1');
        const before = editor.view.state.doc;

        expect(press(editor.view, 'Tab', { shiftKey: true })).toBe(false);
        expect(editor.view.state.doc.eq(before)).toBe(true);
    });

    it('still outdent a list outside a grid', () => {
        const editor = editorWith(plugins, [
            {
                type: 'bulletList',
                children: [
                    {
                        type: 'listItem',
                        children: [
                            paragraph(text('item')),
                            {
                                type: 'bulletList',
                                children: [{ type: 'listItem', children: [paragraph(text('nested'))] }],
                            },
                        ],
                    },
                ],
            },
        ]);
        editor.caretAfter('nested');

        expect(press(editor.view, 'Tab', { shiftKey: true })).toBe(true);
    });

    it('do nothing outside a grid', () => {
        const editor = editorWith(plugins, [paragraph(text('plain'))]);
        editor.caretAfter('plain');

        expect(press(editor.view, 'Tab')).toBe(false);
    });
});

describe('a selection of slots', () => {
    it('empties the selected slots on Backspace, and keeps the grid', () => {
        const editor = editorWith(plugins, [grid(band(slot('a1'), slot('b1')), band(slot('a2'), slot('b2')))]);
        const { view } = editor;
        const { doc } = view.state;
        view.dispatch(view.state.tr.setSelection(slotSelection(doc, slotAt(doc, 'a1'), slotAt(doc, 'a2'))));

        expect(press(view, 'Backspace')).toBe(true);
        const emptied = { ...slot(''), children: [paragraph()] };
        expect(editor.stored()).toEqual([grid(band(emptied, slot('b1')), band(emptied, slot('b2')))]);
    });
});

describe('inserting a grid whole', () => {
    const headSlot = (): RteBlockNode => ({ type: 'headSlot', children: [paragraph()] });

    it('replaces an empty block and puts the caret in the first slot', () => {
        const editor = editorWith(plugins, [paragraph()]);

        editor.api.insert('outer', { children: [band(headSlot(), headSlot()), band(slot(''), slot(''))] });

        const outer = editor.view.state.doc.child(0);
        expect(outer.type.name).toBe('outer');
        expect(outer.child(0).child(0).type.name).toBe('headSlot');
        expect(outer.child(1).child(1).type.name).toBe('slot');
        expect(editor.view.state.selection.$from.node(-2)).toBe(outer.child(0));
        expect(editor.view.state.selection.$from.index(-2)).toBe(0);
    });

    it('goes after the block the caret is in when that block has text', () => {
        const editor = editorWith(plugins, [paragraph(text('before')), paragraph(text('after'))]);
        editor.caretAfter('bef');

        editor.api.insert('outer', { children: [band(slot('a'), slot('b'))] });

        const { doc } = editor.view.state;
        expect(doc.child(0).textContent).toBe('before');
        expect(doc.child(1).type.name).toBe('outer');
        expect(doc.child(2).textContent).toBe('after');
        expect(caretSlot(editor.view)).toBe('a');
    });

    it('replaces a selected top-level block', () => {
        const editor = editorWith(plugins, [paragraph(text('before')), paragraph(text('selected'))]);
        const { view } = editor;
        view.dispatch(
            view.state.tr.setSelection(NodeSelection.create(view.state.doc, view.state.doc.child(0).nodeSize)),
        );

        editor.api.insert('outer', { children: [band(slot('a'), slot('b'))] });

        const { doc } = view.state;
        expect(doc.childCount).toBe(2);
        expect(doc.child(0).textContent).toBe('before');
        expect(doc.child(1).type.name).toBe('outer');
        expect(caretSlot(view)).toBe('a');
    });

    it('goes after the grid the caret is in, never inside a slot', () => {
        const editor = editorWith(plugins, [grid(band(slot('a1'), slot('b1')))]);
        editor.caretAfter('a1');

        editor.api.insert('outer', { children: [band(slot('x'), slot('y'))] });

        const { doc } = editor.view.state;
        expect(doc.childCount).toBe(2);
        expect(doc.child(0).textContent).toBe('a1b1');
        expect(doc.child(1).textContent).toBe('xy');
        expect(caretSlot(editor.view)).toBe('x');
    });
});

/** Each row of the first grid as `type:text` per slot, `*` marking a header slot and its scope. */
const layoutOf = (view: EditorView): string[][] => {
    const rows: string[][] = [];
    for (const row of view.state.doc.child(0).children) {
        rows.push(
            row.children.map((slot) =>
                slot.type.name === 'headSlot' ? `*${slot.attrs.scope}:${slot.textContent}` : slot.textContent,
            ),
        );
    }
    return rows;
};

describe('changing the rows and columns of a grid', () => {
    const twoByTwo = () => [grid(band(slot('a1'), slot('b1')), band(slot('a2'), slot('b2')))];

    it('reports the shape of the grid the selection is in, and null outside one', () => {
        const editor = editorWith(plugins, [paragraph(text('before')), grid(band(slot('a1'), slot('b1'), slot('c1')))]);

        editor.caretAfter('befo');
        expect(editor.api.grid.shape()).toBeNull();
        editor.caretAfter('b1');
        expect(editor.api.grid.shape()).toEqual({
            rows: 1,
            columns: 3,
            selectedRows: 1,
            selectedColumns: 1,
            headerRow: false,
            headerColumn: false,
        });
    });

    it('counts the rows and columns the selection covers, a spanning slot whole', () => {
        const editor = editorWith(plugins, [
            grid(band(slot('tall', { rowspan: 2 }), slot('b1'), slot('c1')), band(slot('b2'), slot('c2'))),
        ]);
        const { view } = editor;
        const { doc } = view.state;

        editor.caretAfter('tall');
        expect(editor.api.grid.shape()).toMatchObject({ selectedRows: 2, selectedColumns: 1 });
        view.dispatch(view.state.tr.setSelection(slotSelection(doc, slotAt(doc, 'b1'), slotAt(doc, 'c1'))));
        expect(editor.api.grid.shape()).toMatchObject({ selectedRows: 1, selectedColumns: 2 });
    });

    it('reports whether the first row and the first column are header slots', () => {
        const editor = editorWith(plugins, twoByTwo());
        editor.caretAfter('b2');

        editor.api.grid.toggleHeader('row');
        expect(editor.api.grid.shape()).toMatchObject({ headerRow: true, headerColumn: false });
        editor.api.grid.toggleHeader('column');
        expect(editor.api.grid.shape()).toMatchObject({ headerRow: true, headerColumn: true });
    });

    it('adds a column on either side, keeping the text, as one undo step', () => {
        const editor = editorWith(plugins, twoByTwo());
        editor.caretAfter('a1');

        expect(editor.api.grid.add('column', 'after')).toBe(true);
        expect(layoutOf(editor.view)).toEqual([
            ['a1', '', 'b1'],
            ['a2', '', 'b2'],
        ]);
        expect(editor.api.grid.add('column', 'before')).toBe(true);
        expect(layoutOf(editor.view)[0]).toEqual(['', 'a1', '', 'b1']);

        editor.api.history.undo();
        expect(layoutOf(editor.view)[0]).toEqual(['a1', '', 'b1']);
    });

    it('adds a row above or below', () => {
        const editor = editorWith(plugins, twoByTwo());
        editor.caretAfter('a2');

        expect(editor.api.grid.add('row', 'before')).toBe(true);
        expect(editor.api.grid.add('row', 'after')).toBe(true);
        expect(layoutOf(editor.view)).toEqual([
            ['a1', 'b1'],
            ['', ''],
            ['a2', 'b2'],
            ['', ''],
        ]);
    });

    it('removes the selected columns, but never the last one', () => {
        const editor = editorWith(plugins, twoByTwo());
        editor.caretAfter('b1');

        expect(editor.api.grid.removeSelected('column')).toBe(true);
        expect(layoutOf(editor.view)).toEqual([['a1'], ['a2']]);
        expect(editor.api.grid.removeSelected('column')).toBe(false);
        expect(layoutOf(editor.view)).toEqual([['a1'], ['a2']]);
    });

    it('removes the selected rows, but never the last one', () => {
        const editor = editorWith(plugins, twoByTwo());
        const { view } = editor;
        const { doc } = view.state;
        view.dispatch(view.state.tr.setSelection(slotSelection(doc, slotAt(doc, 'a1'), slotAt(doc, 'b1'))));

        expect(editor.api.grid.removeSelected('row')).toBe(true);
        expect(layoutOf(editor.view)).toEqual([['a2', 'b2']]);
        expect(editor.api.grid.removeSelected('row')).toBe(false);
    });

    it('removes the whole grid', () => {
        const editor = editorWith(plugins, [paragraph(text('before')), ...twoByTwo()]);
        editor.caretAfter('b2');

        expect(editor.api.grid.removeGrid()).toBe(true);
        expect(editor.view.state.doc.childCount).toBe(1);
        expect(editor.view.state.doc.child(0).textContent).toBe('before');
    });

    it('turns the first row into header slots labelling columns, and back', () => {
        const editor = editorWith(plugins, twoByTwo());
        editor.caretAfter('b2');

        expect(editor.api.grid.toggleHeader('row')).toBe(true);
        expect(layoutOf(editor.view)).toEqual([
            ['*col:a1', '*col:b1'],
            ['a2', 'b2'],
        ]);
        expect(editor.api.grid.toggleHeader('row')).toBe(true);
        expect(layoutOf(editor.view)).toEqual([
            ['a1', 'b1'],
            ['a2', 'b2'],
        ]);
    });

    it('turns the first column into header slots labelling rows, as one undo step', () => {
        const editor = editorWith(plugins, twoByTwo());
        editor.caretAfter('b2');

        editor.api.grid.toggleHeader('row');
        expect(editor.api.grid.toggleHeader('column')).toBe(true);
        expect(layoutOf(editor.view)).toEqual([
            ['*col:a1', '*col:b1'],
            ['*row:a2', 'b2'],
        ]);

        editor.api.history.undo();
        expect(layoutOf(editor.view)).toEqual([
            ['*col:a1', '*col:b1'],
            ['a2', 'b2'],
        ]);
    });

    it('gives header slots added with a row or a column the scope of where they land', () => {
        const editor = editorWith(plugins, twoByTwo());
        editor.caretAfter('b2');
        editor.api.grid.toggleHeader('column');

        editor.api.grid.add('row', 'after');
        editor.caretAfter('a1');
        editor.api.grid.add('column', 'before');

        // A column left of the header column is a plain one; the added row's header slot labels its row.
        expect(layoutOf(editor.view)).toEqual([
            ['', '*row:a1', 'b1'],
            ['', '*row:a2', 'b2'],
            ['', '*row:', ''],
        ]);
    });

    it('gives a header slot added by Tab in the last slot the scope of its row', () => {
        const editor = editorWith(plugins, twoByTwo());
        editor.caretAfter('b2');
        editor.api.grid.toggleHeader('column');
        editor.caretAfter('b2');

        expect(press(editor.view, 'Tab')).toBe(true);
        expect(layoutOf(editor.view)[2]).toEqual(['*row:', '']);
    });

    it('keeps a spanning slot whole when a column is added through it, and grows its span', () => {
        const editor = editorWith(plugins, [grid(band(slot('wide', { colspan: 2 })), band(slot('a2'), slot('b2')))]);
        editor.caretAfter('a2');

        expect(editor.api.grid.add('column', 'after')).toBe(true);

        const outer = editor.view.state.doc.child(0);
        expect(outer.child(0).childCount).toBe(1);
        expect(outer.child(0).child(0).attrs.colspan).toBe(3);
        expect(layoutOf(editor.view)[1]).toEqual(['a2', '', 'b2']);
    });

    it('turns a slot spanning rows into a header slot whole', () => {
        const editor = editorWith(plugins, [
            grid(band(slot('tall', { rowspan: 2 }), slot('b1')), band(slot('b2')), band(slot('a3'), slot('b3'))),
        ]);
        editor.caretAfter('b3');

        expect(editor.api.grid.toggleHeader('column')).toBe(true);
        expect(layoutOf(editor.view)).toEqual([['*row:tall', 'b1'], ['b2'], ['*row:a3', 'b3']]);
        expect(editor.view.state.doc.child(0).child(0).child(0).attrs.rowspan).toBe(2);
    });

    // The editor never changes a document the host set without telling it.
    it('leaves the header scopes of a document the host sets as they came', () => {
        const editor = editorWith(plugins, [paragraph(text('before'))]);
        const stored = { type: 'headSlot', scope: 'col', children: [paragraph(text('h'))] };

        editor.editor.setDoc({ version: 1, blocks: [grid(band(stored, slot('b')))] });

        expect(layoutOf(editor.view)).toEqual([['*col:h', 'b']]);
        expect(editor.onDocChange).not.toHaveBeenCalled();
    });

    it('does nothing outside a grid', () => {
        const editor = editorWith(plugins, [paragraph(text('text'))]);
        editor.caretAfter('te');
        const before = editor.view.state.doc;

        expect(editor.api.grid.add('column', 'after')).toBe(false);
        expect(editor.api.grid.add('row', 'after')).toBe(false);
        expect(editor.api.grid.removeSelected('column')).toBe(false);
        expect(editor.api.grid.removeSelected('row')).toBe(false);
        expect(editor.api.grid.removeGrid()).toBe(false);
        expect(editor.api.grid.toggleHeader('row')).toBe(false);
        expect(editor.view.state.doc).toBe(before);
    });
});

describe('merging and splitting slots', () => {
    const twoByThree = () => [grid(band(slot('a1'), slot('b1'), slot('c1')), band(slot('a2'), slot('b2'), slot('c2')))];

    /** Each slot of the first grid as `blocks colspan×rowspan`, its blocks' text joined by `/`. */
    const spansOf = (view: EditorView): string[][] =>
        view.state.doc
            .child(0)
            .children.map((row) =>
                row.children.map(
                    (one) =>
                        `${one.children.map((block) => block.textContent).join('/')} ${one.attrs.colspan}×${one.attrs.rowspan}`,
                ),
            );

    it("merges a rectangle of slots into one that keeps each slot's blocks, as one undo step", () => {
        const editor = editorWith(plugins, twoByThree());
        const { view } = editor;
        const { doc } = view.state;
        view.dispatch(view.state.tr.setSelection(slotSelection(doc, slotAt(doc, 'a1'), slotAt(doc, 'b2'))));

        expect(editor.api.grid.canMergeSlots()).toBe(true);
        expect(editor.api.grid.mergeSlots()).toBe(true);

        expect(spansOf(view)).toEqual([['a1/b1/a2/b2 2×2', 'c1 1×1'], ['c2 1×1']]);

        editor.api.history.undo();
        expect(spansOf(view)).toEqual([
            ['a1 1×1', 'b1 1×1', 'c1 1×1'],
            ['a2 1×1', 'b2 1×1', 'c2 1×1'],
        ]);
    });

    it('drops empty slots from the merged one', () => {
        const editor = editorWith(plugins, [grid(band(slot('a1'), slot(''), slot('c1')))]);
        const { view } = editor;
        const { doc } = view.state;
        view.dispatch(view.state.tr.setSelection(slotSelection(doc, slotAt(doc, 'a1'), slotAt(doc, 'c1'))));

        editor.api.grid.mergeSlots();

        expect(spansOf(view)).toEqual([['a1/c1 3×1']]);
    });

    it('splits a merged slot back into single slots, the content staying in the first', () => {
        const editor = editorWith(plugins, [
            grid(band(slot('wide', { colspan: 2 }), slot('c1')), band(slot('a2'), slot('b2'), slot('c2'))),
        ]);
        editor.caretAfter('wi');

        expect(editor.api.grid.canSplitSlot()).toBe(true);
        expect(editor.api.grid.splitSlot()).toBe(true);

        expect(spansOf(editor.view)[0]).toEqual(['wide 1×1', ' 1×1', 'c1 1×1']);
        expect(editor.api.grid.canSplitSlot()).toBe(false);
    });

    it('cannot merge one slot, nor split one that covers a single row and column', () => {
        const editor = editorWith(plugins, twoByThree());
        editor.caretAfter('a1');

        expect(editor.api.grid.canMergeSlots()).toBe(false);
        expect(editor.api.grid.mergeSlots()).toBe(false);
        expect(editor.api.grid.canSplitSlot()).toBe(false);
        expect(editor.api.grid.splitSlot()).toBe(false);
    });

    it('does nothing outside a grid', () => {
        const editor = editorWith(plugins, [paragraph(text('text'))]);
        editor.caretAfter('te');
        const before = editor.view.state.doc;

        expect(editor.api.grid.canMergeSlots()).toBe(false);
        expect(editor.api.grid.canSplitSlot()).toBe(false);
        expect(editor.api.grid.mergeSlots()).toBe(false);
        expect(editor.api.grid.splitSlot()).toBe(false);
        expect(editor.view.state.doc).toBe(before);
    });
});
