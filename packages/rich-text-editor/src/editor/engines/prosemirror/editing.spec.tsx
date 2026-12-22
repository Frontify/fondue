/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { redo, undo, undoDepth } from 'prosemirror-history';
import { TextSelection } from 'prosemirror-state';
import { type EditorView } from 'prosemirror-view';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    ANY_LIST,
    buildPluginRegistry,
    defineBlock,
    defineContent,
    defineInline,
    defineMark,
    definePlugin,
    emptyDocument,
    PARAGRAPH,
    type RteDocumentOf,
    type RtePlugin,
} from '#/core';
import { type MountOptions } from '#/editor/port';

import { mountEditorForTests } from './editing';
import { toEngineDocument } from './schema/documentConversion';
import { destroyEditors, editorWith } from './testing/testEditor';

const COMPOSITION_START = 'compositionstart';
const COMPOSITION_END = 'compositionend';

/**
 * The controlled-`value` protocol: a host hands back the document it was given,
 * and what happens then decides whether the editor is usable at all.
 */
const plugins: RtePlugin[] = [
    definePlugin({
        id: 'tag',
        content: defineContent({
            inlines: {
                tag: defineInline<{ name: string }>({
                    toHtml: ({ name }) => ({ tag: 'span', children: name }),
                    parse: [],
                }),
            },
        }),
    }),
    definePlugin({
        id: 'bold',
        content: defineContent({
            marks: {
                bold: defineMark({
                    toHtml: () => ({ tag: 'strong', children: true }),
                    parse: [{ tag: 'strong' }],
                }),
            },
        }),
    }),
];

const toggleMarksPlugin: RtePlugin = definePlugin({
    id: 'toggle-marks',
    content: defineContent({
        marks: {
            toggleA: defineMark({ toHtml: () => ({ tag: 'strong', children: true }), parse: [] }),
            toggleB: defineMark({ toHtml: () => ({ tag: 'em', children: true }), parse: [] }),
            toggleC: defineMark({ toHtml: () => ({ tag: 'u', children: true }), parse: [] }),
        },
    }),
});

const valuedMarkPlugin: RtePlugin = definePlugin({
    id: 'valued-mark',
    content: defineContent({
        marks: {
            valued: defineMark<{ ref: string }>({
                toHtml: ({ ref }) => ({ tag: 'a', attrs: { href: ref }, children: true }),
                parse: [],
            }),
        },
    }),
});

const voidInlinePlugin: RtePlugin = definePlugin({
    id: 'void-inline',
    content: defineContent({
        inlines: { marker: defineInline({ toHtml: () => ({ tag: 'br' }), parse: [] }) },
    }),
});

const styledPlugin: RtePlugin = definePlugin({
    id: 'styled',
    content: defineContent({
        blocks: {
            styled: defineBlock<{ style: string }>({
                content: 'text',
                defaults: { style: 'large' },
                toHtml: ({ style }) => ({ tag: 'p', attrs: { 'data-style': style }, children: true }),
                parse: [],
            }),
        },
    }),
});

const listsPlugin: RtePlugin = definePlugin({
    id: 'lists',
    content: defineContent({
        blocks: {
            list: defineBlock({
                content: { items: 'listEntry' },
                toHtml: () => ({ tag: 'ul', children: true }),
                parse: [],
            }),
            orderedList: defineBlock({
                content: { items: 'listEntry' },
                toHtml: () => ({ tag: 'ol', children: true }),
                parse: [],
            }),
            listEntry: defineBlock({
                content: { blocks: [PARAGRAPH, ANY_LIST] },
                toHtml: () => ({ tag: 'li', children: true }),
                parse: [],
            }),
        },
    }),
});

const checkablePlugin: RtePlugin = definePlugin({
    id: 'checkable',
    content: defineContent({
        blocks: {
            checkableList: defineBlock({
                content: { items: 'checkEntry' },
                toHtml: () => ({ tag: 'ul', children: true }),
                parse: [],
            }),
            checkEntry: defineBlock<{ checked: boolean }>({
                content: { blocks: [PARAGRAPH, ANY_LIST] },
                defaults: { checked: false },
                toHtml: ({ checked }) => ({ tag: 'li', attrs: { 'data-checked': String(checked) }, children: true }),
                parse: [],
            }),
        },
    }),
});

const paragraph = (text: string): RteDocumentOf => ({
    version: 1,
    blocks: [{ type: PARAGRAPH, children: [{ text }] }],
});

const paragraphs = (...texts: string[]): RteDocumentOf => ({
    version: 1,
    blocks: texts.map((text) => ({ type: PARAGRAPH, children: [{ text }] })),
});

const caretAt = (view: EditorView) => ({
    block: view.state.selection.$from.parent.textContent,
    offset: view.state.selection.$from.parentOffset,
});

const placeCaret = (view: EditorView, position: number) => {
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, position)));
};

