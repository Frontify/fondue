/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { afterEach, describe, expect, it } from 'vitest';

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
});

/** A focused editor whose caret the browser moved without saying so yet. */
const editorWithUnreportedCaret = () => {
    const editor = editorWith(defaultPlugins, [paragraph(text(TEXT))]);
    editor.view.focus();
    window.addEventListener('selectionchange', keepBack, true);
    const textNode = editor.view.dom.querySelector('p')?.firstChild as Node;
    window.getSelection()?.collapse(textNode, MOVED_TO);

    return editor;
};

const keydown = (target: HTMLElement, init: KeyboardEventInit): void => {
    target.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }));
};

describe('input that comes before the browser reports the caret', () => {
    it('acts where the caret is now', () => {
        const { view } = editorWithUnreportedCaret();

        keydown(view.dom, { key: 'Enter', keyCode: 13 });

        expect(view.state.doc.textBetween(0, view.state.doc.content.size, '|')).toBe('abc|defgh');
    });

    it('keeps the move when a press outside the editor takes focus', () => {
        const { view } = editorWithUnreportedCaret();

        window.document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));

        expect(view.state.selection.from).toBe(TEXT_START + MOVED_TO);
    });

    it('leaves the selection alone while an input method is at work', () => {
        const { view } = editorWithUnreportedCaret();

        keydown(view.dom, { key: 'Process', keyCode: 229 });

        expect(view.state.selection.from).toBe(TEXT_START);
    });
});
