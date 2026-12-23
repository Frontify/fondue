/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { undo } from 'prosemirror-history';
import { NodeSelection, TextSelection } from 'prosemirror-state';
import { type EditorView } from 'prosemirror-view';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    defineBlock,
    defineContent,
    defineInline,
    defineMark,
    definePlugin,
    isApplePlatform,
    PARAGRAPH,
    type RteBlockNode,
    type RteInlineNode,
    type RtePlugin,
} from '#/core';
import { defaultPlugins, tablePlugin } from '#/plugins';

import { toEngineDocument } from '../schema/documentConversion';
import {
    destroyEditors,
    editorWith,
    paragraph,
    preformattedPlugin,
    tagPlugin,
    text,
    tokenPlugin,
} from '../testing/testEditor';
import { fixturePlugins } from '../testing/testFixtures';

/**
 * The control API is what every feature drives the editor through, so each
 * method is checked by what it does to the document the host is handed.
 */

/** An inline that only exists while its view completes it, so no content declares it. */
const pickerPlugin: RtePlugin = definePlugin({
    id: 'picker',
    drafts: { picker: () => <span data-picker="" /> },
});

/** The inline element types and the text of the host's first block, whatever runs the text comes in. */
type HostParagraph = { types: string[]; text: string };

const hostParagraphOf = (blocks: RteBlockNode[] | null): HostParagraph => {
    // A paragraph holds inlines, never blocks.
    const children = (blocks?.[0]?.children ?? []) as RteInlineNode[];
    const types: string[] = [];
    let text = '';

    for (const child of children) {
        if (child.type === undefined) {
            text += child.text;
        } else {
            types.push(child.type);
        }
    }

    return { types, text };
};

/** A void block of the spec's own: the shipped ones need options or are not in `defaultPlugins`. */
const dividerPlugin: RtePlugin = definePlugin({
    id: 'divider',
    content: defineContent({
        blocks: {
            divider: defineBlock({ toHtml: () => ({ tag: 'hr' }), parse: [{ tag: 'hr' }] }),
        },
    }),
});

/** A block whose parent-side content model holds paragraphs only, as a table cell does. */
const boxPlugin: RtePlugin = definePlugin({
    id: 'box',
    content: defineContent({
        blocks: {
            box: defineBlock({
                content: { blocks: [PARAGRAPH] },
                toHtml: () => ({ tag: 'div', children: true }),
                parse: [{ tag: 'div' }],
            }),
        },
    }),
});

/** A mark of the spec's own that survives a clear: the engine reads the declaration, not the name. */
const pinPlugin: RtePlugin = definePlugin({
    id: 'pin',
    content: defineContent({
        marks: {
            pin: defineMark({ survivesClear: true, toHtml: () => ({ tag: 'span', children: true }), parse: [] }),
        },
    }),
});

const emphasisPlugin: RtePlugin = definePlugin({
    id: 'emphasis',
    content: defineContent({
        marks: {
            emphasis: defineMark({ toHtml: () => ({ tag: 'em', children: true }), parse: [] }),
        },
    }),
});

const plugins: RtePlugin[] = [...defaultPlugins, preformattedPlugin, dividerPlugin, tagPlugin, tokenPlugin()];

/** The engine's own fixtures, never a shipped plugin. */
const fixtures: RtePlugin[] = [...fixturePlugins, dividerPlugin, tagPlugin, pinPlugin, boxPlugin];

const LINK = { href: 'https://example.com' };

const REF = { target: 'somewhere' };
const TOKEN = { id: 'tok:a' };

const FROZEN_TIME = new Date('2026-01-01T00:00:00Z');

afterEach(destroyEditors);

describe('the selection snapshot', () => {
    it('reports a caret as collapsed and covering no text', () => {
        const editor = editorWith(plugins, [paragraph(text('hello'))]);
        editor.caretAfter('hel');

        const { isCollapsed, text: selected } = editor.api.selection.get();

        expect(isCollapsed).toBe(true);
        expect(selected).toBe('');
    });

    it('reports the text a range covers, blocks joined by a space', () => {
        const editor = editorWith(plugins, [paragraph(text('one')), paragraph(text('two'))]);
        editor.selectBetween('ne', 'tw');

        const { isCollapsed, text: selected } = editor.api.selection.get();

        expect(isCollapsed).toBe(false);
        expect(selected).toBe('ne tw');
    });

    it('reports the block the selection is in, with its attributes and without children', () => {
        const editor = editorWith(plugins, [
            { type: 'textStyle', style: 'heading2', align: 'center', children: [{ text: 'Title' }] },
        ]);
        editor.caretAfter('Ti');

        expect(editor.api.selection.get().block).toEqual({ type: 'textStyle', style: 'heading2', align: 'center' });
    });

    it('reports the paragraph inside a list item as the block, and every wrapper innermost first', () => {
        const editor = editorWith(plugins, [
            { type: 'bulletList', children: [{ type: 'listItem', children: [paragraph(text('item'))] }] },
        ]);
        editor.caretAfter('it');

        const { block, blocks } = editor.api.selection.get();

        expect(block).toEqual({ type: 'paragraph' });
        expect(blocks).toEqual([{ type: 'paragraph' }, { type: 'listItem' }, { type: 'bulletList' }]);
    });

    it('reports the lists around the first text block when Select All covers the document', () => {
        const editor = editorWith(plugins, [
            { type: 'bulletList', children: [{ type: 'listItem', children: [paragraph(text('one'))] }] },
        ]);
        editor.selectAll();

        const { blocks } = editor.api.selection.get();

        expect(blocks).toEqual([{ type: 'paragraph' }, { type: 'listItem' }, { type: 'bulletList' }]);
    });

    it('reports a selected void block as the block', () => {
        const editor = editorWith(plugins, [paragraph(text('a')), { type: 'divider' }, paragraph(text('b'))]);
        const { view } = editor;
        view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, 3)));

        const { block, blocks } = editor.api.selection.get();

        expect(block).toEqual({ type: 'divider' });
        expect(blocks).toEqual([{ type: 'divider' }]);
    });

    it('reports a selected unknown block by its type alone, never the stored data it keeps', () => {
        const editor = editorWith(plugins, [
            paragraph(text('a')),
            { type: 'mystery', secret: 'tok', children: [] },
            paragraph(text('b')),
        ]);
        const { view } = editor;
        view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, 3)));

        const { block, blocks } = editor.api.selection.get();

        expect(block).toEqual({ type: '__rteUnknownBlock' });
        expect(blocks).toEqual([{ type: '__rteUnknownBlock' }]);
        expect(JSON.stringify([block, blocks])).not.toContain('tok');
    });

    it('reports a caret or a range of text as a text selection', () => {
        const editor = editorWith(plugins, [paragraph(text('hello'))]);
        editor.select('ell');

        const { kind, grid } = editor.api.selection.get();

        expect(kind).toBe('text');
        expect(grid).toBeNull();
    });

    it('reports a selected void block as a node selection', () => {
        const editor = editorWith(plugins, [paragraph(text('a')), { type: 'divider' }, paragraph(text('b'))]);
        const { view } = editor;
        view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, 3)));

        const { kind, grid } = editor.api.selection.get();

        expect(kind).toBe('node');
        expect(grid).toBeNull();
    });

    it('reports the marks typing at a caret would carry', () => {
        const editor = editorWith(plugins, [paragraph(text('plain '), text('bold', { bold: true }))]);
        editor.caretAfter('bo');

        expect(editor.api.selection.get().marks).toEqual({ bold: { coverage: 'all', value: {} } });
    });

    it('reports a mark toggled at a caret before anything is typed', () => {
        const editor = editorWith(plugins, [paragraph(text('plain'))]);
        editor.caretAfter('pl');

        editor.api.marks.toggle('italic');

        expect(editor.api.selection.get().marks).toEqual({ italic: { coverage: 'all', value: {} } });
    });

    it('reports the marks all of a range carries, a value-carrying one with its value', () => {
        const editor = editorWith(plugins, [
            paragraph(
                text('bold', { bold: true, link: LINK }),
                text(' and ', { link: LINK }),
                text('link', { link: LINK }),
            ),
        ]);
        editor.selectBetween('bold', 'link');

        expect(editor.api.selection.get().marks).toEqual({
            bold: { coverage: 'some' },
            link: { coverage: 'all', value: LINK },
        });
    });

    it('reports a mark only part of a range carries as some', () => {
        const editor = editorWith(plugins, [paragraph(text('half', { bold: true }), text(' plain'))]);
        editor.selectBetween('half', 'plain');

        expect(editor.api.selection.get().marks).toEqual({ bold: { coverage: 'some' } });
    });

    it('reports a mark only part of a range carries as some, and one all of it carries as all', () => {
        const editor = editorWith(plugins, [
            paragraph(text('half', { bold: true, italic: true }), text(' plain', { italic: true })),
        ]);
        editor.selectBetween('half', 'plain');

        expect(editor.api.selection.get().marks).toEqual({
            bold: { coverage: 'some' },
            italic: { coverage: 'all', value: {} },
        });
    });

    it('passes over a plain space between marked words, as the toggle does', () => {
        const editor = editorWith(plugins, [
            paragraph(text('foo', { bold: true }), text(' '), text('bar', { bold: true })),
        ]);
        editor.selectBetween('foo', 'bar');

        expect(editor.api.selection.get().marks).toEqual({ bold: { coverage: 'all', value: {} } });
    });

    it('reports no some coverage at a caret', () => {
        const editor = editorWith(plugins, [paragraph(text('half', { bold: true }), text(' plain'))]);
        editor.caretAfter('half');

        expect(editor.api.selection.get().marks).toEqual({ bold: { coverage: 'all', value: {} } });
    });

    it('reports a mark whose runs carry different values as some', () => {
        const editor = editorWith(plugins, [
            paragraph(text('a', { fontColor: { color: '#ff0000' } }), text('b', { fontColor: { color: '#0000ff' } })),
        ]);
        editor.selectBetween('a', 'b');

        expect(editor.api.selection.get().marks).toEqual({ fontColor: { coverage: 'some' } });
    });

    it('reports a mark whose runs carry one value as all, with that value', () => {
        const editor = editorWith(plugins, [
            paragraph(text('first', { bold: true, link: LINK }), text(' second', { link: LINK })),
        ]);
        editor.selectBetween('first', 'second');

        expect(editor.api.selection.get().marks).toEqual({
            bold: { coverage: 'some' },
            link: { coverage: 'all', value: LINK },
        });
    });

    it('is the same value until the editor state changes', () => {
        const editor = editorWith(plugins, [paragraph(text('hello'))]);

        const before = editor.api.selection.get();
        expect(editor.api.selection.get()).toBe(before);

        editor.select('ell');
        expect(editor.api.selection.get()).not.toBe(before);
    });
});

