/* (c) Copyright Frontify Ltd., all rights reserved. */

import { autoJoin } from 'prosemirror-commands';
import {
    type Attrs,
    type Node as PmNode,
    type NodeRange,
    type NodeType as PmNodeType,
    type ResolvedPos,
    type Schema,
} from 'prosemirror-model';
import { liftListItem, sinkListItem, splitListItem as pmSplitListItem, wrapRangeInList } from 'prosemirror-schema-list';
import { type Command, type EditorState, Selection, TextSelection, type Transaction } from 'prosemirror-state';
import { findWrapping, Mapping } from 'prosemirror-transform';
import { type EditorView } from 'prosemirror-view';

import { type EditorControlApi, PARAGRAPH, type PluginRegistry } from '#/core';

import { mapChildren } from '../schema/documentConversion';
import { isCodeType } from '../schema/nodeKinds';
import { warnUnknownType } from '../schema/warnings';

import { keepCarriedAttrs, withCarriedAttrs } from './carriedAttrs';
import { type Dispatch } from './dispatch';

/**
 * Lists: which list the caret is in, the commands that edit one, and the keys
 * that only mean something inside one. Which blocks are lists comes from the
 * registry's `itemTypeByList`; where the keys rank among others is set in `keystrokes.ts`.
 */

// Where the caret is

type NodeAt = { node: PmNode; pos: number };

/** The innermost ancestor that is a list of items, with the position it sits at. */
const findList = (state: EditorState, itemTypeByList: Map<string, string>): { node: PmNode; pos: number } | null => {
    const { $from } = state.selection;
    for (let depth = $from.depth; depth > 0; depth--) {
        const node = $from.node(depth);
        if (itemTypeByList.has(node.type.name)) {
            return { node, pos: $from.before(depth) };
        }
    }
    return null;
};

/** The item type of the innermost list the selection sits in — what the list commands need. */
const findItemType = (state: EditorState, itemTypeByList: Map<string, string>, schema: Schema): PmNodeType | null => {
    const list = findList(state, itemTypeByList);
    const itemName = list ? itemTypeByList.get(list.node.type.name) : undefined;
    return (itemName ? schema.nodes[itemName] : undefined) ?? null;
};

// Splitting

type MarkupChange = { pos: number; type?: PmNodeType; attrs: Attrs };

export const TEXT_STYLE = 'textStyle';

const findItem = ($pos: ResolvedPos, itemType: PmNodeType): NodeAt | null => {
    for (let depth = $pos.depth; depth > 0; depth--) {
        const node = $pos.node(depth);
        if (node.type === itemType) {
            return { node, pos: $pos.before(depth) };
        }
    }
    return null;
};

/** After a split at the item's very start the new empty item is the one above; otherwise it is the caret's item. */
const newItemPos = (doc: PmNode, item: NodeAt, splitAtItemStart: boolean): number => {
    const block = item.node.firstChild;
    const previous = doc.resolve(item.pos).nodeBefore;
    if (splitAtItemStart && block !== null && block.content.size > 0 && previous !== null) {
        return item.pos - previous.nodeSize;
    }
    return item.pos;
};

const resetToDefaults = (doc: PmNode, pos: number): MarkupChange | null => {
    const item = doc.nodeAt(pos);
    if (!item) {
        return null;
    }
    const defaults = item.type.create().attrs;
    if (item.hasMarkup(item.type, defaults, item.marks)) {
        return null;
    }
    return { pos, attrs: defaults };
};

/** The new item's first block keeps the carried attributes; Enter at the end of a text style keeps the style too. */
const carryIntoFirstBlock = (
    registry: PluginRegistry,
    item: NodeAt,
    source: PmNode,
    continuesStyle: boolean,
): MarkupChange | null => {
    const block = item.node.firstChild;
    if (!block?.isTextblock) {
        return null;
    }
    const carried = withCarriedAttrs(registry, block, source);
    if (continuesStyle) {
        const style: unknown = source.attrs.style;

        return {
            pos: item.pos + 1,
            type: source.type,
            attrs: { ...(carried ?? block.attrs), style },
        };
    }
    if (!carried) {
        return null;
    }
    return { pos: item.pos + 1, attrs: carried };
};

