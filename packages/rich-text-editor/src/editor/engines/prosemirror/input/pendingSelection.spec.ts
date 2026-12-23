/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { type EditorView } from 'prosemirror-view';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { defaultPlugins } from '#/plugins';

import { destroyEditors, editorWith, paragraph, text } from '../testing/testEditor';

const TEXT = 'abcdefgh';
const MOVED_TO = 3;
/** The position of the paragraph's first character. */
const TEXT_START = 1;

const keepBack = (event: Event): void => event.stopImmediatePropagation();

afterEach(() => {
    window.removeEventListener('selectionchange', keepBack, true);
    destroyEditors();
    vi.restoreAllMocks();
});

/** A focused editor that hears of no caret move by itself. */
const focusedEditor = () => {
    const editor = editorWith(defaultPlugins, [paragraph(text(TEXT))]);
    editor.view.focus();
    window.addEventListener('selectionchange', keepBack, true);

    return editor;
};

const moveCaretUnreported = (view: EditorView): void => {
    const textNode = view.dom.querySelector('p')?.firstChild as Node;
    window.getSelection()?.collapse(textNode, MOVED_TO);
};

const editorWithUnreportedCaret = () => {
    const editor = focusedEditor();
    moveCaretUnreported(editor.view);

    return editor;
};

const keydown = (target: HTMLElement, init: KeyboardEventInit): void => {
    target.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }));
};

const pressOutside = (): void => {
    window.document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
};

/** The capture listeners for keys and presses among the calls, as type and listener. */
const inputListeners = (calls: unknown[][]): unknown[][] =>
    calls
        .filter(([type, , capture]) => capture === true && (type === 'keydown' || type === 'pointerdown'))
        .map(([type, listener]) => [type, listener]);

describe('input that comes before the browser reports the caret', () => {
    it('acts where the caret is now', () => {
        const { view } = editorWithUnreportedCaret();

        keydown(view.dom, { key: 'Enter', keyCode: 13 });

        expect(view.state.doc.textBetween(0, view.state.doc.content.size, '|')).toBe('abc|defgh');
    });

    it('keeps the move when a press outside the editor takes focus', () => {
        const { view } = editorWithUnreportedCaret();

        pressOutside();

        expect(view.state.selection.from).toBe(TEXT_START + MOVED_TO);
    });

    it('leaves the selection alone while an input method is at work', () => {
        const { view } = editorWithUnreportedCaret();

        keydown(view.dom, { key: 'Process', keyCode: 229 });

        expect(view.state.selection.from).toBe(TEXT_START);
    });

    it('leaves the selection alone on a press during a composition', () => {
        const { view } = focusedEditor();
        view.dom.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
        moveCaretUnreported(view);

        pressOutside();

        expect(view.state.selection.from).toBe(TEXT_START);
    });

    it('stops listening once the editor is destroyed', () => {
        const added = vi.spyOn(window.document, 'addEventListener');
        const removed = vi.spyOn(window.document, 'removeEventListener');
        focusedEditor();

        destroyEditors();

        expect(inputListeners(added.mock.calls)).toHaveLength(2);
        expect(inputListeners(removed.mock.calls)).toEqual(inputListeners(added.mock.calls));
    });
});