describe('marks.toggle', () => {
    it('puts a mark on the selected text', () => {
        const editor = editorWith(plugins, [paragraph(text('make this bold'))]);
        editor.select('this');

        editor.api.marks.toggle('bold');

        expect(editor.stored()).toEqual([paragraph(text('make '), text('this', { bold: true }), text(' bold'))]);
    });

    it('takes the mark off text that already carries it', () => {
        const editor = editorWith(plugins, [paragraph(text('bold', { bold: true }))]);
        editor.select('bold');

        editor.api.marks.toggle('bold');

        expect(editor.stored()).toEqual([paragraph(text('bold'))]);
    });

    it('stores the value it is given on the mark', () => {
        const editor = editorWith(plugins, [paragraph(text('a link'))]);
        editor.select('link');

        editor.api.marks.toggle('link', LINK);

        expect(editor.stored()).toEqual([paragraph(text('a '), text('link', { link: LINK }))]);
    });

    it('makes what is typed next at a caret carry the mark', () => {
        const editor = editorWith(plugins, [paragraph(text('ab'))]);
        editor.caretAfter('a');

        editor.api.marks.toggle('bold');
        editor.api.insertText('X');

        expect(editor.stored()).toEqual([paragraph(text('a'), text('X', { bold: true }), text('b'))]);
    });

    it('marks all the text it puts in place of a selected block', () => {
        const editor = editorWith(plugins, [paragraph(text('a')), { type: 'divider' }, paragraph(text('b'))]);
        const { view } = editor;
        view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, 3)));

        editor.api.insertText('XY', { token: TOKEN });

        expect(editor.stored()).toEqual([
            paragraph(text('a')),
            paragraph(text('XY', { token: TOKEN })),
            paragraph(text('b')),
        ]);
    });

    it('puts the mark on the text of a range but never on an inline element in it', () => {
        const editor = editorWith(plugins, [paragraph(text('a'), { type: 'tag', name: 'Ada' }, text('b'))]);
        editor.selectBetween('a', 'b');

        editor.api.marks.toggle('bold');

        expect(editor.stored()).toEqual([
            paragraph(text('a', { bold: true }), { type: 'tag', name: 'Ada' }, text('b', { bold: true })),
        ]);
    });

    it('takes the mark off a range whose text carries it around a line break', () => {
        const editor = editorWith(
            [...plugins, emphasisPlugin],
            [paragraph(text('a', { emphasis: true }), { type: 'break' }, text('b', { emphasis: true }))],
        );
        editor.selectBetween('a', 'b');
        expect(editor.api.selection.get().marks).toHaveProperty('emphasis');

        editor.api.marks.toggle('emphasis');

        expect(editor.stored()).toEqual([paragraph(text('a'), { type: 'break' }, text('b'))]);
        expect(editor.api.selection.get().marks).not.toHaveProperty('emphasis');
    });

    it('puts the mark on a range of blank text', () => {
        const editor = editorWith([...plugins, emphasisPlugin], [paragraph(text('  '))]);
        editor.select('  ');

        editor.api.marks.toggle('emphasis');

        expect(editor.stored()).toEqual([paragraph(text('  ', { emphasis: true }))]);
    });

    it('puts the mark on all of a range only part of which carries it', () => {
        const editor = editorWith(plugins, [paragraph(text('half', { bold: true }), text(' plain'))]);
        editor.selectBetween('half', 'plain');

        editor.api.marks.toggle('bold');

        expect(editor.stored()).toEqual([paragraph(text('half plain', { bold: true }))]);
    });

    it('puts a mark turned on without a value on with its declared defaults', () => {
        const editor = editorWith(
            [
                ...plugins,
                definePlugin({
                    id: 'highlight',
                    content: defineContent({
                        marks: {
                            highlight: defineMark<{ color: string }>({
                                defaults: { color: 'yellow' },
                                toHtml: () => ({ tag: 'mark', children: true }),
                                parse: [],
                            }),
                        },
                    }),
                }),
            ],
            [paragraph(text('note'))],
        );
        editor.select('note');

        editor.api.marks.toggle('highlight');

        expect(editor.stored()).toEqual([paragraph(text('note', { highlight: { color: 'yellow' } }))]);
    });

    it('ignores a mark no plugin provides, and says so while developing', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const editor = editorWith(plugins, [paragraph(text('text'))]);
        editor.select('text');

        editor.api.marks.toggle('unknown');

        expect(editor.onDocChange).not.toHaveBeenCalled();
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('marks.toggle("unknown")'));
        warn.mockRestore();
    });
});

describe('marks.set', () => {
    const RED = { fontColor: { color: '#c5221f' } };
    const BLUE = { fontColor: { color: '#1a73e8' } };

    it('replaces the value the selected text carries', () => {
        const editor = editorWith(plugins, [paragraph(text('red', RED), text(' plain'))]);
        editor.selectBetween('red', 'plain');

        editor.api.marks.set('fontColor', BLUE.fontColor);

        expect(editor.stored()).toEqual([paragraph(text('red plain', BLUE))]);
    });

    it('is one undo step', () => {
        const editor = editorWith(plugins, [paragraph(text('red', RED))]);
        editor.select('red');

        editor.api.marks.set('fontColor', BLUE.fontColor);
        undo(editor.view.state, editor.view.dispatch);

        expect(editor.stored()).toEqual([paragraph(text('red', RED))]);
    });

    it('makes what is typed next at a caret carry the value', () => {
        const editor = editorWith(plugins, [paragraph(text('ab'))]);
        editor.caretAfter('a');

        editor.api.marks.set('fontColor', BLUE.fontColor);
        editor.api.insertText('X');

        expect(editor.stored()).toEqual([paragraph(text('a'), text('X', BLUE), text('b'))]);
    });

    it('ignores a mark no plugin provides, and says so while developing', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const editor = editorWith(plugins, [paragraph(text('text'))]);
        editor.select('text');

        editor.api.marks.set('unknown');

        expect(editor.onDocChange).not.toHaveBeenCalled();
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('marks.set("unknown")'));
        warn.mockRestore();
    });
});

describe('marks.remove', () => {
    const RED = { fontColor: { color: '#ff0000' } };

    it('takes a mark off all of a range only part of which carries it', () => {
        const editor = editorWith(plugins, [paragraph(text('a', RED), text('b'))]);
        editor.selectBetween('a', 'b');

        editor.api.marks.remove('fontColor');

        expect(editor.stored()).toEqual([paragraph(text('ab'))]);
    });

    it('leaves the other marks in place', () => {
        const editor = editorWith(plugins, [paragraph(text('ab', { ...RED, bold: true }))]);
        editor.select('ab');

        editor.api.marks.remove('fontColor');

        expect(editor.stored()).toEqual([paragraph(text('ab', { bold: true }))]);
    });

    it('makes what is typed next at a caret carry no such mark', () => {
        const editor = editorWith(plugins, [paragraph(text('ab', RED))]);
        editor.caretAfter('a');

        editor.api.marks.remove('fontColor');
        editor.api.insertText('X');

        expect(editor.stored()).toEqual([paragraph(text('a', RED), text('X'), text('b', RED))]);
    });

    it('ignores a mark no plugin provides, and says so while developing', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const editor = editorWith(plugins, [paragraph(text('text'))]);
        editor.select('text');

        editor.api.marks.remove('unknown');

        expect(editor.onDocChange).not.toHaveBeenCalled();
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('marks.remove("unknown")'));
        warn.mockRestore();
    });
});

