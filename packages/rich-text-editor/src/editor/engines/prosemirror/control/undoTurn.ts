/* (c) Copyright Frontify Ltd., all rights reserved. */

import { chainCommands } from 'prosemirror-commands';
import { closeHistory, redo, undo } from 'prosemirror-history';
import { undoInputRule } from 'prosemirror-inputrules';
import { type Command, NodeSelection, Selection, type Transaction } from 'prosemirror-state';
import { type EditorView } from 'prosemirror-view';

import { type EditorControlApi } from '#/core';

import { type Dispatch } from './dispatch';

/** Takes a typing rewrite back first, as Backspace right after one does; Mod-z runs it too. */
export const undoStep: Command = chainCommands(undoInputRule, undo);

/** The text position closest to a selected node, the one before it on a tie, or `null` in a document without text. */
const nearestCaret = ({ $from, $to }: NodeSelection): Selection | null => {
    const before = Selection.findFrom($from, -1, true);
    const after = Selection.findFrom($to, 1, true);

    if (before === null) {
        return after;
    }

    if (after === null || $from.pos - before.to <= after.from - $to.pos) {
        return before;
    }

    return after;
};

/**
 * Redoes the last undone change with the caret in text. prosemirror-history does not record where the selection was
 * after a change, so its own redo can select a block beside it, which the next typed character would replace.
 */
export const redoStep: Command = (state, dispatch) => {
    if (!dispatch) {
        return redo(state);
    }

    return redo(state, (transaction) => {
        const { selection } = transaction;

        if (selection instanceof NodeSelection) {
            transaction.setSelection(nearestCaret(selection) ?? selection);
        }

        dispatch(transaction);
    });
};

export const createHistoryApi = (getView: () => EditorView): EditorControlApi['history'] => ({
    undo() {
        const view = getView();
        undoStep(view.state, view.dispatch);
        // The button may disable itself; focus goes back to the text, as after any toolbar command.
        view.focus();
    },
    redo() {
        const view = getView();
        redoStep(view.state, view.dispatch);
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