/** The empty item above a split at the item's start is a plain paragraph, not the style the split came from. */
const plainFirstBlockAbove = (registry: PluginRegistry, doc: PmNode, itemPos: number): MarkupChange | null => {
    const block = doc.nodeAt(itemPos)?.firstChild;
    const paragraphType = doc.type.schema.nodes[PARAGRAPH];
    if (!block?.isTextblock || paragraphType === undefined) {
        return null;
    }

    return {
        pos: itemPos + 1,
        type: paragraphType,
        attrs: keepCarriedAttrs(registry, paragraphType, undefined)(block),
    };
};

/** The empty block a split at a later block's start leaves at the end of the item above, as a plain paragraph. */
const plainLastBlockAbove = (registry: PluginRegistry, doc: PmNode, itemPos: number): MarkupChange | null => {
    const block = doc.resolve(itemPos).nodeBefore?.lastChild;
    const paragraphType = doc.type.schema.nodes[PARAGRAPH];
    if (!block?.isTextblock || block.content.size > 0 || paragraphType === undefined) {
        return null;
    }

    const pos = itemPos - 1 - block.nodeSize;
    return { pos, type: paragraphType, attrs: keepCarriedAttrs(registry, paragraphType, undefined)(block) };
};

/** Like `splitListItem`, but the new item gets default attributes (an unchecked to-do) and its first block keeps alignment. */
const splitListItem =
    (registry: PluginRegistry, itemType: PmNodeType): Command =>
    (state, dispatch) => {
        const split = pmSplitListItem(itemType);
        if (!dispatch) {
            return split(state);
        }
        const { $from: caret, $to: end } = state.selection;
        const source = end.parent;
        // The first child only: at a later child's start the item above still holds earlier content.
        const splitAtItemStart = caret.depth >= 2 && caret.parentOffset === 0 && caret.index(-1) === 0;
        const splitsBlockAtStart = source.type.name === TEXT_STYLE && caret.parentOffset === 0 && caret.index(-1) > 0;
        const continuesStyle = source.type.name === TEXT_STYLE && end.parentOffset === source.content.size;
        return split(state, (transaction) => {
            const item = findItem(transaction.selection.$from, itemType);
            if (item) {
                const newPos = newItemPos(transaction.doc, item, splitAtItemStart);
                const changes = [resetToDefaults(transaction.doc, newPos)];
                if (newPos === item.pos) {
                    changes.push(carryIntoFirstBlock(registry, item, source, continuesStyle));
                    if (splitsBlockAtStart) {
                        changes.push(plainLastBlockAbove(registry, transaction.doc, item.pos));
                    }
                } else if (source.type.name === TEXT_STYLE) {
                    changes.push(plainFirstBlockAbove(registry, transaction.doc, newPos));
                }
                for (const change of changes) {
                    if (change) {
                        transaction.setNodeMarkup(change.pos, change.type, change.attrs);
                    }
                }
            }
            dispatch(transaction);
        });
    };

/** Joins only same-markup lists, because a join keeps just the first list's attributes. */
const joiningLists = (command: Command, itemTypeByList: Map<string, string>): Command =>
    autoJoin(command, (before, after) => itemTypeByList.has(before.type.name) && before.sameMarkup(after));

// Wrapping

/**
 * The range to wrap in `listType`. When only its blocks' type stops the wrapping and none is code, they become
 * paragraphs in `transaction` first, keeping their carried attributes, as the legacy editor did. Null when no
 * wrapping fits; the caller then drops `transaction`.
 */