describe('marks.removeAll', () => {
    it('strips every mark from the selected text', () => {
        const editor = editorWith(plugins, [
            paragraph(text('bold', { bold: true, italic: true }), text(' '), text('link', { link: LINK })),
        ]);
        editor.selectBetween('bold', 'link');

        editor.api.marks.removeAll();

        expect(editor.stored()).toEqual([paragraph(text('bold link'))]);
    });

    it('makes what is typed next at a caret carry no marks', () => {
        const editor = editorWith(plugins, [paragraph(text('bold', { bold: true }))]);
        editor.caretAfter('bo');

        editor.api.marks.removeAll();
        editor.api.insertText('X');

        expect(editor.stored()).toEqual([paragraph(text('bo', { bold: true }), text('X'), text('ld', { bold: true }))]);
    });

    it('clears the whole text block around a caret with scope block, and only that block', () => {
        const editor = editorWith(fixtures, [
            paragraph(text('bo', { bold: true }), text('ld', { italic: true })),
            paragraph(text('next', { bold: true })),
        ]);
        editor.caretAfter('bo');

        editor.api.marks.removeAll({ scope: 'block' });

        expect(editor.stored()).toEqual([paragraph(text('bold')), paragraph(text('next', { bold: true }))]);
    });

    it('leaves the text at a caret alone with scope typing, and only stops what is typed next', () => {
        const editor = editorWith(fixtures, [paragraph(text('bold', { bold: true }))]);
        editor.caretAfter('bold');

        editor.api.marks.removeAll({ scope: 'typing' });
        editor.api.insertText('X');

        expect(editor.stored()).toEqual([paragraph(text('bold', { bold: true }), text('X'))]);
    });

    it('clears a range the same with either scope', () => {
        const blocks = [paragraph(text('bold', { bold: true }), text(' it', { italic: true }))];
        const typing = editorWith(fixtures, blocks);
        typing.selectBetween('bold', 'it');
        typing.api.marks.removeAll({ scope: 'typing' });
        const block = editorWith(fixtures, blocks);
        block.selectBetween('bold', 'it');
        block.api.marks.removeAll({ scope: 'block' });

        expect(typing.stored()).toEqual(block.stored());
        expect(block.stored()).toEqual([paragraph(text('bold it'))]);
    });

    it('stops a mark toggled on at a caret from being typed, with scope block', () => {
        const editor = editorWith(fixtures, [paragraph(text('plain'))]);
        editor.caretAfter('plain');
        editor.api.marks.toggle('bold');

        editor.api.marks.removeAll({ scope: 'block' });
        editor.api.insertText('X');

        expect(editor.stored()).toEqual([paragraph(text('plainX'))]);
    });

    it('removes a mark that survives a clear unless `keepSurviving` is set', () => {
        const editor = editorWith(fixtures, [paragraph(text('pinned', { pin: true, ref: REF }))]);
        editor.select('pinned');

        editor.api.marks.removeAll({ scope: 'block' });

        expect(editor.stored()).toEqual([paragraph(text('pinned'))]);
    });

    it('keeps every mark that declares `survivesClear` when `keepSurviving` is set, over a range and at a caret', () => {
        const blocks = [
            paragraph(text('bold', { bold: true, ref: REF, pin: true }), text(' '), text('it', { italic: true })),
        ];
        const range = editorWith(fixtures, blocks);
        range.selectBetween('bold', 'it');
        range.api.marks.removeAll({ scope: 'block', keepSurviving: true });
        const caret = editorWith(fixtures, blocks);
        caret.caretAfter('bo');
        caret.api.marks.removeAll({ scope: 'block', keepSurviving: true });

        const expected = [paragraph(text('bold', { ref: REF, pin: true }), text(' it'))];
        expect(range.stored()).toEqual(expected);
        expect(caret.stored()).toEqual(expected);
    });

    it('with no options strips a range of every mark and, at a caret, only stops what is typed next', () => {
        const range = editorWith(fixtures, [
            paragraph(text('bold', { bold: true, ref: REF, pin: true }), text(' end')),
        ]);
        range.selectBetween('bold', 'end');
        range.api.marks.removeAll();
        const caret = editorWith(fixtures, [paragraph(text('bold', { bold: true, ref: REF, pin: true }))]);
        caret.caretAfter('bold');
        caret.api.marks.removeAll();
        caret.api.insertText('X');

        expect(range.stored()).toEqual([paragraph(text('bold end'))]);
        expect(caret.stored()).toEqual([paragraph(text('bold', { bold: true, ref: REF, pin: true }), text('X'))]);
    });

    it('keeps a mention', () => {
        const mention = { type: 'tag', name: 'Ada' };
        const editor = editorWith(fixtures, [paragraph(text('hi ', { bold: true }), mention)]);
        editor.caretAfter('hi');

        editor.api.marks.removeAll({ scope: 'block' });

        expect(editor.stored()).toEqual([paragraph(text('hi '), mention)]);
    });
});

describe('the run of a mark around a caret', () => {
    const linked = () =>
        editorWith(plugins, [
            paragraph(text('go '), text('he', { link: LINK }), text('re', { link: LINK, bold: true }), text(' now')),
        ]);

    it('is found from a caret at the end edge of a link, where the snapshot reports no link', () => {
        const editor = linked();
        editor.caretAfter('here');

        expect(editor.api.selection.get().marks).not.toHaveProperty('link');
        expect(editor.api.marks.getRun('link')).toEqual({ value: LINK, text: 'here' });
    });

    it('is found from a caret at the start edge of a link', () => {
        const editor = linked();
        editor.caretBefore('here');

        expect(editor.api.marks.getRun('link')).toEqual({ value: LINK, text: 'here' });
    });

    it('spans text other marks split into pieces', () => {
        const editor = linked();
        editor.caretAfter('h');

        expect(editor.api.marks.getRun('link')).toEqual({ value: LINK, text: 'here' });
    });

    it('is null where the mark is not', () => {
        const editor = linked();
        editor.caretAfter('g');

        expect(editor.api.marks.getRun('link')).toBeNull();
        expect(editor.api.marks.getRun('unknown')).toBeNull();
    });
});

describe('blocks.setType', () => {
    it('turns the block at the caret into another type, with the attributes given', () => {
        const editor = editorWith(plugins, [paragraph(text('Title')), paragraph(text('body'))]);
        editor.caretAfter('Ti');

        editor.api.blocks.setType('textStyle', { style: 'heading2' });

        expect(editor.stored()).toEqual([
            { type: 'textStyle', style: 'heading2', children: [{ text: 'Title' }] },
            paragraph(text('body')),
        ]);
    });

    it('turns every block a range touches', () => {
        const editor = editorWith(plugins, [paragraph(text('one')), paragraph(text('two'))]);
        editor.selectBetween('one', 'two');

        editor.api.blocks.setType('quote');

        expect(editor.stored()).toEqual([
            { type: 'quote', children: [{ text: 'one' }] },
            { type: 'quote', children: [{ text: 'two' }] },
        ]);
    });
});

describe('blocks.setType to a block of code', () => {
    it('turns a paragraph into a code block, with its text', () => {
        const editor = editorWith(plugins, [paragraph(text('const a = 1;'))]);
        editor.caretAfter('const');

        editor.api.blocks.setType('preformatted');

        expect(editor.stored()).toEqual([{ type: 'preformatted', children: [{ text: 'const a = 1;' }] }]);
    });

    it('takes the marks off the text, which a code block cannot hold', () => {
        const editor = editorWith(plugins, [
            paragraph(text('a', { bold: true }), text('b', { code: true }), text('c')),
        ]);
        editor.caretAfter('a');

        editor.api.blocks.setType('preformatted');

        expect(editor.stored()).toEqual([{ type: 'preformatted', children: [{ text: 'abc' }] }]);
    });

    it('writes a line break as a new line, and a new line back as a line break', () => {
        const editor = editorWith(plugins, [paragraph(text('a'), { type: 'break' }, text('b'))]);
        editor.caretAfter('a');

        editor.api.blocks.setType('preformatted');

        expect(editor.stored()).toEqual([{ type: 'preformatted', children: [{ text: 'a\nb' }] }]);

        editor.api.blocks.setType('paragraph');

        expect(editor.stored()).toEqual([paragraph(text('a'), { type: 'break' }, text('b'))]);
    });

    it('writes an inline element as the plain text it gives, where a code block cannot hold it', () => {
        const editor = editorWith(plugins, [paragraph(text('hi '), { type: 'tag', name: 'Ada' })]);
        editor.caretAfter('hi');

        editor.api.blocks.setType('preformatted');

        expect(editor.stored()).toEqual([{ type: 'preformatted', children: [{ text: 'hi Ada' }] }]);
    });

    it('keeps an inline element in a block the code block cannot replace', () => {
        const cellParagraph = paragraph(text('cell '), { type: 'tag', name: 'Ada' });
        const editor = editorWith(
            [...defaultPlugins, preformattedPlugin, tablePlugin(), tagPlugin],
            [
                paragraph(text('top')),
                {
                    type: 'table',
                    children: [
                        {
                            type: 'tableRow',
                            children: [{ type: 'tableCell', colspan: 1, rowspan: 1, children: [cellParagraph] }],
                        },
                    ],
                },
            ],
        );
        editor.selectBetween('top', 'cell');

        editor.api.blocks.setType('preformatted');

        expect(editor.stored()).toEqual([
            { type: 'preformatted', children: [{ text: 'top' }] },
            {
                type: 'table',
                children: [
                    {
                        type: 'tableRow',
                        children: [{ type: 'tableCell', colspan: 1, rowspan: 1, children: [cellParagraph] }],
                    },
                ],
            },
        ]);
    });

    it('leaves the alignment of the paragraph behind', () => {
        const editor = editorWith(plugins, [{ type: 'paragraph', align: 'center', children: [{ text: 'a' }] }]);
        editor.caretAfter('a');

        editor.api.blocks.setType('preformatted');

        expect(editor.stored()).toEqual([{ type: 'preformatted', children: [{ text: 'a' }] }]);
    });
});

