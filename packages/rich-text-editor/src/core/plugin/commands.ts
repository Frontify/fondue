/* (c) Copyright Frontify Ltd., all rights reserved. */

// The commands plugins run and the selection they read — the only way plugin
// code reaches the editor.

import { type ReadingDirection } from '#/core/schema';

/**
 * How a mark is carried by the selection. `'all'`: every counted text carries
 * it, or a caret would type with it, and `value` is its attributes. `'some'`:
 * only part of a range carries it.
 */
export type RteMarkState = { coverage: 'all'; value: Record<string, unknown> } | { coverage: 'some' };

/**
 * How `insertText` is undone. `'together'`: the text and its marks in one step. `'marksFirst'`: the marks in a step
 * of their own, so the first undo keeps the text, as undoing a `markPattern` rule's mark does.
 */
export type InsertTextUndo = 'together' | 'marksFirst';

export type InsertTextOptions = {
    /**
     * How the insert is undone.
     * @default 'together'
     */
    undo?: InsertTextUndo;
};

/** What is selected, as one value that plugin UI renders itself from. Read it in a toolbar render function, which runs on every state change. */
export type RteSelectionSnapshot = {
    /**
     * What the selection is made of:
     * - `'text'` → a caret or a range of text, the usual case
     * - `'node'` → one whole block or inline element, such as a selected column break
     * - `'grid'` → a rectangle of a block laid out in rows and columns; `grid` says which part
     */
    kind: 'text' | 'node' | 'grid';
    /**
     * The rows and columns a `'grid'` selection covers, `null` for any other
     * kind. Both count from 0 and include both ends.
     */
    grid: { rows: { from: number; to: number }; columns: { from: number; to: number } } | null;
    /** A caret rather than a range, so it covers nothing and `text` is empty. */
    isCollapsed: boolean;
    /** The plain text the selection covers — what plugin UI prefills a text field with. */
    text: string;
    /** The block the selection is in, attributes flat, no children — in a list item, the paragraph inside it. */
    block: { type: string; [attribute: string]: unknown } | null;
    /** Every block around the selection, innermost first (`block`, then its list items and lists) — what a wrapper's active state reads. */
    blocks: { type: string; [attribute: string]: unknown }[];
    /**
     * The marks the selection carries, by mark type; a mark the selection does
     * not touch is absent. `coverage: 'all'` carries the mark's attributes in
     * `value` (`{}` for a plain mark, `{ href }` for a link).
     *
     * On a caret, every entry is `'all'`: the marks typing here would carry.
     * Over a range, `'all'` is a mark every text in it carries and `'some'` one
     * only part of it carries — a half-bold range is `'some'`, not bold. A mark
     * all of it carries, but with different values, is `'some'` too: a
     * red-and-blue range has no one colour.
     */
    marks: Record<string, RteMarkState>;
    /** Whether the undo history has a change to take back or make again — what undo and redo buttons enable on. */
    history: { canUndo: boolean; canRedo: boolean };
};

/**
 * What a caret clears: the marks it would type with (`'typing'`) or its whole text block (`'block'`). A range is cleared either way.
 */
export type ClearMarksScope = 'typing' | 'block';

/** Where the caret goes when the editor takes focus: before the first text or after the last. */
export type FocusPosition = 'start' | 'end';

export type ClearMarksOptions = {
    /**
     * How much a caret clears.
     * @default 'typing'
     */
    scope?: ClearMarksScope;
    /**
     * Leave on the marks that declare `survivesClear`.
     * @default false
     */
    keepSurviving?: boolean;
};

export type SetTypeOptions = {
    /**
     * Take the blocks out of their lists even where their items can hold the type.
     * @default false
     */
    leaveLists?: boolean;
};

/** The types of the top-level blocks on either side of a place in the document; null at the document's edge. */
export type BlockNeighbors = { before: string | null; after: string | null };

/**
 * The API plugins are handed in their toolbar controls, hotkeys and `edit` views,
 * to drive the editor whatever the engine. Read with `selection.get()`; act with
 * one command per act, keyed by the type it acts on.
 */