const mounted: { destroy(): void }[] = [];

type MountTestOptions = Partial<Pick<MountOptions, 'placeholder' | 'attributes'>>;

const mount = (initialDoc: RteDocumentOf, { placeholder = '', attributes = {} }: MountTestOptions = {}) => {
    const container = window.document.createElement('div');
    window.document.body.append(container);
    const onDocChange = vi.fn<(doc: RteDocumentOf) => void>();
    const onDocApplied = vi.fn<(doc: RteDocumentOf) => void>();

    const { mounted: live, view } = mountEditorForTests({
        container,
        initialDoc,
        registry: buildPluginRegistry(plugins),
        placeholder,
        attributes,
        placeholderClassName: 'placeholder',
        onDocChange,
        onDocApplied,
        onStateChange: () => {},
        viewPortals: { set: () => {}, delete: () => {} },
    });
    mounted.push(live);
    const handle = { ...live.handle, setDoc: live.setDoc };

    const stored = (): RteDocumentOf => {
        const { lastCall } = onDocChange.mock;
        if (lastCall === undefined) {
            throw new Error('The editor has reported no document.');
        }

        return lastCall[0];
    };

    return { handle, onDocChange, onDocApplied, stored, live, view, container };
};

afterEach(() => {
    for (const live of mounted.splice(0)) {
        live.destroy();
    }

    destroyEditors();
    window.document.body.replaceChildren();
});

