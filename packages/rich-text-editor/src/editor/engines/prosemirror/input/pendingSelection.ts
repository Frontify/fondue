/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Plugin } from 'prosemirror-state';
import { type EditorView } from 'prosemirror-view';

/** The input that acts on the selection, or takes focus from it. */
const SELECTION_USING_EVENTS = ['keydown', 'pointerdown'] as const;

/** The `keyCode` an input method reports, also just before and after a composition. */
const INPUT_METHOD_KEY_CODE = 229;

/** ProseMirror's reader of the DOM, which its types leave out. */
type ViewWithDomObserver = EditorView & { domObserver: { flush: () => void } };

const isInputMethodKey = (event: Event): boolean =>
    // oxlint-disable-next-line typescript/no-deprecated -- only `keyCode` reports an input method's keys
    event instanceof KeyboardEvent && event.keyCode === INPUT_METHOD_KEY_CODE;

/**
 * Reads a caret move the browser has not reported yet, before a key or a press acts on it. `selectionchange` arrives
 * after the key that moved the caret, so on a busy page the next input would find the old place, and a press outside
 * the editor would lose the move. It listens on the document, for those presses and ahead of the editor's own key
 * handlers. prosemirror-view 1.43 reads it on keys itself.
 */
export const pendingSelectionPlugin = (): Plugin =>
    new Plugin({
        view: (view) => {
            const { ownerDocument } = view.dom;
            const readSelection = (event: Event): void => {
                if (view.hasFocus() && !view.composing && !isInputMethodKey(event)) {
                    (view as ViewWithDomObserver).domObserver.flush();
                }
            };

            for (const type of SELECTION_USING_EVENTS) {
                ownerDocument.addEventListener(type, readSelection, true);
            }

            return {
                destroy: () => {
                    for (const type of SELECTION_USING_EVENTS) {
                        ownerDocument.removeEventListener(type, readSelection, true);
                    }
                },
            };
        },
    });
