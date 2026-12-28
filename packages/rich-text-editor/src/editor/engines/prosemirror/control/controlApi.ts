/* (c) Copyright Frontify Ltd., all rights reserved. */

import { closeHistory } from 'prosemirror-history';
import { type Node as PmNode, type ResolvedPos, type Schema } from 'prosemirror-model';
import { NodeSelection, Selection, TextSelection, type Transaction } from 'prosemirror-state';
import { ReplaceStep } from 'prosemirror-transform';
import { type EditorView } from 'prosemirror-view';

import { type EditorControlApi, type FocusPosition, INLINE_PLACEHOLDER, type PluginRegistry } from '#/core';

import { blockToEngine, valueAttrsFor } from '../schema/documentConversion';
import { createGridApi } from '../schema/grid';
import { warnUnknownType } from '../schema/warnings';
import { type OpenEditors } from '../views/openEditors';

import { createBlockApi } from './blockApi';
import { type Dispatch } from './dispatch';
import { createListApi } from './lists';
import { createMarkApi } from './markApi';
import { createSelectionApi } from './selectionSnapshot';
import { createHistoryApi, createTurnDispatch } from './undoTurn';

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
    } else if (top?.isTextblock && top.content.size === 0) {
        position = $from.before(1);
        transaction.replaceWith(position, $from.after(1), node);
    } else {
        if (top === null) {
            position = transaction.doc.content.size;
        } else {
            position = $from.after(1);
        }
        transaction.insert(position, node);
    }

    transaction.setSelection(Selection.near(transaction.doc.resolve(position + 1)));
    dispatch(transaction.scrollIntoView());
    view.focus();
};

/**
 * Puts the caret in the text after the void block just inserted: the next text
 * in the block's container, or a new empty text block right after it.
 */
const continueInText = (transaction: Transaction): void => {
    const { doc, steps } = transaction;
    const insertStep = steps[steps.length - 1];
    if (!(insertStep instanceof ReplaceStep)) {
        return;
    }

    const end = insertStep.from + insertStep.slice.size;
    const $end = doc.resolve(end);
    // Text only: typing would replace a selected void block.
    const nextText = Selection.findFrom($end, 1, true);
    if (nextText !== null && nextText.from <= $end.end()) {
        transaction.setSelection(nextText);
        return;
    }

    const index = $end.index();
    const textBlock = doc.type.contentMatch.defaultType?.createAndFill();
    if (textBlock?.isTextblock && $end.parent.canReplaceWith(index, index, textBlock.type)) {
        transaction.insert(end, textBlock);
        transaction.setSelection(TextSelection.create(transaction.doc, end + 1));
        return;
    }

    if (nextText !== null) {
        transaction.setSelection(nextText);
    }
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

/** The caret's position when it sits in a text block, otherwise null. */
const caretInTextblock = (selection: Selection): ResolvedPos | null => {
    if (selection.empty && selection.$from.parent.isTextblock) {
        return selection.$from;
    }

    return null;
};

/**
 * The `EditorControlApi`: the one seam a feature drives the editor through.
 * Its flat members act on the editor as a whole; every method reads the live view when it runs.
 *
 * @param getView - Read on each call, because the api is built before the view: the view's constructor paints the initial node views, which are handed this api. No method is called until the view exists.
 */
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
            if (nodeType.isInline) {
                // Inline elements carry no marks, so they must not inherit the caret's.
                dispatch(transaction.replaceSelectionWith(nodeType.create(valueAttrsFor(value)), false));
                view.focus();
                return;
            }

            const { selection } = view.state;
            // A block goes in AFTER selected text rather than over it; a selected node is replaced.
            if (!(selection instanceof NodeSelection) && !selection.empty) {
                transaction.setSelection(TextSelection.create(transaction.doc, selection.to));
            }
            transaction.replaceSelectionWith(nodeType.create(value), true);
            if (nodeType.isLeaf) {
                continueInText(transaction);
            }

            dispatch(transaction);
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
                const $caret = caretInTextblock(getView().state.selection);
                if ($caret === null) {
                    return '';
                }

                return $caret.parent.textBetween(0, $caret.parentOffset, undefined, INLINE_PLACEHOLDER);
            },
            afterCaret() {
                const $caret = caretInTextblock(getView().state.selection);
                if ($caret === null) {
                    return '';
                }

                return $caret.parent.textBetween(
                    $caret.parentOffset,
                    $caret.parent.content.size,
                    undefined,
                    INLINE_PLACEHOLDER,
                );
            },
            deleteBefore(count) {
                const view = getView();
                const $caret = caretInTextblock(view.state.selection);
                if ($caret === null) {
                    return;
                }

                const length = Math.min(count, $caret.parentOffset);
                if (length > 0) {
                    dispatch(view.state.tr.delete($caret.pos - length, $caret.pos));
                }
            },
        },
        focus(position) {
            const view = getView();
            view.focus();
            if (position === undefined) {
                return;
            }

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