describe('blocks.canSetType and setType in a parent that cannot hold the type', () => {
    const box = (...children: RteBlockNode[]): RteBlockNode => ({ type: 'box', children }) as RteBlockNode;

    it('is true for a heading on a top-level paragraph', () => {
        const editor = editorWith(fixtures, [paragraph(text('Title'))]);
        editor.caretAfter('Ti');

        expect(editor.api.blocks.canSetType('heading', { level: 2 })).toBe(true);
    });

    it('is false for a heading on a paragraph inside a block that holds only paragraphs', () => {
        const editor = editorWith(fixtures, [box(paragraph(text('Title')))]);
        editor.caretAfter('Ti');

        expect(editor.api.blocks.canSetType('heading', { level: 2 })).toBe(false);
    });

    it('is false for the type the block already is', () => {
        const editor = editorWith(fixtures, [paragraph(text('Title'))]);
        editor.caretAfter('Ti');

        expect(editor.api.blocks.canSetType(PARAGRAPH)).toBe(false);
    });

    it('is false for an unknown type, without a warning', () => {
        const editor = editorWith(fixtures, [paragraph(text('Title'))]);
        editor.caretAfter('Ti');
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

        expect(editor.api.blocks.canSetType('nonexistent')).toBe(false);
        expect(warn).not.toHaveBeenCalled();

        warn.mockRestore();
    });

    it('leaves the document and the selection unchanged', () => {
        const editor = editorWith(fixtures, [paragraph(text('Title'))]);
        editor.caretAfter('Ti');
        const { doc, selection } = editor.view.state;

        editor.api.blocks.canSetType('heading', { level: 2 });

        expect(editor.view.state.doc.eq(doc)).toBe(true);
        expect(editor.view.state.selection.eq(selection)).toBe(true);
    });

    it('leaves the document unchanged when setType targets a type the parent cannot hold', () => {
        const editor = editorWith(fixtures, [box(paragraph(text('Title')))]);
        editor.caretAfter('Ti');
        const { doc } = editor.view.state;

        editor.api.blocks.setType('heading', { level: 2 });

        expect(editor.view.state.doc.eq(doc)).toBe(true);
        expect(editor.stored()).toBeNull();
    });
});

describe('blocks.count', () => {
    it('is the number of blocks of the type in the document', () => {
        const editor = editorWith(plugins, [
            paragraph(text('a')),
            { type: 'divider' },
            paragraph(text('b')),
            { type: 'divider' },
        ]);

        expect(editor.api.blocks.count('divider')).toBe(2);
        expect(editor.api.blocks.count(PARAGRAPH)).toBe(2);
    });

    it('does not count a block nested inside another', () => {
        const box = { type: 'box', children: [paragraph(text('in')), paragraph(text('too'))] } as RteBlockNode;
        const editor = editorWith(fixtures, [paragraph(text('out')), { type: 'divider' }, box]);

        expect(editor.api.blocks.count(PARAGRAPH)).toBe(1);
        expect(editor.api.blocks.count('divider')).toBe(1);
        expect(editor.api.blocks.count('box')).toBe(1);
    });

    it('does not count an inline element', () => {
        const editor = editorWith(plugins, [paragraph(text('a'), { type: 'break' }, text('b'))]);

        expect(editor.api.blocks.count('break')).toBe(0);
    });

    it('is zero for a type the document has none of, and for an unknown type', () => {
        const editor = editorWith(plugins, [paragraph(text('a'))]);

        expect(editor.api.blocks.count('divider')).toBe(0);
        expect(editor.api.blocks.count('nonexistent')).toBe(0);
    });
});

/** The position of the divider in a document of one paragraph holding `a`, then the divider. */
const DIVIDER_SELECTION_START = 3;

const boxOf = (...children: RteBlockNode[]): RteBlockNode => ({ type: 'box', children }) as RteBlockNode;

const listItemOf = (value: string, ...nested: RteBlockNode[]): RteBlockNode =>
    ({ type: 'listItem', children: [paragraph(text(value)), ...nested] }) as RteBlockNode;

const bulletListOf = (...items: RteBlockNode[]): RteBlockNode =>
    ({ type: 'bulletList', children: items }) as RteBlockNode;

const EMPTY_LIST_ITEM = { type: 'listItem', children: [paragraph()] } as RteBlockNode;

const THREE_ITEM_LIST = bulletListOf(listItemOf('one'), listItemOf('two'), listItemOf('three'));

const putCaretAt = (view: EditorView, position: number): void => {
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, position)));
};

type EmptyParagraphCase = {
    name: string;
    blocks: RteBlockNode[];
    /** The position inside the empty block. */
    caret: number;
    inserted: RteBlockNode[];
};

