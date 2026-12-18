/* (c) Copyright Frontify Ltd., all rights reserved. */

import { redoDepth, undoDepth } from 'prosemirror-history';
import { type Mark as PmMark, type Node as PmNode } from 'prosemirror-model';
import { type EditorState, NodeSelection } from 'prosemirror-state';
import { type EditorView } from 'prosemirror-view';

import { type EditorControlApi, type ReadingDirection, type RteMarkState, type RteSelectionSnapshot } from '#/core';

import { markValueOf, shallowBlock } from '../schema/documentConversion';
import { gridOfSelection, textOfSelectedSlots } from '../schema/grid';

import { textRangeOf } from './textRange';

type TextRun = { from: number; to: number; marks: readonly PmMark[] };

/** Marks live on text only, so inline elements are skipped. */
export const textRunsBetween = (doc: PmNode, from: number, to: number): TextRun[] => {
    const runs: TextRun[] = [];
    doc.nodesBetween(from, to, (node, position) => {
        if (node.isText) {
            runs.push({
                from: Math.max(position, from),
                to: Math.min(position + node.nodeSize, to),
                marks: node.marks,
            });
        }
    });
    return runs;
};

const BLANK_TEXT = /^\s*$/;

/**
 * The marks a caret would type with, or the marks EVERY text in a range
 * carries with one value — a half-bold range is not bold, and a red-and-blue
 * range has no one colour. A range also reports the marks only some of its
 * text carries, or carries with different values.
 */
export const marksAt = (state: EditorState): RteSelectionSnapshot['marks'] => {
    const { from, to, empty, $from } = state.selection;
    if (empty) {
        // Stored marks (a toggle not yet typed into), else what is behind the caret.
        return Object.fromEntries(
            (state.storedMarks ?? $from.marks()).map((mark): [string, RteMarkState] => [
                mark.type.name,
                { coverage: 'all', value: markValueOf(mark) },
            ]),
        );
    }

    const textRuns = textRunsBetween(state.doc, from, to);
    // Whitespace does not decide a mark, unless the whole range is whitespace.
    let counted = textRuns.filter((run) => !BLANK_TEXT.test(state.doc.textBetween(run.from, run.to)));
    if (counted.length === 0) {
        counted = textRuns;
    }
    const runs = counted.map((run) => run.marks);
    const [first = [], ...rest] = runs;
    const carried = first.filter((mark) => rest.every((marks) => mark.isInSet(marks)));
    const marks: RteSelectionSnapshot['marks'] = Object.fromEntries(
        carried.map((mark): [string, RteMarkState] => [mark.type.name, { coverage: 'all', value: markValueOf(mark) }]),
    );
    for (const run of runs) {
        for (const mark of run) {
            if (!(mark.type.name in marks)) {
                marks[mark.type.name] = { coverage: 'some' };
            }
        }
    }
    return marks;
};

/** The direction the browser resolved for the block at `pos`. */
const blockDirectionAt = (view: EditorView, pos: number): ReadingDirection | null => {
    const dom = view.nodeDOM(pos);
    if (dom === null || dom.nodeType !== dom.ELEMENT_NODE) {
        return null;
    }

    // The node is an element here, checked by its nodeType: instanceof fails across realms.
    const element = dom as Element;
    switch (view.dom.ownerDocument.defaultView?.getComputedStyle(element).direction) {
        case 'rtl': {
            return 'rtl';
        }
        case 'ltr': {
            return 'ltr';
        }
        default: {
            return null;
        }
    }
};

type SelectedBlock = { node: PmNode; pos: number };

/** The block the selection is in, and where it starts. */
const selectedBlockAt = (state: EditorState): SelectedBlock | null => {
    const { selection } = state;
    const { $from } = textRangeOf(selection);

    // Down to 1: depth 0 is the document, which is not a block.
    for (let depth = $from.depth; depth >= 1; depth--) {
        const node = $from.node(depth);
        // The innermost node the document accepts as a block. A list item is
        // deliberately out of that group (invariant (4) in schema.ts), so
        // `block` is the paragraph inside an item rather than the item itself.
        if (node.type.spec.group === 'block') {
            return { node, pos: $from.before(depth) };
        }
    }

    // A selected void block (a column break): the selection sits at doc level, so
    // there is no ancestor to have found it as.
    const selected = $from.nodeAfter;
    if (selected?.type.spec.group === 'block') {
        return { node: selected, pos: $from.pos };
    }

    return null;
};

/** The chain of blocks around the selection, and which of them is *the* one. */
const blocksAt = (state: EditorState): Pick<RteSelectionSnapshot, 'block' | 'blocks'> => {
    const { selection } = state;
    const { $from } = textRangeOf(selection);
    const blocks: RteSelectionSnapshot['blocks'] = [];

    for (let depth = $from.depth; depth >= 1; depth--) {
        blocks.push(shallowBlock($from.node(depth)));
    }

    const selected = selectedBlockAt(state);
    if (selected === null) {
        return { block: null, blocks };
    }

    const block = shallowBlock(selected.node);
    if (selected.node === $from.nodeAfter) {
        blocks.unshift(block);
    }

    return { block, blocks };
};

const kindOf = (state: EditorState, grid: RteSelectionSnapshot['grid']): RteSelectionSnapshot['kind'] => {
    if (grid !== null) {
        return 'grid';
    }
    return state.selection instanceof NodeSelection ? 'node' : 'text';
};

const selectedTextOf = (state: EditorState, grid: RteSelectionSnapshot['grid']): string => {
    const { selection } = state;
    if (selection.empty) {
        return '';
    }
    // Selected slots are read one by one, so slots outside the selection stay out.
    if (grid !== null) {
        return textOfSelectedSlots(state.doc, selection);
    }
    // Void nodes (a mention, a line break) contribute nothing: only readable text.
    return state.doc.textBetween(selection.from, selection.to, ' ');
};

const snapshotOf = (state: EditorState): RteSelectionSnapshot => {
    const grid = gridOfSelection(state.selection);
    return {
        kind: kindOf(state, grid),
        grid,
        isCollapsed: state.selection.empty,
        text: selectedTextOf(state, grid),
        ...blocksAt(state),
        marks: marksAt(state),
        history: { canUndo: undoDepth(state) > 0, canRedo: redoDepth(state) > 0 },
    };
};

export const createSelectionApi = (getView: () => EditorView): EditorControlApi['selection'] => {
    // Every feature's UI reads the same snapshot, so it is built once per
    // (immutable, hence identity-keyed) editor state.
    let cached: { state: EditorState; snapshot: RteSelectionSnapshot } | null = null;

    return {
        get() {
            const { state } = getView();
            if (cached?.state !== state) {
                cached = { state, snapshot: snapshotOf(state) };
            }
            return cached.snapshot;
        },
        blockDirection() {
            const view = getView();
            const selected = selectedBlockAt(view.state);
            if (selected === null) {
                return null;
            }

            return blockDirectionAt(view, selected.pos);
        },
    };
};