describe('a document set by the host', () => {
    it('is not reported back to the host', () => {
        const { handle, onDocChange } = mount(emptyDocument());

        handle.setDoc(paragraph('from the host'));

        expect(onDocChange).not.toHaveBeenCalled();
    });

    it('is ignored when it says the same as what is already there', () => {
        const doc = paragraph('settled');
        const { handle, onDocChange } = mount(doc);

        handle.setDoc(structuredClone(doc));

        expect(onDocChange).not.toHaveBeenCalled();
    });

    it('is ignored when the host hands back exactly what the editor reported', () => {
        const { handle, onDocChange, stored } = mount(emptyDocument());
        handle.api.insertText('typed');
        expect(onDocChange).toHaveBeenCalledTimes(1);

        const held = stored();
        onDocChange.mockClear();
        handle.setDoc(held);
        handle.setDoc(structuredClone(held));

        expect(onDocChange).not.toHaveBeenCalled();
    });

    describe('that changes one block', () => {
        it('keeps the caret in its text when the block before it changes', () => {
            const { handle, view } = mount(paragraphs('one', 'two'));
            placeCaret(view, 8);

            handle.setDoc(paragraphs('ONE!', 'two'));

            expect(view.state.doc.textContent).toBe('ONE!two');
            expect(caretAt(view)).toEqual({ block: 'two', offset: 2 });
        });

        it('leaves the caret where it is when a block after it changes', () => {
            const { handle, view } = mount(paragraphs('one', 'two'));
            placeCaret(view, 3);

            handle.setDoc(paragraphs('one', 'TWO!'));

            expect(view.state.doc.textContent).toBe('oneTWO!');
            expect(view.state.selection.from).toBe(3);
        });

        it('shifts the caret by what was inserted before it in its own block', () => {
            const { handle, view } = mount(paragraphs('abcdef'));
            placeCaret(view, 5);

            handle.setDoc(paragraphs('XYabcdef'));

            expect(caretAt(view)).toEqual({ block: 'XYabcdef', offset: 6 });
        });

        it('applies a change that turns an inline element into text', () => {
            const { handle, view } = mount({
                version: 1,
                blocks: [{ type: PARAGRAPH, children: [{ text: 'a' }, { type: 'tag', name: 't' }, { text: 'b' }] }],
            });

            handle.setDoc(paragraphs('ab'));

            expect(view.state.doc.eq(toEngineDocument(paragraphs('ab'), view.state.schema))).toBe(true);
        });

        it('still applies a change that repeats its neighbours', () => {
            const { handle, view } = mount(paragraphs('aa'));

            handle.setDoc(paragraphs('aaa'));

            expect(view.state.doc.textContent).toBe('aaa');
        });
    });

    describe('with keys on the document itself that no plugin declares', () => {
        type DocumentWithMeta = RteDocumentOf & { meta?: string };

        const withMeta = (meta?: string): DocumentWithMeta => {
            const doc: DocumentWithMeta = paragraph('same');
            if (meta !== undefined) {
                doc.meta = meta;
            }

            return doc;
        };

        it('takes the new ones from the host, and reports them with the next edit', () => {
            const { handle, onDocChange, stored } = mount(withMeta('a'));

            handle.setDoc(withMeta('b'));

            expect(onDocChange).not.toHaveBeenCalled();
            expect(handle.document()).toEqual(withMeta('b'));
            handle.api.insertText('!');
            expect(stored()).toMatchObject({ meta: 'b' });
        });

        it('drops the ones the host no longer has', () => {
            const { handle } = mount(withMeta('a'));

            handle.setDoc(withMeta());

            expect(handle.document()).toStrictEqual(paragraph('same'));
        });

        it('leaves the caret where it was when only they changed', () => {
            const { handle, view } = mount(withMeta('a'));
            view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 2)));

            handle.setDoc(withMeta('b'));

            expect(view.state.selection.from).toBe(2);
        });

        it('redraws nothing when only they changed', () => {
            const { handle, view } = mount(withMeta('a'));
            const { state } = view;
            const drawn = view.dom.firstChild;

            handle.setDoc(withMeta('b'));

            expect(view.state).toBe(state);
            expect(view.dom.firstChild).toBe(drawn);
        });

        it('takes them along with new content', () => {
            const { handle } = mount(withMeta('a'));

            const other: DocumentWithMeta = { ...paragraph('other'), meta: 'b' };

            handle.setDoc(other);

            expect(handle.document()).toEqual(other);
        });
    });

    it('still reports the edits the user makes after it', () => {
        const { handle, stored } = mount(emptyDocument());

        handle.setDoc(paragraph('host'));
        handle.api.insertText('!');

        expect(stored()).toEqual(paragraph('host!'));
    });

    it('is not undone by the user undoing their own edits', () => {
        const { handle, view, stored } = mount(paragraph('mine'));
        handle.api.insertText('typed ');

        handle.setDoc(paragraph('from the host'));
        undo(view.state, view.dispatch);

        expect(view.state.doc.textContent).toBe('from the host');
        expect(stored()).toEqual(paragraph('typed mine'));
    });

    it('leaves nothing to undo or redo once it has replaced what the user typed', () => {
        const { handle, view } = mount(paragraph('mine'));
        handle.api.insertText('one ');
        handle.api.insertText('two ');
        undo(view.state, view.dispatch);

        handle.setDoc(paragraph('from the host'));

        expect(undoDepth(view.state)).toBe(0);
        expect(undo(view.state, view.dispatch)).toBe(false);
        expect(redo(view.state, view.dispatch)).toBe(false);
        expect(view.state.doc.textContent).toBe('from the host');
    });

    it('keeps the history of what the user types after it', () => {
        const { handle, view } = mount(paragraph('mine'));
        handle.setDoc(paragraph('from the host'));

        handle.api.insertText('typed ');
        undo(view.state, view.dispatch);

        expect(view.state.doc.textContent).toBe('from the host');
    });

    it('applies a reset to a document the editor reported before, and edits that after', () => {
        const { handle, view, stored } = mount(emptyDocument());
        handle.api.insertText('a');
        const docA = stored();
        handle.api.insertText('b');
        const docB = stored();

        handle.setDoc(docB);
        handle.setDoc(docA);
        expect(view.state.doc.textContent).toBe('a');
        handle.api.insertText('c');

        expect(stored()).toEqual(paragraph('ac'));
    });

    it('applies a document the editor reported before when the host restores it after its own reset', () => {
        const { handle, view, stored } = mount(emptyDocument());
        handle.api.insertText('a');
        const docA = stored();
        handle.setDoc(docA);
        handle.api.insertText('b');
        const docB = stored();

        handle.setDoc(paragraph('from the host'));
        handle.setDoc(docB);

        expect(view.state.doc.textContent).toBe('ab');
    });

    it('applies an earlier reported document after the host hands back a copy of the latest', () => {
        const { handle, view, stored } = mount(emptyDocument());
        handle.api.insertText('a');
        const docA = stored();
        handle.api.insertText('b');

        handle.setDoc(structuredClone(stored()));
        handle.setDoc(docA);

        expect(view.state.doc.textContent).toBe('a');
    });

    it('treats what the editor reports after a reset as newer than it', () => {
        const { handle, view, stored } = mount(emptyDocument());
        handle.api.insertText('a');
        const docA = stored();
        handle.api.insertText('b');
        handle.setDoc(stored());
        handle.setDoc(docA);
        handle.api.insertText('c');
        const docC = stored();
        handle.api.insertText('d');

        handle.setDoc(docC);

        expect(view.state.doc.textContent).toBe('acd');
    });
});