describe('blocks.insertAfter', () => {
    it('puts the block after the block the caret is in, without splitting it', () => {
        const editor = editorWith(plugins, [paragraph(text('ab')), paragraph(text('cd'))]);
        editor.caretAfter('a');

        editor.api.blocks.insertAfter('divider');

        expect(editor.stored()).toEqual([paragraph(text('ab')), { type: 'divider' }, paragraph(text('cd'))]);
    });

    it('puts it after the first block when the caret is at its start', () => {
        const editor = editorWith(plugins, [paragraph(text('ab')), paragraph(text('cd'))]);
        editor.caretBefore('a');

        editor.api.blocks.insertAfter('divider');

        expect(editor.stored()).toEqual([paragraph(text('ab')), { type: 'divider' }, paragraph(text('cd'))]);
    });

    it('puts it after the block the selection ends in', () => {
        const editor = editorWith(plugins, [paragraph(text('ab')), paragraph(text('cd')), paragraph(text('ef'))]);
        editor.selectBetween('ab', 'cd');

        editor.api.blocks.insertAfter('divider');

        expect(editor.stored()).toEqual([
            paragraph(text('ab')),
            paragraph(text('cd')),
            { type: 'divider' },
            paragraph(text('ef')),
        ]);
    });

    it('puts it after a selected block', () => {
        const editor = editorWith(plugins, [paragraph(text('a')), { type: 'divider' }, paragraph(text('b'))]);
        const { view } = editor;
        view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, 3)));

        editor.api.blocks.insertAfter('divider');

        expect(editor.stored()).toEqual([
            paragraph(text('a')),
            { type: 'divider' },
            { type: 'divider' },
            paragraph(text('b')),
        ]);
        expect(editor.view.state.selection).toBeInstanceOf(NodeSelection);
        expect(editor.view.state.selection.from).toBe(DIVIDER_SELECTION_START);
    });

    it('puts it after a selected last block and moves the caret into a new paragraph', () => {
        const editor = editorWith(plugins, [paragraph(text('a')), { type: 'divider' }]);
        const { view } = editor;
        view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, DIVIDER_SELECTION_START)));

        editor.api.blocks.insertAfter('divider');
        editor.api.insertText('X');

        expect(editor.stored()).toEqual([
            paragraph(text('a')),
            { type: 'divider' },
            { type: 'divider' },
            paragraph(text('X')),
        ]);
        expect(editor.view.state.selection).toBeInstanceOf(TextSelection);
    });

    it('puts it after the top-level block that holds a nested block with the caret', () => {
        const editor = editorWith(fixtures, [
            paragraph(text('a')),
            boxOf(paragraph(text('in')), paragraph(text('too'))),
            paragraph(text('b')),
        ]);
        editor.caretAfter('in');

        editor.api.blocks.insertAfter('divider');

        expect(editor.stored()).toEqual([
            paragraph(text('a')),
            boxOf(paragraph(text('in')), paragraph(text('too'))),
            { type: 'divider' },
            paragraph(text('b')),
        ]);
    });

    it('keeps the caret where it was', () => {
        const editor = editorWith(plugins, [paragraph(text('ab')), paragraph(text('cd'))]);
        editor.caretAfter('a');

        editor.api.blocks.insertAfter('divider');
        editor.api.insertText('X');

        expect(editor.stored()).toEqual([paragraph(text('aXb')), { type: 'divider' }, paragraph(text('cd'))]);
    });

    it('adds a text block with the caret in it after a leaf block that ends the document', () => {
        const editor = editorWith(plugins, [paragraph(text('ab'))]);
        editor.caretAfter('a');

        editor.api.blocks.insertAfter('divider');
        editor.api.insertText('X');

        expect(editor.stored()).toEqual([paragraph(text('ab')), { type: 'divider' }, paragraph(text('X'))]);
        expect(editor.view.state.selection).toBeInstanceOf(TextSelection);
    });

    it('leaves the selection when a block follows the leaf block', () => {
        const editor = editorWith(plugins, [paragraph(text('ab')), paragraph(text('cd'))]);
        editor.select('a');
        const { from, to } = editor.view.state.selection;

        editor.api.blocks.insertAfter('divider');

        expect(editor.view.state.selection.from).toBe(from);
        expect(editor.view.state.selection.to).toBe(to);
    });

    it('warns and changes nothing for an unknown type', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const editor = editorWith(plugins, [paragraph(text('ab'))]);
        const { doc } = editor.view.state;

        editor.api.blocks.insertAfter('nonexistent');

        expect(editor.view.state.doc.eq(doc)).toBe(true);
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('blocks.insertAfter("nonexistent")'));
        warn.mockRestore();
    });

    it('fills the content a block needs, so the document stays valid', () => {
        const editor = editorWith(fixtures, [paragraph(text('ab'))]);
        editor.caretAfter('a');

        editor.api.blocks.insertAfter('box');

        expect(() => editor.view.state.doc.check()).not.toThrow();
        expect(editor.api.blocks.count('box')).toBe(1);
    });

    it('warns and changes nothing for an inline type', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const editor = editorWith(plugins, [paragraph(text('a'))]);
        editor.caretAfter('a');
        const { doc } = editor.view.state;

        editor.api.blocks.insertAfter('break');

        expect(editor.view.state.doc.eq(doc)).toBe(true);
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('blocks.insertAfter("break")'));
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('is not a block type'));
        warn.mockRestore();
    });

    it('warns and changes nothing for a block that cannot stand at the top level', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const editor = editorWith(fixtures, [paragraph(text('a'))]);
        editor.caretAfter('a');
        const { doc } = editor.view.state;

        editor.api.blocks.insertAfter('listItem');

        expect(editor.view.state.doc.eq(doc)).toBe(true);
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('blocks.insertAfter("listItem")'));
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('cannot stand at the top level'));
        warn.mockRestore();
    });

    it('splits a list after the item the caret is in and keeps the caret there', () => {
        const editor = editorWith(plugins, [THREE_ITEM_LIST]);
        editor.caretAfter('tw');

        editor.api.blocks.insertAfter('divider');
        editor.api.insertText('X');

        expect(editor.stored()).toEqual([
            bulletListOf(listItemOf('one'), listItemOf('twXo')),
            { type: 'divider' },
            bulletListOf(listItemOf('three')),
        ]);
    });

    it('restores a split list in one undo step', () => {
        const editor = editorWith(plugins, [THREE_ITEM_LIST]);
        editor.caretAfter('tw');

        editor.api.blocks.insertAfter('divider');
        editor.api.history.undo();

        expect(editor.stored()).toEqual([THREE_ITEM_LIST]);
    });

    it('puts it after the whole list when the caret is in the last item', () => {
        const editor = editorWith(plugins, [THREE_ITEM_LIST, paragraph(text('tail'))]);
        editor.caretAfter('thr');

        editor.api.blocks.insertAfter('divider');

        expect(editor.stored()).toEqual([THREE_ITEM_LIST, { type: 'divider' }, paragraph(text('tail'))]);
    });

    it('splits after the top-level item that holds a nested list with the caret', () => {
        const first = listItemOf('one', bulletListOf(listItemOf('deep'), listItemOf('deeper')));
        const editor = editorWith(plugins, [bulletListOf(first, listItemOf('two'))]);
        editor.caretAfter('deep');

        editor.api.blocks.insertAfter('divider');

        expect(editor.stored()).toEqual([bulletListOf(first), { type: 'divider' }, bulletListOf(listItemOf('two'))]);
    });

    it('splits a list after the item the selection ends in', () => {
        const editor = editorWith(plugins, [THREE_ITEM_LIST]);
        editor.selectBetween('one', 'two');

        editor.api.blocks.insertAfter('divider');

        expect(editor.stored()).toEqual([
            bulletListOf(listItemOf('one'), listItemOf('two')),
            { type: 'divider' },
            bulletListOf(listItemOf('three')),
        ]);
    });

    it('replaces an empty paragraph between two blocks and puts the caret after the block', () => {
        const editor = editorWith(plugins, [paragraph(text('a')), paragraph(), paragraph(text('b'))]);
        putCaretAt(editor.view, 4);

        editor.api.blocks.insertAfter('divider');
        editor.api.insertText('X');

        expect(editor.stored()).toEqual([paragraph(text('a')), { type: 'divider' }, paragraph(text('Xb'))]);
    });

    it('puts the caret in the next text, past a void block that follows the replaced paragraph', () => {
        const blocks = [paragraph(text('a')), paragraph(), { type: 'divider' }, paragraph(text('b'))];
        const editor = editorWith(plugins, blocks);
        putCaretAt(editor.view, 4);

        editor.api.blocks.insertAfter('divider');
        editor.api.insertText('X');

        expect(editor.stored()).toEqual([
            paragraph(text('a')),
            { type: 'divider' },
            { type: 'divider' },
            paragraph(text('Xb')),
        ]);
    });

    it('continues in a new text block before a void block when no text follows the replaced paragraph', () => {
        const editor = editorWith(plugins, [paragraph(text('a')), paragraph(), { type: 'divider' }]);
        putCaretAt(editor.view, 4);

        editor.api.blocks.insertAfter('divider');
        editor.api.insertText('X');

        expect(editor.stored()).toEqual([
            paragraph(text('a')),
            { type: 'divider' },
            paragraph(text('X')),
            { type: 'divider' },
        ]);
    });

    it('replaces an empty last paragraph and continues in a new one', () => {
        const editor = editorWith(plugins, [paragraph(text('a')), paragraph()]);
        putCaretAt(editor.view, 4);

        editor.api.blocks.insertAfter('divider');

        expect(editor.stored()).toEqual([paragraph(text('a')), { type: 'divider' }, paragraph()]);
        editor.api.insertText('X');
        expect(editor.stored()).toEqual([paragraph(text('a')), { type: 'divider' }, paragraph(text('X'))]);
    });

    const keptCases: EmptyParagraphCase[] = [
        {
            name: 'an empty last list item and its list',
            blocks: [paragraph(text('a')), bulletListOf(listItemOf('one'), EMPTY_LIST_ITEM), paragraph(text('b'))],
            caret: 13,
            inserted: [
                paragraph(text('a')),
                bulletListOf(listItemOf('one'), EMPTY_LIST_ITEM),
                { type: 'divider' },
                paragraph(text('b')),
            ],
        },
        {
            name: 'an empty first paragraph',
            blocks: [paragraph(), paragraph(text('b'))],
            caret: 1,
            inserted: [paragraph(), { type: 'divider' }, paragraph(text('b'))],
        },
        {
            name: 'an empty paragraph after a block of the inserted type',
            blocks: [paragraph(text('a')), { type: 'divider' }, paragraph(), paragraph(text('b'))],
            caret: 5,
            inserted: [
                paragraph(text('a')),
                { type: 'divider' },
                paragraph(),
                { type: 'divider' },
                paragraph(text('b')),
            ],
        },
        {
            name: 'an empty heading',
            blocks: [
                paragraph(text('a')),
                { type: 'textStyle', style: 'heading2', children: [] } as RteBlockNode,
                paragraph(text('b')),
            ],
            caret: 4,
            inserted: [
                paragraph(text('a')),
                { type: 'textStyle', style: 'heading2', children: [] } as RteBlockNode,
                { type: 'divider' },
                paragraph(text('b')),
            ],
        },
        {
            name: 'an empty block of code',
            blocks: [
                paragraph(text('a')),
                { type: 'preformatted', children: [] } as RteBlockNode,
                paragraph(text('b')),
            ],
            caret: 4,
            inserted: [
                paragraph(text('a')),
                { type: 'preformatted', children: [] } as RteBlockNode,
                { type: 'divider' },
                paragraph(text('b')),
            ],
        },
    ];

    it.each(keptCases)('keeps $name', ({ blocks, caret, inserted }) => {
        const editor = editorWith(plugins, blocks);
        putCaretAt(editor.view, caret);

        editor.api.blocks.insertAfter('divider');

        expect(editor.stored()).toEqual(inserted);
    });

    it('keeps an empty paragraph that a range from the text before it ends in', () => {
        const editor = editorWith(plugins, [paragraph(text('a')), paragraph(), paragraph(text('b'))]);
        const { view } = editor;
        view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 1, 4)));

        editor.api.blocks.insertAfter('divider');

        expect(editor.stored()).toEqual([paragraph(text('a')), paragraph(), { type: 'divider' }, paragraph(text('b'))]);
    });

    it('adds no text block after a block with content of its own that ends the document', () => {
        const editor = editorWith(fixtures, [paragraph(text('a'))]);
        editor.caretAfter('a');

        editor.api.blocks.insertAfter('box');

        expect(editor.stored()).toEqual([paragraph(text('a')), boxOf(paragraph())]);
    });
});

describe('blocks.neighbors', () => {
    it('gives the list on both sides in an item that is not the last', () => {
        const editor = editorWith(plugins, [THREE_ITEM_LIST, paragraph(text('tail'))]);
        editor.caretAfter('tw');

        expect(editor.api.blocks.neighbors()).toEqual({ before: 'bulletList', after: 'bulletList' });
    });

    it('gives the list as before and the next block as after in the last item', () => {
        const editor = editorWith(plugins, [THREE_ITEM_LIST, paragraph(text('tail'))]);
        editor.caretAfter('thr');

        expect(editor.api.blocks.neighbors()).toEqual({ before: 'bulletList', after: 'paragraph' });
    });

    it('gives the block the caret is in as before and the block after it as after', () => {
        const editor = editorWith(plugins, [paragraph(text('a')), { type: 'divider' }, paragraph(text('b'))]);
        editor.caretAfter('a');

        expect(editor.api.blocks.neighbors()).toEqual({ before: 'paragraph', after: 'divider' });
    });

    it('reads from the block the selection ends in', () => {
        const editor = editorWith(plugins, [paragraph(text('a')), paragraph(text('b')), { type: 'divider' }]);
        editor.selectBetween('a', 'b');

        expect(editor.api.blocks.neighbors()).toEqual({ before: 'paragraph', after: 'divider' });
    });

    it('has no after in the last block', () => {
        const editor = editorWith(plugins, [paragraph(text('a')), { type: 'divider' }, paragraph(text('b'))]);
        editor.caretAfter('b');

        expect(editor.api.blocks.neighbors()).toEqual({ before: 'paragraph', after: null });
    });

    it('has the divider as before when it is selected as a node', () => {
        const editor = editorWith(plugins, [paragraph(text('a')), { type: 'divider' }, paragraph(text('b'))]);
        const { view } = editor;
        view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, 3)));

        expect(editor.api.blocks.neighbors()).toEqual({ before: 'divider', after: 'paragraph' });
    });

    it('has the top-level block that holds a nested block with the caret as before', () => {
        const editor = editorWith(fixtures, [paragraph(text('a')), boxOf(paragraph(text('in'))), paragraph(text('b'))]);
        editor.caretAfter('in');

        expect(editor.api.blocks.neighbors()).toEqual({ before: 'box', after: 'paragraph' });
    });

    it('has no before with the selection at the document start, before any block', () => {
        const editor = editorWith(plugins, [paragraph(text('a'))]);
        const { view } = editor;
        view.dispatch(view.state.tr.setSelection(new TextSelection(view.state.doc.resolve(0))));

        expect(editor.api.blocks.neighbors()).toEqual({ before: null, after: 'paragraph' });
    });
});