export type EditorControlApi = {
    selection: {
        get(): RteSelectionSnapshot;
        /** The direction the selection's block reads in, as the browser lays it out now; `null` when there is no block or no layout to read. */
        blockDirection(): ReadingDirection | null;
    };

    marks: {
        /**
         * Toggle a mark over the selection: on when not all of it carries the
         * mark, off otherwise. `value` is what it carries when turning it on
         * (`{ href }` for links).
         */
        toggle(type: string, value?: Record<string, unknown>): void;
        /**
         * Put a mark on all of the selection with `value`, replacing the value
         * any of it carried, as one undo step: how a colour is changed.
         */
        set(type: string, value?: Record<string, unknown>): void;
        /**
         * Take a mark off all of the selection, however much of it carried the
         * mark, as one undo step: how a colour is removed.
         */
        remove(type: string): void;
        /**
         * Strip every mark from the selection, except those that declare `survivesClear` when `keepSurviving` is set.
         */
        removeAll(options?: ClearMarksOptions): void;
        /**
         * The whole run of a mark around the selection (its value and text), or
         * null. Unlike the snapshot's `marks` it is about the run, not the
         * point, so a caret at either edge of a link still finds it.
         */
        getRun(type: string): { value: Record<string, unknown>; text: string } | null;
    };

    blocks: {
        /**
         * Turn every text block the selection touches into this type, with `value` as its attributes.
         * A block inside a list is first taken out of its list, whichever lists the selection spans. It stays when its
         * item can hold a text style: a text style is set in place, and a paragraph takes a text style off in place.
         */
        setType(type: string, value?: Record<string, unknown>, options?: SetTypeOptions): void;
        /** Whether `setType` with these arguments would change the document: false where the selected blocks' parents cannot hold the type, and where they already are it. */
        canSetType(type: string, value?: Record<string, unknown>): boolean;
        /**
         * Split the text block at the selection in two, a range deleted first, keeping the attributes every text block carries (alignment) — Enter outside a list. Returns false in a block of code, where Enter adds a line instead, and where there is no block to split.
         */
        split(): boolean;
        /** How many top-level blocks of this type the document holds. */
        count(type: string): number;
        /**
         * Insert a block after the top-level block that holds the selection's end; a list is split after the item there instead, unless that item is its last.
         * An empty default text block with the caret is replaced, unless it is the first block or follows a block of this type.
         * The selection stays, except for a leaf block (one with no content of its own) that replaces a text block or ends the document: the caret then moves to the next text, or to an empty text block added after the leaf block where no text follows. Made for leaf blocks: where the caret goes when a block with content of its own replaces a text block is not defined.
         * All in one undo step. Does nothing, with a warning in development, for a type that is unknown, not a block, not allowed at the top level, or cannot be created empty.
         */
        insertAfter(type: string): void;
        /**
         * The types of the top-level blocks right before and after the place `insertAfter` puts a block; null at the document's edge.
         * Both are the list's type where it splits a list. An empty text block that it would replace counts as the block before.
         */
        neighbors(): BlockNeighbors;
        /** Set attributes on every block the selection touches — how alignment is applied. */
        updateAttributes(attributes: Record<string, unknown>): void;
        /** Reset every `blockAttributes` attribute (alignment) to its default across the selection. */
        resetAttributes(): void;
    };

    lists: {
        /**
         * Wrap the selection in a list, or unwrap it when it already is one of
         * that type. Switching between list types converts in place.
         */
        toggle(type: string): void;
        /** Nest the current list item under the one above it. Returns false when there is nothing to nest. */
        indent(): boolean;
        /** Lift the current list item out one level, leaving the list entirely at the top. */
        outdent(): boolean;
        /**
         * Split the current list item in two or, in an empty item, leave the list (outdent) — Enter inside a list. Returns false outside one.
         */
        split(): boolean;
        /** Replace every list the selection touches with the blocks its items held, even when the selection merely contains lists. */
        unwrapAll(): boolean;
    };

    /**
     * The grid (`gridRole: 'grid'`) the selection is in: the slot the caret is
     * in, or the selected slots. Each change is one undo step and keeps the
     * text of every slot that stays; each returns false when it did nothing,
     * outside a grid included.
     */
    grid: {
        /**
         * The grid around the selection, or null outside one: its size, how
         * many rows and columns the selection covers (a slot's spans
         * included), and whether its first row and first column are all
         * header slots.
         */
        shape(): {
            rows: number;
            columns: number;
            selectedRows: number;
            selectedColumns: number;
            headerRow: boolean;
            headerColumn: boolean;
        } | null;
        /** Add a row above or below, or a column left or right of, the selection. */
        add(axis: 'row' | 'column', side: 'before' | 'after'): boolean;
        /**
         * Remove the rows or columns the selection covers. Does nothing when
         * it covers every row or every column: a grid keeps at least one.
         */
        removeSelected(axis: 'row' | 'column'): boolean;
        /** Remove the whole grid. */
        removeGrid(): boolean;
        /**
         * Turn the first row or column into header slots, or back. After any
         * change a user makes to a grid, a header slot that declares a `scope`
         * default gets `'col'` when its whole row is header slots, else `'row'`.
         */
        toggleHeader(axis: 'row' | 'column'): boolean;
        /** Merge the selected slots, a rectangle of two or more, into one. Each slot's blocks are kept, in order; empty slots are dropped. */
        mergeSlots(): boolean;
        /** Split the slot the selection is in, when it covers several rows or columns, back into single slots. */
        splitSlot(): boolean;
        /** Whether `mergeSlots` would do something now — what a menu enables it on. */
        canMergeSlots(): boolean;
        /** Whether `splitSlot` would do something now — what a menu enables it on. */
        canSplitSlot(): boolean;
    };

    /**
     * Insert a node at the selection — how void blocks (a divider) and
     * inline elements (mentions) get added, with `value` as what it stores.
     * The caret ends up after what was inserted.
     *
     * A block whose `value` holds `children` comes in whole, as the document
     * format writes it: in place of a selected or an empty top-level block, or
     * after the top-level block the caret is in, with the caret at its first
     * place for text.
     */
    insert(type: string, value?: Record<string, unknown>): void;
    /**
     * Insert plain text at the selection, carrying the marks typing there would plus `marks`. Unknown mark types
     * are ignored.
     * @param marks - Marks to add, by type to value, as in `marks.toggle`.
     */
    insertText(text: string, marks?: Record<string, Record<string, unknown>>, options?: InsertTextOptions): void;

    /** The text around the caret, within its block. */
    text: {
        /** Everything in the caret's block before the caret; empty when the selection is not a caret in text. */
        beforeCaret(): string;
        /** Everything in the caret's block after the caret. */
        afterCaret(): string;
        /** Delete this many characters before the caret, without leaving the block. */
        deleteBefore(count: number): void;
    };

    /** The undo history, the same steps as `UNDO_HOTKEY` and `REDO_HOTKEY`. */
    history: {
        /** Take the last change back; right after a typing rewrite, only the rewrite. */
        undo(): void;
        /** Make the last undone change again. */
        redo(): void;
    };

    /**
     * Focus the editor. Without a position, the selection stays, as when plugin UI
     * closes. With one, the caret goes before the first text or after the last and
     * scrolls into view. A document of only void blocks gets that block selected.
     */
    focus(position?: FocusPosition): void;
    /** Give up focus, e.g. to commit a single-line editor on Enter. */
    blur(): void;

    /** Which node's editing UI is open. The editor holds it so a toolbar button can open it; leaving the node closes it. */
    editors: {
        /**
         * Open the `edit` view of the node of this type at the selection
         */
        open(type: string): void;
        close(): void;
    };
};

/** The key that takes the last change back. */
export const UNDO_HOTKEY = 'Mod-z';

/** The key that makes the last undone change again. */
export const REDO_HOTKEY = 'Mod-Shift-z';

/** Written as in a plugin's `hotkeys` (`Mod-b`). */
export type EditorShortcut = {
    key: string;
    label: string;
};

/** The editor's own keys: the engine binds undo and redo from these, the shell matches `focusToolbar`. */
export const EDITOR_SHORTCUTS = {
    undo: { key: UNDO_HOTKEY, label: 'Undo' },
    redo: { key: 'Mod-y', label: 'Redo' },
    redoWithShift: { key: REDO_HOTKEY, label: 'Redo' },
    focusToolbar: { key: 'Alt-F10', label: 'Move focus to the toolbar' },
} satisfies Record<string, EditorShortcut>;