describe('a document set by the host while text is being composed', () => {
    const composing = (view: EditorView, value: boolean): void => {
        let phase = COMPOSITION_END;
        if (value) {
            phase = COMPOSITION_START;
        }

        view.dom.dispatchEvent(new CompositionEvent(phase, { bubbles: true }));
    };
    const FRAME_TIMERS = ['requestAnimationFrame', 'cancelAnimationFrame'] as const;

    beforeEach(() => {
        vi.useFakeTimers({ toFake: [...FRAME_TIMERS] });
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('waits for the composition to end, then applies the latest one', () => {
        const { handle, view } = mount(paragraph('typing'));
        composing(view, true);

        handle.setDoc(paragraph('first'));
        handle.setDoc(paragraph('latest'));
        vi.advanceTimersToNextFrame();

        expect(view.state.doc.textContent).toBe('typing');

        composing(view, false);
        vi.advanceTimersToNextFrame();

        expect(view.state.doc.textContent).toBe('latest');
    });

    it('drops a waiting one when the host hands back what the editor reported', () => {
        const { handle, view, stored } = mount(paragraph('typing'));
        handle.api.insertText('!');
        const reported = stored();
        composing(view, true);

        handle.setDoc(paragraph('reset'));
        handle.setDoc(reported);
        expect(vi.getTimerCount()).toBe(1);
        composing(view, false);
        vi.advanceTimersToNextFrame();

        expect(view.state.doc.textContent).toBe('!typing');
    });

    it('applies a reported document the host restores after one it handed over mid-composition', () => {
        const { handle, view, stored } = mount(paragraph('typing'));
        handle.api.insertText('a');
        const restored = stored();
        handle.api.insertText('b');
        composing(view, true);

        handle.setDoc(paragraph('reset'));
        handle.setDoc(restored);
        expect(vi.getTimerCount()).toBe(1);
        composing(view, false);
        vi.advanceTimersToNextFrame();

        expect(view.state.doc.textContent).toBe('atyping');
    });

    it('treats what the editor reports while one waits as an echo when the host hands it back', () => {
        const { handle, view, stored, onDocApplied } = mount(paragraph('typing'));
        onDocApplied.mockClear();
        composing(view, true);

        handle.setDoc(paragraph('reset'));
        handle.api.insertText('!');
        const reported = stored();
        vi.advanceTimersToNextFrame();
        handle.setDoc(reported);
        composing(view, false);
        vi.advanceTimersToNextFrame();

        expect(vi.getTimerCount()).toBe(0);
        expect(onDocApplied).not.toHaveBeenCalled();
        expect(view.state.doc.textContent).toBe('!typing');
    });

    it('applies the held value over a word composed at the end of the paragraph it rewrites', () => {
        const { handle, view } = mount(paragraph('typing'));
        placeCaret(view, 7);
        composing(view, true);

        handle.setDoc(paragraph('held'));
        handle.api.insertText(' composed');
        composing(view, false);
        vi.advanceTimersToNextFrame();

        expect(view.state.doc.textContent).toBe('held');
        expect(caretAt(view)).toEqual({ block: 'held', offset: 4 });
    });

    it('reports the held change to one paragraph together with the word composed in another', () => {
        const { handle, view, onDocChange } = mount(paragraphs('one', 'two'));
        placeCaret(view, 9);
        composing(view, true);

        handle.setDoc(paragraphs('One.', 'two'));
        handle.api.insertText(' more');
        composing(view, false);
        onDocChange.mockClear();
        vi.advanceTimersToNextFrame();

        expect(handle.document()).toEqual(paragraphs('One.', 'two more'));
        expect(onDocChange).toHaveBeenCalledExactlyOnceWith(paragraphs('One.', 'two more'));
        expect(caretAt(view)).toEqual({ block: 'two more', offset: 8 });
    });

    it('dispatches no change for a held value that says what was there before the composition', () => {
        const { handle, view, onDocChange } = mount(paragraph('typing'));
        placeCaret(view, 7);
        composing(view, true);

        handle.setDoc(paragraph('typing'));
        handle.api.insertText(' composed');
        composing(view, false);
        onDocChange.mockClear();
        const dispatch = vi.spyOn(view, 'dispatch');
        vi.advanceTimersToNextFrame();

        expect(dispatch).not.toHaveBeenCalled();
        expect(view.state.doc.textContent).toBe('typing composed');
        expect(caretAt(view)).toEqual({ block: 'typing composed', offset: 15 });
        expect(onDocChange).toHaveBeenCalledExactlyOnceWith(paragraph('typing composed'));
    });

    it('applies the held value over text composed inside what it changed', () => {
        const { handle, view, onDocChange } = mount(paragraph('typing'));
        placeCaret(view, 4);
        composing(view, true);

        handle.setDoc(paragraph('held'));
        handle.api.insertText('XX');
        composing(view, false);
        onDocChange.mockClear();
        vi.advanceTimersToNextFrame();

        expect(view.state.doc.textContent).toBe('held');
        expect(caretAt(view)).toEqual({ block: 'held', offset: 4 });
        expect(onDocChange).not.toHaveBeenCalled();
    });

    it('removes what a held reset removes and keeps the word composed outside of it', () => {
        const { handle, view } = mount(paragraph('typing'));
        placeCaret(view, 1);
        handle.api.insertText('draft ');
        placeCaret(view, 13);
        composing(view, true);

        handle.setDoc(paragraph('typing'));
        handle.api.insertText(' composed');
        composing(view, false);
        vi.advanceTimersToNextFrame();

        expect(view.state.doc.textContent).toBe('typing composed');
        expect(caretAt(view)).toEqual({ block: 'typing composed', offset: 15 });
    });

    it('dispatches nothing when the host hands back the merged document after more typing', () => {
        const { handle, view, stored } = mount(paragraphs('one', 'two'));
        placeCaret(view, 9);
        composing(view, true);
        handle.setDoc(paragraphs('One.', 'two'));
        handle.api.insertText(' more');
        composing(view, false);
        vi.advanceTimersToNextFrame();
        const merged = stored();
        handle.api.insertText('!');
        const dispatch = vi.spyOn(view, 'dispatch');

        handle.setDoc(merged);

        expect(dispatch).not.toHaveBeenCalled();
        expect(view.state.doc.textContent).toBe('One.two more!');
        expect(caretAt(view)).toEqual({ block: 'two more!', offset: 9 });
    });

    it('takes a document reported mid-composition for an echo after the merge', () => {
        const { handle, view, stored } = mount(paragraphs('typing', 'two'));
        placeCaret(view, 7);
        composing(view, true);
        handle.setDoc(paragraphs('typing', 'Two.'));
        handle.api.insertText(' composed');
        const reported = stored();
        composing(view, false);
        vi.advanceTimersToNextFrame();
        handle.api.insertText('!');
        const dispatch = vi.spyOn(view, 'dispatch');

        handle.setDoc(reported);

        expect(dispatch).not.toHaveBeenCalled();
        expect(handle.document()).toEqual(paragraphs('typing composed!', 'Two.'));
        expect(caretAt(view)).toEqual({ block: 'typing composed!', offset: 16 });
    });

    it('applies a copy of a reported document once when composing went on after it', () => {
        const { handle, view, onDocChange } = mount(paragraph('x'));
        placeCaret(view, 2);
        composing(view, true);
        handle.api.insertText('n');

        handle.setDoc(paragraph('xn'));
        handle.api.insertText('i');
        composing(view, false);
        onDocChange.mockClear();
        vi.advanceTimersToNextFrame();

        expect(view.state.doc.textContent).toBe('xn');
        expect(caretAt(view)).toEqual({ block: 'xn', offset: 2 });
        expect(onDocChange).not.toHaveBeenCalled();
    });

    it('applies a normalized copy of a reported document over the text composed after it', () => {
        const { handle, view, onDocChange } = mount(paragraph('x'));
        placeCaret(view, 2);
        composing(view, true);
        handle.api.insertText('n');

        handle.setDoc(paragraph('Xn'));
        handle.api.insertText('i');
        composing(view, false);
        onDocChange.mockClear();
        vi.advanceTimersToNextFrame();

        expect(view.state.doc.textContent).toBe('Xn');
        expect(caretAt(view)).toEqual({ block: 'Xn', offset: 2 });
        expect(onDocChange).not.toHaveBeenCalled();
    });

    it('applies a normalized copy that replaces a space before the composed text', () => {
        const { handle, view, onDocChange } = mount(paragraph('hello  '));
        placeCaret(view, 8);
        composing(view, true);
        handle.api.insertText('n');

        handle.setDoc(paragraph('hello n'));
        handle.api.insertText('i');
        composing(view, false);
        onDocChange.mockClear();
        vi.advanceTimersToNextFrame();

        expect(view.state.doc.textContent).toBe('hello n');
        expect(caretAt(view)).toEqual({ block: 'hello n', offset: 7 });
        expect(onDocChange).not.toHaveBeenCalled();
    });

    it('applies a copy that adds a letter before the composed one', () => {
        const { handle, view, onDocChange } = mount(paragraph('hello'));
        placeCaret(view, 5);
        composing(view, true);
        handle.api.insertText('l');

        handle.setDoc(paragraph('Helllo'));
        composing(view, false);
        onDocChange.mockClear();
        vi.advanceTimersToNextFrame();

        expect(view.state.doc.textContent).toBe('Helllo');
        expect(caretAt(view)).toEqual({ block: 'Helllo', offset: 5 });
        expect(onDocChange).not.toHaveBeenCalled();
    });

    it('keeps the word composed right after a trailing space the held value trims', () => {
        const { handle, view } = mount(paragraph('typing '));
        placeCaret(view, 8);
        composing(view, true);

        handle.setDoc(paragraph('typing'));
        handle.api.insertText('word');
        composing(view, false);
        vi.advanceTimersToNextFrame();

        expect(view.state.doc.textContent).toBe('typingword');
        expect(caretAt(view)).toEqual({ block: 'typingword', offset: 10 });
    });

    it('drops a waiting one once the editor is destroyed', () => {
        const { handle, view, live } = mount(paragraph('typing'));
        composing(view, true);
        handle.setDoc(paragraph('late'));
        expect(vi.getTimerCount()).toBe(1);

        live.destroy();

        expect(vi.getTimerCount()).toBe(0);
    });
});

describe('a document set by the host while the editor holds more than it reported', () => {
    /** An inline still being made (a draft) at the caret: never part of what the host is handed. */
    const withDraft = () => {
        const editor = mount(paragraph('ab'));
        const { view } = editor;
        const tag = view.state.schema.nodes.tag;
        if (!tag) {
            throw new Error('no tag node');
        }

        view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 2)));
        view.dispatch(view.state.tr.replaceSelectionWith(tag.create({ value: null }), false));

        return editor;
    };
    const drafts = (view: EditorView): number => {
        let count = 0;
        view.state.doc.descendants((node) => {
            if (node.type.name === 'tag' && node.attrs.value === null) {
                count += 1;
            }
        });

        return count;
    };

    it('leaves an open draft, and the caret, alone when it is an echo of what is there', () => {
        const { handle, view, stored } = withDraft();
        const caret = view.state.selection.from;

        handle.setDoc(structuredClone(stored()));

        expect(drafts(view)).toBe(1);
        expect(view.state.selection.from).toBe(caret);
    });

    it('is ignored when it is one the editor reported before, arriving late and in order', () => {
        const { handle, view, stored, onDocChange } = mount(emptyDocument());
        const reported: RteDocumentOf[] = [];

        for (const letter of ['a', 'b', 'c']) {
            handle.api.insertText(letter);
            reported.push(stored());
        }

        const caret = view.state.selection.from;
        onDocChange.mockClear();

        for (const doc of reported) {
            handle.setDoc(doc);
        }

        expect(view.state.doc.textContent).toBe('abc');
        expect(view.state.selection.from).toBe(caret);
        expect(onDocChange).not.toHaveBeenCalled();
    });

    it('dispatches nothing for an echo of a reported document', () => {
        const { handle, view, stored, onDocApplied } = mount(emptyDocument());
        handle.api.insertText('typed');
        const reported = stored();
        const { state } = view;
        const { selection } = state;
        const dispatch = vi.spyOn(view, 'dispatch');
        onDocApplied.mockClear();

        handle.setDoc(reported);

        expect(dispatch).not.toHaveBeenCalled();
        expect(view.state.doc).toBe(state.doc);
        expect(view.state.selection).toBe(selection);
        expect(onDocApplied).not.toHaveBeenCalled();
    });

    it('lets typing continue after a late echo', () => {
        const { handle, view, stored } = mount(emptyDocument());
        handle.api.insertText('a');
        const docA = stored();
        handle.api.insertText('b');

        handle.setDoc(docA);
        handle.api.insertText('c');

        expect(view.state.doc.textContent).toBe('abc');
        expect(stored()).toEqual(paragraph('abc'));
    });
});

