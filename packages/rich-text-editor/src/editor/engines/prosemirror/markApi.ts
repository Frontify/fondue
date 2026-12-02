/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type Mark as PmMark, type MarkType as PmMarkType, type Schema } from 'prosemirror-model';
import { type EditorState, type Transaction } from 'prosemirror-state';
import { type EditorView } from 'prosemirror-view';

import { type ClearMarksOptions, type ClearMarksScope, type EditorControlApi, type PluginRegistry } from '#/core';

import { type Dispatch } from './dispatch';
import { markValueOf, valueAttrsFor } from './documentConversion';
import { marksAt, textRunsBetween } from './selectionSnapshot';
import { warnUnknownType } from './warnings';

// A mark applied by typing `**bold**` does not come through this api: the
// markdown shortcut builds its own transaction (see keystrokes.ts).

/**
 * The stretch of text around the selection start that carries a mark, or null
 * when the mark is not there. A run is a stretch of consecutive children rather
 * than a single node, because other marks may split the text — so a partly-bold
 * link still counts as one link.
 */
const findMarkRange = (state: EditorState, markType: PmMarkType): { from: number; to: number } | null => {
    const { $from } = state.selection;
    const block = $from.parent;
    if (!block.isTextblock) {
        return null;
    }
    let position = $from.start();
    let runFrom: number | null = null;
    let runTo = position;
    let range: { from: number; to: number } | null = null;
    // The mark the open run carries: a neighbour with other values (a second
    // link right after the first) starts a run of its own.
    let runMark: PmMark | null = null;
    const closeRun = (): void => {
        if (runFrom !== null && $from.pos >= runFrom && $from.pos <= runTo) {
            range = { from: runFrom, to: runTo };
        }
        runFrom = null;
        runMark = null;
    };
    for (let index = 0; index < block.childCount; index++) {
        const child = block.child(index);
        const mark = markType.isInSet(child.marks);
        if (mark && runMark !== null && !mark.eq(runMark)) {
            closeRun();
        }
        if (mark) {
            runFrom ??= position;
            runMark ??= mark;
            runTo = position + child.nodeSize;
        } else {
            closeRun();
        }
        position += child.nodeSize;
    }
    closeRun();
    return range;
};

type MarkToggle = 'caretOff' | 'caretOn' | 'rangeOff' | 'rangeOn';

const markToggleFor = (state: EditorState, type: string): MarkToggle => {
    // Same rule as the toolbar: a mark on only part of the selection counts as off.
    const isOn = marksAt(state)[type]?.coverage === 'all';
    if (state.selection.empty) {
        if (isOn) {
            return 'caretOff';
        }
        return 'caretOn';
    }
    if (isOn) {
        return 'rangeOff';
    }
    return 'rangeOn';
};

const markToggleTransaction = (
    state: EditorState,
    markType: PmMarkType,
    value: Record<string, unknown> | undefined,
): Transaction => {
    const { selection, tr } = state;
    switch (markToggleFor(state, markType.name)) {
        case 'caretOff': {
            return tr.removeStoredMark(markType);
        }
        case 'caretOn': {
            return tr.addStoredMark(markType.create(valueAttrsFor(value)));
        }
        case 'rangeOff': {
            for (const range of selection.ranges) {
                tr.removeMark(range.$from.pos, range.$to.pos, markType);
            }
            return tr;
        }
        case 'rangeOn': {
            const mark = markType.create(valueAttrsFor(value));
            for (const range of selection.ranges) {
                for (const run of textRunsBetween(state.doc, range.$from.pos, range.$to.pos)) {
                    tr.addMark(run.from, run.to, mark);
                }
            }
            return tr;
        }
    }
};

/** The selection, or with scope `'block'` at a caret, its whole text block. */
const clearRangeOf = (state: EditorState, scope: ClearMarksScope): { from: number; to: number } => {
    const { from, to, empty, $from } = state.selection;
    switch (scope) {
        case 'typing': {
            return { from, to };
        }
        case 'block': {
            if (empty && $from.parent.isTextblock) {
                return { from: $from.start(), to: $from.end() };
            }
            return { from, to };
        }
    }
};

/** Whether a mark is *on* is not here: that is a field of the selection snapshot. */
export const createMarkApi = (
    getView: () => EditorView,
    schema: Schema,
    registry: PluginRegistry,
    dispatch: Dispatch,
): EditorControlApi['marks'] => ({
    toggle(type, value) {
        const markType = schema.marks[type];
        if (!markType) {
            warnUnknownType('marks.toggle', type);
            return;
        }
        const view = getView();
        dispatch(markToggleTransaction(view.state, markType, value));
        view.focus();
    },
    set(type, value) {
        const markType = schema.marks[type];
        if (!markType) {
            warnUnknownType('marks.set', type);
            return;
        }
        const view = getView();
        const { selection, tr } = view.state;
        // A mark excludes others of its type, so adding it replaces their value.
        const mark = markType.create(valueAttrsFor(value));
        if (selection.empty) {
            tr.addStoredMark(mark);
        } else {
            for (const range of selection.ranges) {
                tr.addMark(range.$from.pos, range.$to.pos, mark);
            }
        }
        dispatch(tr);
        view.focus();
    },
    remove(type) {
        const markType = schema.marks[type];
        if (!markType) {
            warnUnknownType('marks.remove', type);
            return;
        }
        const view = getView();
        const { selection, tr } = view.state;
        if (selection.empty) {
            tr.removeStoredMark(markType);
        } else {
            for (const range of selection.ranges) {
                tr.removeMark(range.$from.pos, range.$to.pos, markType);
            }
        }
        dispatch(tr);
        view.focus();
    },
    removeAll({ scope = 'typing', keepSurviving = false }: ClearMarksOptions = {}) {
        const view = getView();
        const { state } = view;
        const { empty, $from } = state.selection;
        const range = clearRangeOf(state, scope);
        const keeps = (type: string): boolean => keepSurviving && registry.marks.get(type)?.survivesClear === true;
        const transaction = state.tr;
        // A caret with scope 'typing' covers no text, so only what typing would carry changes.
        if (range.from < range.to) {
            for (const markType of Object.values(schema.marks)) {
                if (!keeps(markType.name)) {
                    transaction.removeMark(range.from, range.to, markType);
                }
            }
        }
        if (empty) {
            const carried = state.storedMarks ?? $from.marks();
            transaction.setStoredMarks(carried.filter((mark) => keeps(mark.type.name)));
        }
        dispatch(transaction);
        view.focus();
    },
    getRun(type) {
        const { state } = getView();
        const markType = schema.marks[type];
        const range = markType ? findMarkRange(state, markType) : null;
        if (!markType || range === null) {
            return null;
        }
        // The run starts at a text node carrying the mark: its attributes are the run's.
        const first = state.doc.resolve(range.from).nodeAfter;
        const mark = first ? markType.isInSet(first.marks) : null;
        return {
            value: mark ? markValueOf(mark) : {},
            // Void nodes contribute nothing, as with the snapshot's text.
            text: state.doc.textBetween(range.from, range.to, ' '),
        };
    },
});