export const rangeForList = (
    transaction: Transaction,
    range: NodeRange,
    listType: PmNodeType,
    registry: PluginRegistry,
): NodeRange | null => {
    if (findWrapping(range, listType)) {
        return range;
    }

    let holdsCode = false;
    transaction.doc.nodesBetween(range.start, range.end, (node) => {
        if (isCodeType(node.type)) {
            holdsCode = true;
        }
    });
    if (holdsCode) {
        return null;
    }

    const paragraphType = listType.schema.nodes[PARAGRAPH];
    if (!paragraphType) {
        return null;
    }

    transaction.setBlockType(
        range.start,
        range.end,
        paragraphType,
        keepCarriedAttrs(registry, paragraphType, undefined),
    );

    const $from = transaction.doc.resolve(transaction.mapping.map(range.$from.pos));
    const $to = transaction.doc.resolve(transaction.mapping.map(range.$to.pos));
    const wrapped = $from.blockRange($to);
    if (!wrapped || !findWrapping(wrapped, listType)) {
        return null;
    }

    return wrapped;
};

/** Wraps the blocks the selection touches in `listType`, one item each, turning blocks that cannot be items into paragraphs. */
const wrapSelectionInList =
    (listType: PmNodeType, registry: PluginRegistry): Command =>
    (state, dispatch) => {
        const { $from, $to } = state.selection;
        const blocks = $from.blockRange($to);
        if (!blocks) {
            return false;
        }

        const transaction = state.tr;
        const range = rangeForList(transaction, blocks, listType, registry);
        if (!range || !wrapRangeInList(transaction, range, listType)) {
            return false;
        }

        dispatch?.(transaction.scrollIntoView());
        return true;
    };

// The list half of the control API

/** Implements `EditorControlApi['lists']` against the live view. */
export const createListApi = (
    getView: () => EditorView,
    schema: Schema,
    registry: PluginRegistry,
    dispatch: Dispatch,
): EditorControlApi['lists'] => {
    const { itemTypeByList } = registry;
    /** Run one of the engine's list commands against the item type in scope. */
    const runListCommand = (command: (itemType: PmNodeType) => Command): boolean => {
        const view = getView();
        const itemType = findItemType(view.state, itemTypeByList, schema);
        if (!itemType) {
            return false;
        }
        return command(itemType)(view.state, dispatch, view);
    };

    return {
        toggle(type) {
            const listType = schema.nodes[type];
            const itemName = itemTypeByList.get(type);
            const itemType = itemName ? schema.nodes[itemName] : undefined;
            if (!listType || !itemType) {
                warnUnknownType('lists.toggle', type);
                return;
            }
            const view = getView();
            const current = findList(view.state, itemTypeByList);

            if (!current) {
                joiningLists(wrapSelectionInList(listType, registry), itemTypeByList)(view.state, dispatch);
            } else if (current.node.type === listType) {
                runListCommand(liftListItem);
            } else {
                joiningLists((state, dispatch) => {
                    // One step: a check list holding bullet items (or the reverse)
                    // is invalid content, so converting in two steps would throw.
                    const items: PmNode[] = [];

                    for (let index = 0; index < current.node.childCount; index++) {
                        const item = current.node.child(index);
                        if (!itemType.validContent(item.content)) {
                            return false;
                        }

                        if (item.type === itemType) {
                            items.push(item);
                        } else {
                            items.push(itemType.create(item.attrs, item.content));
                        }
                    }

                    const converted = listType.create(current.node.attrs, items);
                    const $list = state.doc.resolve(current.pos);
                    const index = $list.index();
                    if (!$list.parent.canReplaceWith(index, index + 1, listType, converted.marks)) {
                        return false;
                    }

                    const transaction = state.tr.replaceWith(
                        current.pos,
                        current.pos + current.node.nodeSize,
                        converted,
                    );
                    // Mapping would move the selection out of the replaced list, and positions are unchanged.
                    transaction.setSelection(Selection.fromJSON(transaction.doc, state.selection.toJSON()));
                    dispatch?.(transaction);
                    return true;
                }, itemTypeByList)(view.state, dispatch);
            }
            view.focus();
        },
        indent: () => runListCommand(sinkListItem),
        outdent: () => runListCommand(liftListItem),
        split() {
            if (runListCommand((itemType) => splitListItem(registry, itemType))) {
                return true;
            }
            // The engine's split refuses an empty top-level item, which Enter leaves the list from instead.
            if (inEmptyBlock(getView().state)) {
                return runListCommand(liftListItem);
            }
            return false;
        },
        unwrapAll() {
            const view = getView();
            const { from, to } = view.state.selection;
            const lists: { node: PmNode; pos: number }[] = [];
            view.state.doc.nodesBetween(from, to, (node, pos) => {
                if (!itemTypeByList.has(node.type.name)) {
                    return true;
                }
                // Outermost lists only: their nested ones come along below.
                lists.push({ node, pos });
                return false;
            });
            if (lists.length === 0) {
                return false;
            }

            const transaction = view.state.tr;
            const contentOf = (list: PmNode): PmNode[] =>
                mapChildren(list, (item) =>
                    mapChildren(item, (child) => (itemTypeByList.has(child.type.name) ? contentOf(child) : [child])),
                ).flat(2);
            // From the end backwards, so the earlier positions stay valid.
            for (const { node, pos } of [...lists].reverse()) {
                transaction.replaceWith(pos, pos + node.nodeSize, contentOf(node));
            }
            dispatch(transaction);
            view.focus();
            return true;
        },
    };
};