describe('undo and redo', () => {
    it('take an edit back and bring it again', () => {
        const { handle, view, stored } = mount(paragraph('text'));
        handle.api.insertText('more ');

        undo(view.state, view.dispatch);
        expect(stored()).toEqual(paragraph('text'));

        redo(view.state, view.dispatch);
        expect(stored()).toEqual(paragraph('more text'));
    });
});

describe('the placeholder', () => {
    const placeholderText = (container: HTMLElement): string | null =>
        container.querySelector('.placeholder')?.getAttribute('data-placeholder') ?? null;

    it('shows on an empty document, and goes once something is typed', () => {
        const { handle, container } = mount(emptyDocument(), { placeholder: 'Write…' });

        expect(placeholderText(container)).toBe('Write…');

        handle.api.insertText('a');
        expect(placeholderText(container)).toBeNull();
    });

    it('changes with `setPlaceholder`, and goes when set to nothing', () => {
        const { live, container } = mount(emptyDocument(), { placeholder: 'Write…' });

        live.setPlaceholder('Something else');
        expect(placeholderText(container)).toBe('Something else');

        live.setPlaceholder('');
        expect(placeholderText(container)).toBeNull();
    });
});

describe('the editable element', () => {
    it('carries the attributes it is mounted with, its class among them', () => {
        const { container } = mount(emptyDocument(), { attributes: { 'aria-label': 'Notes', class: 'content' } });
        const editable = container.querySelector('[contenteditable]');

        expect(editable?.getAttribute('aria-label')).toBe('Notes');
        expect(editable?.classList.contains('content')).toBe(true);
    });

    it('takes new attributes from `setAttributes`, dropping ones no longer given', () => {
        const { live, container } = mount(emptyDocument(), { attributes: { 'aria-label': 'Notes', class: 'two' } });

        live.setAttributes({ 'aria-describedby': 'hint', class: 'three' });
        const editable = container.querySelector('[contenteditable]');

        expect(editable?.hasAttribute('aria-label')).toBe(false);
        expect(editable?.getAttribute('aria-describedby')).toBe('hint');
        expect(editable?.classList.contains('three')).toBe(true);
        expect(editable?.classList.contains('two')).toBe(false);
    });

    it('sets and removes attributes by name through `setEditableAttributes`, keeping the others', () => {
        const { handle, container } = mount(emptyDocument(), { attributes: { 'aria-label': 'Notes' } });
        const editable = container.querySelector('[contenteditable]');

        handle.setEditableAttributes({ 'aria-activedescendant': 'option-1', 'aria-controls': 'list' });
        expect(editable?.getAttribute('aria-activedescendant')).toBe('option-1');
        expect(editable?.getAttribute('aria-controls')).toBe('list');

        handle.setEditableAttributes({ 'aria-activedescendant': null });
        expect(editable?.hasAttribute('aria-activedescendant')).toBe(false);
        expect(editable?.getAttribute('aria-controls')).toBe('list');
        expect(editable?.getAttribute('aria-label')).toBe('Notes');
    });
});