/** Shift-Enter is the code block's newline key and runs before feature hotkeys, so it cannot show the code case. */
const SPLIT_KEY = 'Mod-Shift-Enter';

const splitOnKeyPlugin = (onSplit: (split: boolean) => void): RtePlugin =>
    definePlugin({
        id: 'split-on-key',
        hotkeys: {
            [SPLIT_KEY]: {
                label: 'Split block',
                run: (api) => {
                    const split = api.blocks.split();
                    onSplit(split);
                    return split;
                },
            },
        },
    });

const pressSplitKey = (view: EditorView): void => {
    const apple = isApplePlatform();
    const event = new KeyboardEvent('keydown', { key: 'Enter', shiftKey: true, metaKey: apple, ctrlKey: !apple });
    view.someProp('handleKeyDown', (handle) => handle(view, event));
};

describe('blocks.split', () => {
    const splitting = (blocks: Parameters<typeof editorWith>[1]) => {
        const splits: boolean[] = [];
        const editor = editorWith(
            [...defaultPlugins, preformattedPlugin, splitOnKeyPlugin((split) => splits.push(split))],
            blocks,
        );

        return { editor, splits };
    };

    it('splits a paragraph at the caret', () => {
        const { editor, splits } = splitting([paragraph(text('onetwo'))]);
        editor.caretAfter('one');

        pressSplitKey(editor.view);

        expect(editor.stored()).toEqual([paragraph(text('one')), paragraph(text('two'))]);
        expect(splits).toEqual([true]);
    });

    it('deletes a selected range before it splits', () => {
        const { editor, splits } = splitting([paragraph(text('abc'))]);
        editor.select('b');

        pressSplitKey(editor.view);

        expect(editor.stored()).toEqual([paragraph(text('a')), paragraph(text('c'))]);
        expect(splits).toEqual([true]);
    });

    it('keeps the alignment on both blocks', () => {
        const { editor, splits } = splitting([{ type: 'paragraph', align: 'center', children: [{ text: 'one' }] }]);
        editor.caretAfter('one');

        pressSplitKey(editor.view);

        expect(editor.stored()).toEqual([
            { type: 'paragraph', align: 'center', children: [{ text: 'one' }] },
            { type: 'paragraph', align: 'center', children: [] },
        ]);
        expect(splits).toEqual([true]);
    });

    it('returns false and leaves a block of code unchanged', () => {
        const { editor, splits } = splitting([{ type: 'preformatted', children: [{ text: 'ab' }] }]);
        editor.caretAfter('a');

        pressSplitKey(editor.view);

        expect(editor.stored()).toBeNull();
        expect(splits).toEqual([false]);
    });
});

describe('lists.split', () => {
    const item = (...children: RteBlockNode[]): RteBlockNode => ({ type: 'listItem', children }) as RteBlockNode;
    const bullets = (...children: RteBlockNode[]): RteBlockNode => ({ type: 'bulletList', children }) as RteBlockNode;

    it('turns an empty top-level item into a paragraph after the list', () => {
        const editor = editorWith(fixtures, [bullets(item(paragraph(text('one'))), item(paragraph()))]);
        // The caret goes to the end of the document: the empty item.
        editor.view.dispatch(editor.view.state.tr.setSelection(TextSelection.atEnd(editor.view.state.doc)));

        expect(editor.api.lists.split()).toBe(true);

        expect(editor.stored()).toEqual([bullets(item(paragraph(text('one')))), paragraph()]);
    });
});

describe('blocks.setType inside a list', () => {
    const item = (...children: RteBlockNode[]): RteBlockNode => ({ type: 'listItem', children }) as RteBlockNode;
    const bullets = (...children: RteBlockNode[]): RteBlockNode => ({ type: 'bulletList', children }) as RteBlockNode;
    const heading = { type: 'textStyle', style: 'heading1', children: [{ text: 'one' }] } as RteBlockNode;
    const headed = (value: string): RteBlockNode =>
        ({ type: 'heading', level: 1, children: [{ text: value }] }) as RteBlockNode;

    it('takes the item out of its list to leave a paragraph', () => {
        const editor = editorWith(plugins, [bullets(item(paragraph(text('one'))))]);
        editor.caretAfter('on');

        editor.api.blocks.setType('paragraph');

        expect(editor.stored()).toEqual([paragraph(text('one'))]);
    });

    it('takes the item out of its list to leave a heading', () => {
        const editor = editorWith(plugins, [bullets(item(paragraph(text('one'))))]);
        editor.caretAfter('on');

        editor.api.blocks.setType('textStyle', { style: 'heading1' });

        expect(editor.stored()).toEqual([heading]);
    });

    it('works for a check list', () => {
        const editor = editorWith(plugins, [
            {
                type: 'checkList',
                children: [{ type: 'checkItem', checked: false, children: [paragraph(text('one'))] }],
            } as RteBlockNode,
        ]);
        editor.caretAfter('on');

        editor.api.blocks.setType('textStyle', { style: 'heading1' });

        expect(editor.stored()).toEqual([heading]);
    });

    it('lifts a nested item all the way out, leaving the rest in place', () => {
        const editor = editorWith(plugins, [
            bullets(item(paragraph(text('outer')), bullets(item(paragraph(text('one')))))),
        ]);
        editor.caretAfter('on');

        editor.api.blocks.setType('textStyle', { style: 'heading1' });

        expect(editor.stored()).toEqual([bullets(item(paragraph(text('outer')))), heading]);
    });

    it('is one undo step', () => {
        const editor = editorWith(plugins, [bullets(item(paragraph(text('one'))))]);
        editor.caretAfter('on');

        editor.api.blocks.setType('textStyle', { style: 'heading1' });
        undo(editor.view.state, editor.view.dispatch);

        expect(editor.stored()).toEqual([bullets(item(paragraph(text('one'))))]);
    });

    it('lifts only the selected items of a list, leaving the others in it', () => {
        const editor = editorWith(fixtures, [
            bullets(item(paragraph(text('one'))), item(paragraph(text('two'))), item(paragraph(text('three')))),
        ]);
        editor.selectBetween('two', 'three');

        editor.api.blocks.setType('paragraph');

        expect(editor.stored()).toEqual([
            bullets(item(paragraph(text('one')))),
            paragraph(text('two')),
            paragraph(text('three')),
        ]);
    });

    it('lifts every list a range spans, and the plain blocks between them stay', () => {
        const editor = editorWith(fixtures, [
            bullets(item(paragraph(text('one')))),
            paragraph(text('between')),
            {
                type: 'numberedList',
                children: [{ type: 'listItem', children: [paragraph(text('two'))] }],
            } as RteBlockNode,
        ]);
        editor.selectBetween('one', 'two');

        editor.api.blocks.setType('heading', { level: 1 });

        expect(editor.stored()).toEqual([headed('one'), headed('between'), headed('two')]);
    });

    it('lifts nested lists across a range, keeping the order', () => {
        const numbered = (...children: RteBlockNode[]): RteBlockNode =>
            ({ type: 'numberedList', children }) as RteBlockNode;
        const editor = editorWith(fixtures, [
            paragraph(text('before')),
            bullets(item(paragraph(text('outer')), numbered(item(paragraph(text('inner')))))),
            bullets(item(paragraph(text('second')))),
            paragraph(text('after')),
        ]);
        editor.selectBetween('before', 'after');

        editor.api.blocks.setType('paragraph');

        expect(editor.stored()).toEqual([
            paragraph(text('before')),
            paragraph(text('outer')),
            paragraph(text('inner')),
            paragraph(text('second')),
            paragraph(text('after')),
        ]);
    });

    it('keeps the selection over the blocks it covered, so one undo takes back every lift', () => {
        const editor = editorWith(fixtures, [
            bullets(item(paragraph(text('one')))),
            bullets(item(paragraph(text('two')))),
        ]);
        editor.selectBetween('one', 'two');

        editor.api.blocks.setType('paragraph');
        const { from, to } = editor.view.state.selection;
        const covered = editor.view.state.doc.textBetween(from, to, ' ');
        undo(editor.view.state, editor.view.dispatch);

        expect(covered).toBe('one two');
        expect(editor.stored()).toEqual([bullets(item(paragraph(text('one')))), bullets(item(paragraph(text('two'))))]);
    });
});