// Leaving lists

/** More than any realistic nesting: a guard so a command that never settles cannot hang the editor. */
const MAX_NESTING = 32;

/** The outermost lists the selection touches, each with the part of the selection inside it, last first. */
const touchedLists = (
    doc: PmNode,
    { from, to }: Selection,
    itemTypeByList: Map<string, string>,
): { from: number; to: number }[] => {
    const parts: { from: number; to: number }[] = [];
    doc.nodesBetween(from, to, (node, pos) => {
        if (!itemTypeByList.has(node.type.name)) {
            return true;
        }
        parts.unshift({ from: Math.max(from, pos + 1), to: Math.min(to, pos + node.nodeSize - 1) });
        return false;
    });
    return parts;
};

/**
 * One lift of the selected items of a list out one level, in the last touched list that has some; null when none has.
 * The list command works on a single list, so each sees only the part of the selection inside it.
 */
const liftOnce = (
    state: EditorState,
    selection: Selection,
    itemTypeByList: Map<string, string>,
    itemTypes: readonly PmNodeType[],
): Transaction | null => {
    for (const part of touchedLists(state.doc, selection, itemTypeByList)) {
        const inside = TextSelection.between(state.doc.resolve(part.from), state.doc.resolve(part.to));
        const narrowed = state.apply(state.tr.setSelection(inside));
        for (const itemType of itemTypes) {
            const lifts: Transaction[] = [];
            if (liftListItem(itemType)(narrowed, (transaction) => lifts.push(transaction))) {
                return lifts[0] ?? null;
            }
        }
    }
    return null;
};

/**
 * The transactions that take every list item the selection touches out of its
 * list, nested levels included and across as many lists as it spans, in the
 * order they apply. Empty when the selection is in no list. The caller decides
 * whether to dispatch them, so a follow-up edit can share one undo step with
 * them.
 */
export const liftOutOfLists = (
    state: EditorState,
    { itemTypeByList }: PluginRegistry,
    schema: Schema,
): Transaction[] => {
    const itemTypes = [...new Set(itemTypeByList.values())].flatMap((name) => schema.nodes[name] ?? []);
    const transactions: Transaction[] = [];
    const mapping = new Mapping();
    let current = state;
    for (let round = 0; round < MAX_NESTING; round++) {
        const callerSelection = state.selection.map(current.doc, mapping);
        const lifted = liftOnce(current, callerSelection, itemTypeByList, itemTypes);
        if (lifted === null) {
            break;
        }
        transactions.push(lifted);
        for (const step of lifted.steps) {
            mapping.appendMap(step.getMap());
        }
        current = current.apply(lifted);
    }
    if (transactions.length > 0) {
        // Back on what the caller had selected, whatever the lifts left selected.
        transactions.push(current.tr.setSelection(state.selection.map(current.doc, mapping)));
    }
    return transactions;
};

// The keys that only mean something inside a list

/**
 * The caret sits at the very start of a list item's first block — where
 * Backspace means "this is no longer a list item" rather than "join with what
 * is before".
 */
