/* (c) Copyright Frontify Ltd., all rights reserved. */

import { chainCommands } from 'prosemirror-commands';
import { closeHistory, redo, undo } from 'prosemirror-history';
import { undoInputRule } from 'prosemirror-inputrules';
import { type Command, type Transaction } from 'prosemirror-state';
import { type EditorView } from 'prosemirror-view';

import { type EditorControlApi } from '#/core';

import { type Dispatch } from './dispatch';

/** Takes a typing rewrite back first, as Backspace right after one does; Mod-z runs it too. */
export const undoStep: Command = chainCommands(undoInputRule, undo);

export const createHistoryApi = (getView: () => EditorView): EditorControlApi['history'] => ({
    undo() {
        const view = getView();
        undoStep(view.state, view.dispatch);
        // The button may disable itself; focus goes back to the text, as after any toolbar command.
        view.focus();
    },
    redo() {
        const view = getView();
        redo(view.state, view.dispatch);
        view.focus();
    },
});

/** The commands of one synchronous turn: none changed the document yet, or the first change the rest join. */
type TurnState = { kind: 'idle' } | { kind: 'joined'; first: Transaction };

/** prosemirror-history joins a transaction carrying this meta into the undo step of the one it names. */
const APPENDED_TRANSACTION_META = 'appendedTransaction';

/** Every change a turn's commands make is one undo step, so a plugin needs no call of its own to group them. */
export const createTurnDispatch = (getView: () => EditorView): Dispatch => {
    let turnState: TurnState = { kind: 'idle' };
    const endTurn = (): void => {
        turnState = { kind: 'idle' };
        const view = getView();
        // Keeps the next input out of the turn's step; a view torn down in the meantime has no next input.
        if (!view.isDestroyed) {
            view.dispatch(closeHistory(view.state.tr));
        }
    };
    const dispatch: Dispatch = (transaction) => {
        switch (turnState.kind) {
            case 'idle': {
                if (transaction.docChanged) {
                    // Keeps the turn's step apart from the edit before it.
                    closeHistory(transaction);
                    turnState = { kind: 'joined', first: transaction };
                    queueMicrotask(endTurn);
                }
                break;
            }
            case 'joined': {
                transaction.setMeta(APPENDED_TRANSACTION_META, turnState.first);
                break;
            }
        }
        getView().dispatch(transaction);
    };

    return dispatch;
};