describe('block attributes', () => {
    it('are set on every text block the selection touches', () => {
        const editor = editorWith(plugins, [
            paragraph(text('one')),
            { type: 'textStyle', style: 'heading2', children: [{ text: 'two' }] },
            paragraph(text('three')),
        ]);
        editor.selectBetween('one', 'two');

        editor.api.blocks.updateAttributes({ align: 'center' });

        expect(editor.stored()).toEqual([
            { type: 'paragraph', align: 'center', children: [{ text: 'one' }] },
            { type: 'textStyle', style: 'heading2', align: 'center', children: [{ text: 'two' }] },
            paragraph(text('three')),
        ]);
    });

    it('are set on the paragraph inside a list item', () => {
        const editor = editorWith(plugins, [
            { type: 'bulletList', children: [{ type: 'listItem', children: [paragraph(text('item'))] }] },
        ]);
        editor.caretAfter('it');

        editor.api.blocks.updateAttributes({ align: 'right' });

        expect(editor.stored()).toEqual([
            {
                type: 'bulletList',
                children: [
                    {
                        type: 'listItem',
                        children: [{ type: 'paragraph', align: 'right', children: [{ text: 'item' }] }],
                    },
                ],
            },
        ]);
    });

    it('go back to their defaults on reset, the block type kept', () => {
        const editor = editorWith(plugins, [
            { type: 'paragraph', align: 'center', children: [{ text: 'one' }] },
            { type: 'textStyle', style: 'heading2', align: 'right', children: [{ text: 'two' }] },
        ]);
        editor.selectBetween('one', 'two');

        editor.api.blocks.resetAttributes();

        expect(editor.stored()).toEqual([
            paragraph(text('one')),
            { type: 'textStyle', style: 'heading2', children: [{ text: 'two' }] },
        ]);
    });

    it('report no change when there is nothing to reset', () => {
        const editor = editorWith(plugins, [paragraph(text('plain'))]);
        editor.select('plain');

        editor.api.blocks.resetAttributes();

        expect(editor.onDocChange).not.toHaveBeenCalled();
    });

    it('reports no change when an attribute is set to the value it already has', () => {
        const editor = editorWith(plugins, [{ type: 'paragraph', align: 'center', children: [{ text: 'plain' }] }]);
        editor.select('plain');

        editor.api.blocks.updateAttributes({ align: 'center' });

        expect(editor.onDocChange).not.toHaveBeenCalled();
    });
});

describe('insert', () => {
    it('puts a void inline at the caret, and the caret after it', () => {
        const editor = editorWith(plugins, [paragraph(text('ab'))]);
        editor.caretAfter('a');

        editor.api.insert('break');
        editor.api.insertText('X');

        expect(editor.stored()).toEqual([paragraph(text('a'), { type: 'break' }, text('Xb'))]);
    });

    it('stores the value of an inline flat on it', () => {
        const editor = editorWith(plugins, [paragraph(text('ab'))]);
        editor.caretAfter('a');

        editor.api.insert('tag', { name: 'Ada' });

        expect(editor.stored()).toEqual([paragraph(text('a'), { type: 'tag', name: 'Ada' }, text('b'))]);
    });

    it('replaces the selected text with an inline', () => {
        const editor = editorWith(plugins, [paragraph(text('a-b'))]);
        editor.select('-');

        editor.api.insert('break');

        expect(editor.stored()).toEqual([paragraph(text('a'), { type: 'break' }, text('b'))]);
    });

    it('puts a void block after the selected text rather than over it', () => {
        const editor = editorWith(plugins, [paragraph(text('keep this text'))]);
        editor.select('this');

        editor.api.insert('divider');

        expect(editor.stored()).toEqual([paragraph(text('keep this')), { type: 'divider' }, paragraph(text(' text'))]);
    });

    it('keeps the undeclared keys of a block a void block goes in front of', () => {
        const editor = editorWith(plugins, [{ ...paragraph(text('ab')), foo: 1 }]);
        editor.caretBefore('a');

        editor.api.insert('divider');

        expect(editor.stored()).toEqual([{ type: 'divider' }, { ...paragraph(text('ab')), foo: 1 }]);
    });

    it('keeps the undeclared keys of a block a void block goes after', () => {
        const editor = editorWith(plugins, [{ ...paragraph(text('ab')), foo: 1 }]);
        editor.caretAfter('b');

        editor.api.insert('divider');

        expect(editor.stored()).toEqual([{ ...paragraph(text('ab')), foo: 1 }, { type: 'divider' }]);
    });

    it('keeps the undeclared keys of a block split by a void block on its first half', () => {
        const editor = editorWith(plugins, [{ ...paragraph(text('onetwo')), foo: 1 }]);
        editor.caretAfter('one');

        editor.api.insert('divider');

        expect(editor.stored()).toEqual([
            { ...paragraph(text('one')), foo: 1 },
            { type: 'divider' },
            paragraph(text('two')),
        ]);
    });

    it('stores the declared defaults of an inline without editing UI inserted without a value', () => {
        const editor = editorWith(
            [
                ...plugins,
                definePlugin({
                    id: 'chip',
                    content: defineContent({
                        inlines: {
                            chip: defineInline<{ label: string }>({
                                defaults: { label: 'new' },
                                toHtml: ({ label }) => ({ tag: 'span', children: label }),
                                parse: [],
                            }),
                        },
                    }),
                }),
            ],
            [paragraph(text('ab'))],
        );
        editor.caretAfter('a');

        editor.api.insert('chip');

        expect(editor.stored()).toEqual([paragraph(text('a'), { type: 'chip', label: 'new' }, text('b'))]);
    });

    it('splits the block around a void block inserted mid-text', () => {
        const editor = editorWith(plugins, [paragraph(text('before after'))]);
        editor.caretAfter('before ');

        editor.api.insert('divider');

        expect(editor.stored()).toEqual([paragraph(text('before ')), { type: 'divider' }, paragraph(text('after'))]);
    });

    it('ignores a type no plugin provides, and says so while developing', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const editor = editorWith(plugins, [paragraph(text('ab'))]);

        editor.api.insert('unknown');
        editor.api.blocks.setType('unknown');
        editor.api.lists.toggle('unknown');

        expect(editor.onDocChange).not.toHaveBeenCalled();
        expect(warn.mock.calls.map(([message]) => String(message))).toEqual([
            expect.stringContaining('insert("unknown")'),
            expect.stringContaining('blocks.setType("unknown")'),
            expect.stringContaining('lists.toggle("unknown")'),
        ]);
        warn.mockRestore();
    });

    it('reports the document the editor holds when an inline is inserted at a marked caret', () => {
        const editor = editorWith(plugins, [paragraph(text('ab', { bold: true }))]);
        editor.caretAfter('a');

        editor.api.insert('tag', { name: 'Ada' });

        const reported = toEngineDocument({ version: 1, blocks: editor.stored() ?? [] }, editor.view.state.schema);
        expect(reported.eq(editor.view.state.doc)).toBe(true);
        expect(editor.stored()).toEqual([
            paragraph(text('a', { bold: true }), { type: 'tag', name: 'Ada' }, text('b', { bold: true })),
        ]);
    });
});

describe('a draft', () => {
    it('is in the editor but not in the document the host is handed', () => {
        const editor = editorWith([...plugins, pickerPlugin], [paragraph(text('ab'))]);
        editor.caretAfter('a');

        editor.api.insert('picker');

        expect(editor.view.state.doc.textContent).toBe('ab');
        expect(editor.view.state.doc.firstChild?.childCount).toBe(3);
        expect(editor.view.state.doc.firstChild?.child(1).type.name).toBe('picker');
        expect(hostParagraphOf(editor.stored())).toEqual({ types: [], text: 'ab' });
    });

    it('stays out of the document the host is handed when it is given a value', () => {
        const editor = editorWith([...plugins, pickerPlugin], [paragraph(text('ab'))]);
        editor.caretAfter('a');

        editor.api.insert('picker', { k: 1 });

        expect(editor.view.state.doc.firstChild?.child(1).type.name).toBe('picker');
        expect(hostParagraphOf(editor.stored())).toEqual({ types: [], text: 'ab' });
    });

    it('stays out of the document the host is handed when the host gave it a value', () => {
        const editor = editorWith(
            [...plugins, pickerPlugin],
            [paragraph(text('a'), { type: 'picker', k: 1 }, text('b'))],
        );
        editor.caretAfter('b');

        editor.type('c');

        expect(editor.view.state.doc.firstChild?.child(1).type.name).toBe('picker');
        expect(hostParagraphOf(editor.stored())).toEqual({ types: [], text: 'abc' });
    });
});

describe('history', () => {
    it('has nothing to undo or redo before an edit', () => {
        const { api } = editorWith(plugins, [paragraph()]);

        expect(api.selection.get().history.canUndo).toBe(false);
        expect(api.selection.get().history.canRedo).toBe(false);
    });

    it('undoes an edit and redoes it', () => {
        const editor = editorWith(plugins, [paragraph()]);
        editor.type('hi');

        expect(editor.api.selection.get().history.canUndo).toBe(true);
        editor.api.history.undo();

        expect(editor.stored()).toEqual([paragraph()]);
        expect(editor.api.selection.get().history.canRedo).toBe(true);
        editor.api.history.redo();

        expect(editor.stored()).toEqual([paragraph(text('hi'))]);
    });

    it('takes just a typing rewrite back on undo, as Mod-z does', () => {
        const editor = editorWith(plugins, [paragraph()]);
        editor.type('## ');

        editor.api.history.undo();

        expect(editor.stored()).toEqual([paragraph(text('## '))]);
    });
});