const atItemStart = (state: EditorState, itemTypeByList: Map<string, string>): boolean => {
    const { $from, empty } = state.selection;
    if (!empty || $from.parentOffset !== 0 || $from.depth < 2) {
        return false;
    }
    const item = $from.node(-1);
    return [...itemTypeByList.values()].includes(item.type.name) && $from.index(-1) === 0;
};

/** A caret in an empty block — where Enter in a list means "leave it" rather than "split it". */
const inEmptyBlock = (state: EditorState): boolean => {
    const { $from, empty } = state.selection;
    return empty && $from.parent.isTextblock && $from.parent.content.size === 0;
};

const outermostListEndedByCaret = (state: EditorState, itemTypeByList: Map<string, string>): number | null => {
    const { $from } = state.selection;
    let found: number | null = null;
    for (let depth = $from.depth - 1; depth >= 0; depth--) {
        const closesWithCaretBlock = $from.after(depth + 1) === $from.end(depth);
        if (!closesWithCaretBlock) {
            break;
        }
        if (itemTypeByList.has($from.node(depth).type.name)) {
            found = depth;
        }
    }
    return found;
};

type DeleteDirection = 'backward' | 'forward';

/** Removes the empty line beside a list, which ProseMirror's own join would first wrap into the list as an empty item. */
export const deleteEmptyBlockBesideList = (itemTypeByList: Map<string, string>, direction: DeleteDirection): Command =>
    joiningLists((state, dispatch) => {
        const { $from, empty } = state.selection;
        if (!empty) {
            return false;
        }
        if (direction === 'backward') {
            const before = state.doc.resolve($from.before()).nodeBefore;
            if (!$from.parent.isTextblock || $from.parent.content.size > 0 || !before) {
                return false;
            }
            if (!itemTypeByList.has(before.type.name)) {
                return false;
            }
            if (dispatch) {
                const transaction = state.tr.delete($from.before(), $from.after());
                const endOfPreviousBlock = Selection.near(
                    transaction.doc.resolve(transaction.mapping.map($from.before())),
                    -1,
                );
                dispatch(transaction.setSelection(endOfPreviousBlock).scrollIntoView());
            }
            return true;
        }
        if ($from.parentOffset !== $from.parent.content.size) {
            return false;
        }
        const listDepth = outermostListEndedByCaret(state, itemTypeByList);
        if (listDepth === null) {
            return false;
        }
        const listEnd = $from.after(listDepth);
        const after = state.doc.resolve(listEnd).nodeAfter;
        if (!after?.isTextblock || after.content.size > 0) {
            return false;
        }
        if (dispatch) {
            dispatch(state.tr.delete(listEnd, listEnd + after.nodeSize).scrollIntoView());
        }
        return true;
    }, itemTypeByList);

/** In a list the key is always handled, so a command that does nothing (a first item cannot nest) keeps focus in the editor. */
const keepingFocusInList =
    (command: () => boolean, itemTypeByList: Map<string, string>): Command =>
    (state) => {
        if (findList(state, itemTypeByList) === null) {
            return false;
        }

        command();

        return true;
    };

/**
 * Enter, Tab, Shift-Tab and Backspace inside a list. They belong to being in a
 * list, so any feature declaring `content: { items }` gets them. Outside a list
 * they report "not handled" and the baseline keymap takes over.
 */
export const listKeys = (api: EditorControlApi, itemTypeByList: Map<string, string>): Record<string, Command> => ({
    // Refuses a range across blocks or a selected node; those go to the baseline keymap.
    Enter: () => api.lists.split(),
    Tab: keepingFocusInList(() => api.lists.indent(), itemTypeByList),
    'Shift-Tab': keepingFocusInList(() => api.lists.outdent(), itemTypeByList),
    // At the start of an item, lift it out one level (out of the list at the
    // top) — the engine's own Backspace would join it into the item above as a
    // bare paragraph.
    Backspace: (state) => atItemStart(state, itemTypeByList) && api.lists.outdent(),
});
