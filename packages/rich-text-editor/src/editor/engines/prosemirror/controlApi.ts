/* (c) Copyright Frontify Ltd., all rights reserved. */

import { closeHistory } from 'prosemirror-history';
import { type Node as PmNode, type Schema } from 'prosemirror-model';
import { NodeSelection, Selection, TextSelection } from 'prosemirror-state';
import { type EditorView } from 'prosemirror-view';

import { type EditorControlApi, type FocusPosition, INLINE_PLACEHOLDER, type PluginRegistry } from '#/core';

import { createBlockApi } from './blockApi';
import { type Dispatch } from './dispatch';
import { blockToEngine, valueAttrsFor } from './documentConversion';
import { createGridApi } from './grid';
import { createListApi } from './lists';
import { createMarkApi } from './markApi';
import { type OpenEditors } from './openEditors';
import { createSelectionApi } from './selectionSnapshot';
import { createHistoryApi, createTurnDispatch } from './undoTurn';
import { warnUnknownType } from './warnings';

/**
 * The `EditorControlApi`: the one seam a feature drives the editor through.
 * Every method reads the live view when it runs, so there is no state to keep
 * in sync.
 *
 * The view is reached through a getter because the api is built BEFORE the
 * view: the view's constructor paints the initial node views, which are handed
 * this api. No method is called until the view exists.
 *
 * Layout: `createControlApi` assembles the api from its parts: the selection
 * snapshot (`./selectionSnapshot.ts`), marks (`./markApi.ts`), blocks
 * (`./blockApi.ts`), lists (`./lists.ts`), grids (`./grid.ts`), and history
 * with the undo turn (`./undoTurn.ts`).
 */

/**
 * A block with its content, as `insert` takes one: in place of a selected
 * top-level block or an empty one, or after the top-level block the caret is
 * in, with the caret at its first place for text.
 */
const insertWhole = (view: EditorView, node: PmNode, dispatch: Dispatch): void => {
    const { selection } = view.state;
    const { $from } = selection;
    const top = $from.depth >= 1 ? $from.node(1) : null;
    const transaction = view.state.tr;

    let position: number;
    if (selection instanceof NodeSelection && $from.depth === 0) {
        position = selection.from;
        transaction.replaceWith(position, selection.to, node);
    } else if (top !== null && top.isTextblock && top.content.size === 0) {
        position = $from.before(1);
        transaction.replaceWith(position, $from.after(1), node);
    } else {
        position = top === null ? transaction.doc.content.size : $from.after(1);
        transaction.insert(position, node);
    }

    transaction.setSelection(Selection.near(transaction.doc.resolve(position + 1)));
    dispatch(transaction.scrollIntoView());
    view.focus();
};

/** The first or last place for text, or the document's edge when it has only void blocks. */
const selectionAt = (doc: PmNode, position: FocusPosition): Selection => {
    switch (position) {
        case 'start': {
            return Selection.findFrom(doc.resolve(0), 1, true) ?? Selection.atStart(doc);
        }
        case 'end': {
            return Selection.findFrom(doc.resolve(doc.content.size), -1, true) ?? Selection.atEnd(doc);
        }
    }
};

/** The flat members act on the editor as a whole rather than on one kind of thing in it. */
export const createControlApi = (
    getView: () => EditorView,
    schema: Schema,
    registry: PluginRegistry,
    openEditors: OpenEditors,
): EditorControlApi => {
    const dispatch = createTurnDispatch(getView);

    return {
        selection: createSelectionApi(getView),
        marks: createMarkApi(getView, schema, registry, dispatch),
        blocks: createBlockApi(getView, schema, registry, dispatch),
        lists: createListApi(getView, schema, registry, dispatch),
        grid: createGridApi(getView),
        history: createHistoryApi(getView),

        insert(type, value) {
            const nodeType = schema.nodes[type];
            if (!nodeType) {
                warnUnknownType('insert', type);
                return;
            }
            const view = getView();
            const children: unknown = value?.children;
            if (!nodeType.isInline && Array.isArray(children)) {
                insertWhole(view, blockToEngine({ ...value, type, children }, schema), dispatch);
                return;
            }
            const transaction = view.state.tr;
            const { selection } = view.state;
            // A block goes in AFTER selected text rather than over it; a selected node is replaced.
            if (!nodeType.isInline && !(selection instanceof NodeSelection) && !selection.empty) {
                transaction.setSelection(TextSelection.create(transaction.doc, selection.to));
            }
            // Inline elements keep their value in one attribute; blocks keep theirs flat.
            const engineAttrs = nodeType.isInline ? valueAttrsFor(value) : value;
            // Inline elements carry no marks, so they must not inherit the caret's.
            dispatch(transaction.replaceSelectionWith(nodeType.create(engineAttrs), !nodeType.isInline));
            view.focus();
        },
        insertText(text, marks = {}, options = {}) {
            const undoWith = options.undo ?? 'together';
            const view = getView();
            let transaction = view.state.tr;
            transaction.insertText(text);
            // Measured back from the caret after the insert: a selected block is replaced by a new paragraph, which shifts the text.
            const to = transaction.selection.from;
            const from = to - text.length;
            switch (undoWith) {
                case 'together':
                    break;
                case 'marksFirst':
                    // Closed on both sides: the text is a step of its own, and the marks one after it.
                    dispatch(closeHistory(transaction));
                    transaction = closeHistory(view.state.tr);
                    break;
            }
            for (const [type, value] of Object.entries(marks)) {
                const markType = schema.marks[type];
                if (markType) {
                    // Adding replaces a mark of the same type the caret carried.
                    transaction.addMark(from, to, markType.create(valueAttrsFor(value)));
                } else {
                    warnUnknownType('insertText', type);
                }
            }
            dispatch(transaction);
            view.focus();
        },
        text: {
            beforeCaret() {
                const { selection } = getView().state;
                const { $from, empty } = selection;
                if (!empty || !$from.parent.isTextblock) {
                    return '';
                }
                return $from.parent.textBetween(0, $from.parentOffset, undefined, INLINE_PLACEHOLDER);
            },
            afterCaret() {
                const { selection } = getView().state;
                const { $from, empty } = selection;
                if (!empty || !$from.parent.isTextblock) {
                    return '';
                }
                return $from.parent.textBetween(
                    $from.parentOffset,
                    $from.parent.content.size,
                    undefined,
                    INLINE_PLACEHOLDER,
                );
            },
            deleteBefore(count) {
                const view = getView();
                const { $from, empty } = view.state.selection;
                const length = Math.min(count, $from.parentOffset);
                if (empty && $from.parent.isTextblock && length > 0) {
                    dispatch(view.state.tr.delete($from.pos - length, $from.pos));
                }
            },
        },
        focus(position) {
            const view = getView();
            if (position === undefined) {
                view.focus();
                return;
            }

            view.focus();
            dispatch(view.state.tr.setSelection(selectionAt(view.state.doc, position)).scrollIntoView());
        },
        editors: {
            open(type) {
                openEditors.type = type;
                openEditors.repaint();
            },
            close() {
                openEditors.type = null;
                openEditors.repaint();
            },
        },
        blur() {
            getView().dom.blur();
        },
    };
};
