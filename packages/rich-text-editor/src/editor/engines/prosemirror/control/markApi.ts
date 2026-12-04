/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type Mark as PmMark, type MarkType as PmMarkType, type Schema } from 'prosemirror-model';
import { type EditorState, type Transaction } from 'prosemirror-state';
import { type EditorView } from 'prosemirror-view';

import { type ClearMarksOptions, type ClearMarksScope, type EditorControlApi, type PluginRegistry } from '#/core';

import { markValueOf, valueAttrsFor } from '../schema/documentConversion';
import { warnUnknownType } from '../schema/warnings';

import { type Dispatch } from './dispatch';
import { marksAt, textRunsBetween } from './selectionSnapshot';

/**
 * The stretch of text around the selection start that carries a mark, or null
 * when the mark is not there. A run is a stretch of consecutive children rather
 * than a single node, because other marks may split the text — so a partly-bold
 * link still counts as one link. The last run that holds the caret wins.
 */
const findMarkRange = (state: EditorState, markType: PmMarkType): { from: number; to: number } | null => {
    const { $from } = state.selection;
    const block = $from.parent;
    if (!block.isTextblock) {
        return null;
    }

    // A neighbour with other mark values (a second link right after the first)
    // starts a run of its own.
    const runs: { from: number; to: number; mark: PmMark }[] = [];
    let position = $from.start();
    for (let index = 0; index < block.childCount; index++) {
        const child = block.child(index);
        const mark = markType.isInSet(child.marks);
        if (mark) {
            const last = runs[runs.length - 1];
            if (last !== undefined && last.to === position && mark.eq(last.mark)) {
                last.to = position + child.nodeSize;
            } else {
                runs.push({ from: position, to: position + child.nodeSize, mark });
            }
        }
        position += child.nodeSize;
    }

    let range: { from: number; to: number } | null = null;
    for (const run of runs) {
        if ($from.pos >= run.from && $from.pos <= run.to) {
            range = { from: run.from, to: run.to };
        }
    }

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

/**
 * Whether a mark is *on* is not here: that is a field of the selection snapshot.
 * Typing `**bold**` does not come through here: the markdown shortcut builds its own transaction (see keystrokes.ts).
 */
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
        if (!markType) {
            return null;
        }

        const range = findMarkRange(state, markType);
        if (range === null) {
            return null;
        }

        // The run starts at a text node carrying the mark: its attributes are the run's.
        const first = state.doc.resolve(range.from).nodeAfter;
        const mark = first ? markType.isInSet(first.marks) : null;
        let value: Record<string, unknown> = {};
        if (mark) {
            value = markValueOf(mark);
        }

        return {
            value,
            // Void nodes contribute nothing, as with the snapshot's text.
            text: state.doc.textBetween(range.from, range.to, ' '),
        };
    },
});