describe('a document set by the host, over generated documents', () => {
    type Random = () => number;

    /** A generated node: a block, a text run or a marker, one shape so a change can restyle a node in place. */
    type GeneratedNode = {
        type?: string;
        text?: string;
        style?: string;
        checked?: boolean;
        toggleA?: true;
        toggleB?: true;
        toggleC?: true;
        valued?: { ref: string };
        children?: GeneratedNode[];
    };

    type GeneratedDocument = { version: 1; blocks: GeneratedNode[] };

    const MARK_PROBABILITY = 0.25;
    const MARKER_PROBABILITY = 0.15;
    const STYLED_BLOCK_PROBABILITY = 0.3;
    const LIST_BLOCK_PROBABILITY = 0.4;
    const NESTED_LIST_PROBABILITY = 0.4;
    const EVEN_ODDS = 0.5;

    const MAX_LIST_DEPTH = 3;
    const FRESH_DOCUMENT_EVERY = 5;
    const SECOND_CHANGE_EVERY = 3;
    const SEED_COUNT = 200;

    /** mulberry32: a small seeded generator, so a failing seed reproduces. */
    const seeded = (seed: number): Random => {
        let state = seed;

        return () => {
            state = (state + 0x6d2b79f5) | 0;
            let t = Math.imul(state ^ (state >>> 15), 1 | state);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;

            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    };
    const below = (random: Random, count: number): number => Math.floor(random() * count);
    const pick = <T,>(random: Random, items: readonly T[]): T => {
        const item = items[below(random, items.length)];
        if (item === undefined) {
            throw new Error('Nothing to pick from.');
        }

        return item;
    };

    /** The generated tree holds plugin attributes the open document type cannot name, so it is cast once here. */
    const toDocument = (generated: GeneratedDocument): RteDocumentOf => generated as RteDocumentOf;

    const TEXTS = ['a', 'ab', 'cde', 'hello ', 'foo bar', '\u{1F600}', 'a\u{1F600}b', 'x\u{1F468}‍\u{1F469}y'];

    const run = (random: Random): GeneratedNode => {
        const result: GeneratedNode = { text: pick(random, TEXTS) };

        if (random() < MARK_PROBABILITY) {
            result.toggleA = true;
        }

        if (random() < MARK_PROBABILITY) {
            result.toggleB = true;
        }

        if (random() < MARK_PROBABILITY) {
            result.toggleC = true;
        }

        if (random() < MARK_PROBABILITY) {
            result.valued = { ref: 'https://example.com' };
        }

        return result;
    };
    const runs = (random: Random): GeneratedNode[] =>
        Array.from({ length: below(random, 4) }, (): GeneratedNode => {
            if (random() < MARKER_PROBABILITY) {
                return { type: 'marker' };
            }

            return run(random);
        });
    const textBlock = (random: Random): GeneratedNode => {
        if (random() < STYLED_BLOCK_PROBABILITY) {
            return {
                type: 'styled',
                style: pick(random, ['large', 'small']),
                children: runs(random),
            };
        }

        return { type: PARAGRAPH, children: runs(random) };
    };
    const item = (random: Random, type: string, depth: number): GeneratedNode => {
        const children: GeneratedNode[] = [{ type: PARAGRAPH, children: runs(random) }];

        if (depth < MAX_LIST_DEPTH && random() < NESTED_LIST_PROBABILITY) {
            children.push(list(random, depth + 1));
        }

        const result: GeneratedNode = { type, children };

        if (type === 'checkEntry') {
            result.checked = random() < EVEN_ODDS;
        }

        return result;
    };
    const list = (random: Random, depth: number): GeneratedNode => {
        const type = pick(random, ['list', 'orderedList', 'checkableList']);
        let itemType = 'listEntry';
        if (type === 'checkableList') {
            itemType = 'checkEntry';
        }

        return {
            type,
            children: Array.from({ length: 1 + below(random, 3) }, () => item(random, itemType, depth)),
        };
    };
    const block = (random: Random): GeneratedNode => {
        if (random() < LIST_BLOCK_PROBABILITY) {
            return list(random, 1);
        }

        return textBlock(random);
    };
    const generate = (random: Random): GeneratedDocument => ({
        version: 1,
        blocks: Array.from({ length: 1 + below(random, 4) }, () => block(random)),
    });

    const textBlocks = (blocks: GeneratedNode[]): GeneratedNode[] =>
        blocks.flatMap((member) => {
            if (member.type === PARAGRAPH || member.type === 'styled') {
                return [member];
            }

            return textBlocks(member.children ?? []);
        });

    /** A small change: one run's text or mark, one block inserted or removed, or one text block restyled. */
    const mutate = (random: Random, doc: GeneratedDocument): GeneratedDocument => {
        const copy = structuredClone(doc);
        const roots = copy.blocks;
        const operation = below(random, 4);

        // Only top-level text blocks: a list item holds paragraphs, never styled blocks.
        const restylable = roots.filter((member) => member.type === PARAGRAPH || member.type === 'styled');

        if (operation === 3 && restylable.length > 0) {
            const target = pick(random, restylable);

            if (target.type === PARAGRAPH) {
                target.type = 'styled';
                target.style = 'small';
            } else {
                target.type = PARAGRAPH;
                delete target.style;
            }

            return copy;
        }

        const withRuns = textBlocks(roots).filter((member) => (member.children ?? []).length > 0);

        if (operation === 0 && withRuns.length > 0) {
            const target = pick(random, pick(random, withRuns).children ?? []);

            if (random() < EVEN_ODDS) {
                target.text = pick(random, TEXTS);
            } else {
                let toggleA: true | undefined;
                if (random() < EVEN_ODDS) {
                    toggleA = true;
                }

                target.toggleA = toggleA;
            }

            return copy;
        }

        const lists = [{ blocks: roots, make: block }];
        const collect = (members: GeneratedNode[]) => {
            for (const member of members) {
                const children = member.children ?? [];

                if (member.type === 'list' || member.type === 'orderedList' || member.type === 'checkableList') {
                    let itemType = 'listEntry';
                    if (member.type === 'checkableList') {
                        itemType = 'checkEntry';
                    }

                    lists.push({
                        blocks: children,
                        make: (r: Random) => item(r, itemType, MAX_LIST_DEPTH),
                    });
                }

                if (children.some((child) => child.children !== undefined)) {
                    collect(children);
                }
            }
        };
        collect(roots);

        const target = pick(random, lists);

        if (operation === 1 && target.blocks.length > 1) {
            target.blocks.splice(below(random, target.blocks.length), 1);
        } else {
            target.blocks.splice(below(random, target.blocks.length + 1), 0, target.make(random));
        }

        return copy;
    };

    const seeds = Array.from({ length: SEED_COUNT }, (_, index) => index + 1);

    it.each(seeds)('lands on exactly the new document (seed %i)', (seed) => {
        const random = seeded(seed);
        const before = generate(random);
        let after: GeneratedDocument;
        if (seed % FRESH_DOCUMENT_EVERY === 0) {
            after = generate(random);
        } else {
            after = mutate(random, before);
        }

        const changesTwice = seed % SECOND_CHANGE_EVERY === 0;

        if (changesTwice) {
            after = mutate(random, after);
        }

        const editor = editorWith(
            [styledPlugin, toggleMarksPlugin, valuedMarkPlugin, voidInlinePlugin, listsPlugin, checkablePlugin],
            toDocument(before).blocks,
        );
        const { view, onDocChange } = editor;

        editor.editor.setDoc(toDocument(after));

        expect(view.state.doc.eq(toEngineDocument(toDocument(after), view.state.schema))).toBe(true);
        expect(onDocChange).not.toHaveBeenCalled();
    });
});

describe('the drop cursor', () => {
    it('shows a 2px line in the primary colour token while something is dragged over the editor', () => {
        const { view } = mount(paragraph('text'));
        // happy-dom has no layout: the pointer position, its rectangle, the editor's size and the offset parent are given.
        Object.defineProperty(view.dom, 'offsetParent', { value: window.document.body });
        Object.defineProperty(view.dom, 'offsetWidth', { value: 100 });
        Object.defineProperty(view.dom, 'offsetHeight', { value: 20 });
        vi.spyOn(view.dom, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 100, 20));
        vi.spyOn(view, 'posAtCoords').mockReturnValue({ pos: 3, inside: 1 });
        vi.spyOn(view, 'coordsAtPos').mockReturnValue({ left: 10, right: 10, top: 0, bottom: 20 });

        view.dom.dispatchEvent(new Event('dragover', { bubbles: true }));

        const cursor = window.document.querySelector<HTMLElement>('.prosemirror-dropcursor-inline');
        expect(cursor?.style.backgroundColor).toBe('var(--color-primary-default)');
        expect(cursor?.style.width).toBe('2px');
    });
});