describe('focus', () => {
    it('puts a collapsed caret before the first character and takes focus', () => {
        const editor = editorWith(plugins, [paragraph(text('first')), paragraph(text('last'))]);

        editor.api.focus('start');

        const { selection } = editor.view.state;
        expect(selection).toBeInstanceOf(TextSelection);
        expect(selection.empty).toBe(true);
        expect(selection.from).toBe(1);
        expect(window.document.activeElement).toBe(editor.view.dom);
    });

    it('puts a collapsed caret after the last character of the last paragraph and takes focus', () => {
        const editor = editorWith(plugins, [paragraph(text('first')), paragraph(text('last'))]);

        editor.api.focus('end');

        const { selection } = editor.view.state;
        expect(selection.empty).toBe(true);
        expect(selection.from).toBe(editor.view.state.doc.content.size - 1);
        expect(window.document.activeElement).toBe(editor.view.dom);
    });

    it('keeps a range selected when given no position', () => {
        const editor = editorWith(plugins, [paragraph(text('hello world'))]);
        editor.select('world');

        editor.api.focus();

        expect(editor.api.selection.get().text).toBe('world');
        expect(window.document.activeElement).toBe(editor.view.dom);
    });

    it('lands inside the last paragraph, not on a void block after it', () => {
        const editor = editorWith(plugins, [paragraph(text('one')), paragraph(text('two')), { type: 'divider' }]);

        editor.api.focus('end');

        const { selection } = editor.view.state;
        expect(selection).toBeInstanceOf(TextSelection);
        expect(selection).not.toBeInstanceOf(NodeSelection);
        expect(selection.$from.parent.textContent).toBe('two');
        expect(selection.$from.parentOffset).toBe(3);
    });

    it('lands inside the first paragraph, not on a void block before it', () => {
        const editor = editorWith(plugins, [{ type: 'divider' }, paragraph(text('one'))]);

        editor.api.focus('start');

        const { selection } = editor.view.state;
        expect(selection).toBeInstanceOf(TextSelection);
        expect(selection.$from.parent.textContent).toBe('one');
        expect(selection.$from.parentOffset).toBe(0);
    });

    it.each(['start', 'end'] as const)(
        'puts the caret in the empty paragraph of an empty document at %s',
        (position) => {
            const editor = editorWith(plugins, [paragraph()]);

            editor.api.focus(position);

            const { selection } = editor.view.state;
            expect(selection).toBeInstanceOf(TextSelection);
            expect(selection.empty).toBe(true);
            expect(selection.$from.parent.type.name).toBe('paragraph');
        },
    );

    it.each([
        ['start', 0],
        ['end', 1],
    ] as const)('selects the first or last block of a void-only document at %s', (position, from) => {
        const editor = editorWith(plugins, [{ type: 'divider' }, { type: 'divider' }]);

        editor.api.focus(position);

        const { selection } = editor.view.state;
        expect(selection).toBeInstanceOf(NodeSelection);
        expect(selection.from).toBe(from);
        expect(window.document.activeElement).toBe(editor.view.dom);
    });
});

describe('insertText', () => {
    it('types at the caret with the marks there', () => {
        const editor = editorWith(plugins, [paragraph(text('bold', { bold: true }))]);
        editor.caretAfter('bo');

        editor.api.insertText('XY');

        expect(editor.stored()).toEqual([paragraph(text('boXYld', { bold: true }))]);
    });

    it('replaces the selected text', () => {
        const editor = editorWith(plugins, [paragraph(text('one two three'))]);
        editor.select('two');

        editor.api.insertText('2');

        expect(editor.stored()).toEqual([paragraph(text('one 2 three'))]);
    });

    it('carries the given marks at a caret, beside the ones typing there would', () => {
        const editor = editorWith(plugins, [paragraph(text('bold', { bold: true }))]);
        editor.caretAfter('bo');

        editor.api.insertText('XY', { token: TOKEN });

        expect(editor.stored()).toEqual([
            paragraph(text('bo', { bold: true }), text('XY', { bold: true, token: TOKEN }), text('ld', { bold: true })),
        ]);
    });

    it('replaces the selected text with text that carries the given marks', () => {
        const editor = editorWith(plugins, [paragraph(text('one two three'))]);
        editor.select('two');

        editor.api.insertText('2', { token: TOKEN });

        expect(editor.stored()).toEqual([paragraph(text('one '), text('2', { token: TOKEN }), text(' three'))]);
    });

    it('takes the place of the mark the text went over', () => {
        const OTHER = { id: 'tok:b' };
        const editor = editorWith(plugins, [paragraph(text('docs', { token: TOKEN }))]);
        editor.select('ocs');

        editor.api.insertText('ocs', { token: OTHER });

        expect(editor.stored()).toEqual([paragraph(text('d', { token: TOKEN }), text('ocs', { token: OTHER }))]);
    });

    it('is one undo step, text and marks together', () => {
        const editor = editorWith(plugins, [paragraph(text('one two three'))]);
        editor.select('two');
        const notifiedBefore = editor.onDocChange.mock.calls.length;

        editor.api.insertText('2', { token: TOKEN });

        expect(editor.onDocChange).toHaveBeenCalledTimes(notifiedBefore + 1);
        undo(editor.view.state, editor.view.dispatch);

        expect(editor.stored()).toEqual([paragraph(text('one two three'))]);
    });

    it('ignores a mark type no plugin provides, and says so', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const editor = editorWith(plugins, [paragraph(text('one'))]);
        editor.caretAfter('one');

        editor.api.insertText('!', { nothing: {}, token: TOKEN });

        expect(editor.stored()).toEqual([paragraph(text('one'), text('!', { token: TOKEN }))]);
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('insertText("nothing")'));
        warn.mockRestore();
    });
});

describe('the run of a mark next to another of different value', () => {
    const OTHER = { href: 'https://example.org' };

    it('ends where the value changes — two links side by side are two runs', () => {
        const editor = editorWith(plugins, [paragraph(text('one', { link: LINK }), text('two', { link: OTHER }))]);

        editor.caretAfter('on');
        expect(editor.api.marks.getRun('link')).toEqual({ value: LINK, text: 'one' });

        editor.caretAfter('tw');
        expect(editor.api.marks.getRun('link')).toEqual({ value: OTHER, text: 'two' });
    });
});

describe('blocks.setType with attributes every text block carries', () => {
    it('keeps them on the block it turns', () => {
        const editor = editorWith(plugins, [{ type: 'paragraph', align: 'center', children: [{ text: 'Title' }] }]);
        editor.caretAfter('Ti');

        editor.api.blocks.setType('textStyle', { style: 'heading2' });

        expect(editor.stored()).toEqual([
            { type: 'textStyle', style: 'heading2', align: 'center', children: [{ text: 'Title' }] },
        ]);
    });

    it('keeps each block its own across a range', () => {
        const editor = editorWith(plugins, [
            { type: 'paragraph', align: 'center', children: [{ text: 'one' }] },
            { type: 'paragraph', align: 'right', children: [{ text: 'two' }] },
        ]);
        editor.selectBetween('one', 'two');

        editor.api.blocks.setType('quote');

        expect(editor.stored()).toEqual([
            { type: 'quote', align: 'center', children: [{ text: 'one' }] },
            { type: 'quote', align: 'right', children: [{ text: 'two' }] },
        ]);
    });
});

describe('the commands of one turn', () => {
    const original = [paragraph(text('one')), paragraph(text('two')), paragraph(text('three'))];

    /** A command in each block, so history has no reason to merge them by itself. */
    const formatEach = async (editor: ReturnType<typeof editorWith>, { between }: { between: boolean }) => {
        editor.select('one');
        editor.api.marks.toggle('bold');
        if (between) {
            await Promise.resolve();
        }
        editor.select('two');
        editor.api.marks.toggle('italic');
        if (between) {
            await Promise.resolve();
        }
        editor.select('three');
        editor.api.marks.toggle('underline');
    };

    const countUndos = (editor: ReturnType<typeof editorWith>): number => {
        let steps = 0;
        while (undo(editor.view.state, editor.view.dispatch)) {
            steps++;
        }
        return steps;
    };

    it('are one undo step', async () => {
        const editor = editorWith(fixtures, original);

        await formatEach(editor, { between: false });

        expect(editor.stored()).not.toEqual(original);
        expect(countUndos(editor)).toBe(1);
        expect(editor.stored()).toEqual(original);
    });

    it('are separate steps when each is run in a turn of its own', async () => {
        const editor = editorWith(fixtures, original);

        await formatEach(editor, { between: true });

        expect(countUndos(editor)).toBe(3);
    });

    describe('around typing', () => {
        // History merges typing closer together than its group delay, so the clock is frozen: only closeHistory can separate the steps.
        beforeEach(() => {
            vi.useFakeTimers({ toFake: ['Date'] });
            vi.setSystemTime(FROZEN_TIME);
        });
        afterEach(() => {
            vi.useRealTimers();
        });

        // Mark steps change no range, so history never sees them as adjacent: these commands insert text.
        it('keep the typing right before them as its own step', () => {
            const editor = editorWith(fixtures, [paragraph(text('one'))]);
            editor.caretAfter('one');
            editor.type('x');

            editor.api.insertText('y');
            editor.api.insertText('z');
            undo(editor.view.state, editor.view.dispatch);

            expect(editor.stored()).toEqual([paragraph(text('onex'))]);
        });

        it('keep the typing right after them as its own step', async () => {
            const editor = editorWith(fixtures, [paragraph(text('one'))]);
            editor.caretAfter('one');

            editor.api.insertText('y');
            editor.api.marks.toggle('bold');
            await Promise.resolve();
            editor.type('x');
            undo(editor.view.state, editor.view.dispatch);

            expect(editor.stored()).toEqual([paragraph(text('oney'))]);
        });
    });
});
