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
import {
    AllSelection,
    type Command,
    EditorState,
    NodeSelection,
    Selection,
    TextSelection,
    type Transaction,
} from 'prosemirror-state';
import { findWrapping, Mapping } from 'prosemirror-transform';
import { type EditorView } from 'prosemirror-view';

import { type EditorControlApi, PARAGRAPH, type PluginRegistry } from '#/core';

import { mapChildren } from '../schema/documentConversion';
import { isCodeType } from '../schema/nodeKinds';
import { warnUnknownType } from '../schema/warnings';

import { keepCarriedAttrs, withCarriedAttrs } from './carriedAttrs';
import { type Dispatch } from './dispatch';
import { type TextRange, textRangeOf, textSelectionOf } from './textRange';

/**
 * Lists: which list the caret is in, the commands that edit one, and the keys
 * that only mean something inside one. Which blocks are lists comes from the
 * registry's `itemTypeByList`; where the keys rank among others is set in `keystrokes.ts`.
 */

// Where the caret is

type NodeAt = { node: PmNode; pos: number };

type ListAt = NodeAt & { depth: number };

/** The innermost list of items among the ancestors of `$from` from `fromDepth` up, with where and how deep it sits. */
const findList = ($from: ResolvedPos, itemTypeByList: Map<string, string>, fromDepth: number): ListAt | null => {
    for (let depth = fromDepth; depth > 0; depth--) {
        const node = $from.node(depth);
        if (itemTypeByList.has(node.type.name)) {
            return { node, pos: $from.before(depth), depth };
        }
    }
    return null;
};

/** The nearest list of `listType` among the ancestors of `$from`, with where and how deep it sits. */
const findListOfType = (
    $from: ResolvedPos,
    itemTypeByList: Map<string, string>,
    listType: PmNodeType,
): ListAt | null => {
    let list = findList($from, itemTypeByList, $from.depth);

    while (list && list.node.type !== listType) {
        list = findList($from, itemTypeByList, list.depth - 1);
    }

    return list;
};

/** The item type of the innermost list the selection sits in — what the list commands need. */
const findItemType = (state: EditorState, itemTypeByList: Map<string, string>, schema: Schema): PmNodeType | null => {
    const { $from } = state.selection;
    const list = findList($from, itemTypeByList, $from.depth);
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

    const stepsBefore = transaction.steps.length;

    transaction.setBlockType(
        range.start,
        range.end,
        paragraphType,
        keepCarriedAttrs(registry, paragraphType, undefined),
    );

    // The range is of the document before the conversion, so only the conversion's own steps map it.
    const conversion = transaction.mapping.slice(stepsBefore);
    const $from = transaction.doc.resolve(conversion.map(range.$from.pos));
    const $to = transaction.doc.resolve(conversion.map(range.$to.pos));
    const wrapped = $from.blockRange($to);
    if (!wrapped || !findWrapping(wrapped, listType)) {
        return null;
    }

    return wrapped;
};

type ConvertListParams = { transaction: Transaction; list: NodeAt; listType: PmNodeType; itemType: PmNodeType };

/**
 * Replaces `list` with one of `listType` holding the same items. False, with `transaction` untouched, when an item
 * or the list's parent cannot take the result.
 */
const convertList = ({ transaction, list, listType, itemType }: ConvertListParams): boolean => {
    const items: PmNode[] = [];

    for (let index = 0; index < list.node.childCount; index++) {
        const item = list.node.child(index);

        if (!itemType.validContent(item.content)) {
            return false;
        }

        if (item.type === itemType) {
            items.push(item);
        } else {
            items.push(itemType.create(item.attrs, item.content));
        }
    }

    const converted = listType.create(list.node.attrs, items);
    const $list = transaction.doc.resolve(list.pos);
    const index = $list.index();

    if (!$list.parent.canReplaceWith(index, index + 1, listType, converted.marks)) {
        return false;
    }

    // One step: a check list holding bullet items (or the reverse)
    // is invalid content, so converting in two steps would throw.
    transaction.replaceWith(list.pos, list.pos + list.node.nodeSize, converted);

    return true;
};

type WrapBlockInListParams = {
    transaction: Transaction;
    block: NodeAt;
    listType: PmNodeType;
    registry: PluginRegistry;
};

/**
 * Wraps one block in `listType`, turning it into a paragraph first when it cannot be an item. False when nothing fits;
 * the caller then drops `transaction`.
 */
const wrapBlockInList = ({ transaction, block, listType, registry }: WrapBlockInListParams): boolean => {
    const { doc } = transaction;
    const range = doc.resolve(block.pos).blockRange(doc.resolve(block.pos + block.node.nodeSize));

    if (!range) {
        return false;
    }

    const wrappable = rangeForList(transaction, range, listType, registry);

    if (!wrappable) {
        return false;
    }

    return wrapRangeInList(transaction, wrappable, listType);
};

/** The blocks of the range, each with where it starts. */
const blocksOf = (range: NodeRange): NodeAt[] => {
    const blocks: NodeAt[] = [];
    let pos = range.start;

    for (let index = range.startIndex; index < range.endIndex; index++) {
        const node = range.parent.child(index);
        blocks.push({ node, pos });
        pos += node.nodeSize;
    }

    return blocks;
};

/** Whether the node is or holds a text block. A divider holds none, so a list toggle passes it by. */
const holdsTextblock = (node: PmNode): boolean => {
    let found = node.isTextblock;

    node.descendants((child) => {
        if (child.isTextblock) {
            found = true;
        }

        return !found;
    });

    return found;
};

// Toggling

type Span = Pick<Selection, 'from' | 'to'>;

/** The outermost lists the span touches, each with the part of the span inside it, last first. */
const touchedLists = (doc: PmNode, { from, to }: Span, itemTypeByList: Map<string, string>): Span[] => {
    const parts: Span[] = [];

    doc.nodesBetween(from, to, (node, pos) => {
        if (!itemTypeByList.has(node.type.name)) {
            return true;
        }

        parts.unshift({ from: Math.max(from, pos + 1), to: Math.min(to, pos + node.nodeSize - 1) });

        return false;
    });

    return parts;
};

/** Lifts the items `selection` covers one level out of their list, against `doc`; null when the lift does not apply. */
const liftWithin = (itemType: PmNodeType, doc: PmNode, selection: Selection): Transaction | null => {
    // Created, not applied: no plugin can alter the document the lift is built against.
    const narrowed = EditorState.create({ doc, selection });
    const lifts: Transaction[] = [];

    liftListItem(itemType)(narrowed, (transaction) => lifts.push(transaction));

    return lifts[0] ?? null;
};

type KeepSelectionParams = {
    transaction: Transaction;
    original: Selection;
    range: TextRange;
    moved: Mapping;
    itemTypeByList: Map<string, string>;
};

/**
 * Maps the selection through the change, so its kind and direction stay. A selected list, which the toggle reshapes,
 * and any selected node the change removed span the range's ends instead. `moved` holds the steps that move text;
 * replacing a whole list keeps every position, so it is left out.
 */
const keepSelection = ({ transaction, original, range, moved, itemTypeByList }: KeepSelectionParams): void => {
    const { doc } = transaction;
    const mapped = original.map(doc, moved);

    if (original instanceof NodeSelection) {
        const removed = !(mapped instanceof NodeSelection);

        if (removed || itemTypeByList.has(original.node.type.name)) {
            transaction.setSelection(
                TextSelection.between(doc.resolve(moved.map(range.$from.pos)), doc.resolve(moved.map(range.$to.pos))),
            );

            return;
        }
    }

    transaction.setSelection(mapped);
};

type ToggleListParams = { listType: PmNodeType; itemType: PmNodeType; registry: PluginRegistry };

/**
 * Lifts the items the range touches one level out of each outermost list of `listType` it touches, as one transaction,
 * or changes nothing. Other blocks and lists of other types stay.
 */
const liftFromTouchedLists =
    ({ listType, itemType, registry }: ToggleListParams, range: TextRange): Command =>
    (state, dispatch) => {
        const transaction = state.tr;
        const moved = new Mapping();
        const toggledLists = new Map([[listType.name, itemType.name]]);
        const parts = touchedLists(state.doc, { from: range.$from.pos, to: range.$to.pos }, toggledLists);

        // Each lift is made against the original document: the lists after it are lifted first and never move it.
        for (const part of parts) {
            const lift = liftWithin(
                itemType,
                state.doc,
                TextSelection.between(state.doc.resolve(part.from), state.doc.resolve(part.to)),
            );

            if (!lift) {
                return false;
            }

            for (const step of lift.steps) {
                transaction.step(step);
            }

            moved.appendMapping(lift.mapping);
        }

        if (!transaction.docChanged) {
            return false;
        }

        keepSelection({
            transaction,
            original: state.selection,
            range,
            moved,
            itemTypeByList: registry.itemTypeByList,
        });
        dispatch?.(transaction.scrollIntoView());

        return true;
    };

/**
 * Takes the items the range touches out of the one list it sits in. The lift maps the user's own selection, except
 * Select All, whose ends sit outside the text the lift works on.
 */
const liftFromInnermostList =
    ({ itemType, registry }: ToggleListParams, range: TextRange): Command =>
    (state, dispatch) => {
        const lift = liftWithin(itemType, state.doc, textSelectionOf(state.selection));

        if (!lift) {
            return false;
        }

        if (state.selection instanceof AllSelection) {
            keepSelection({
                transaction: lift,
                original: state.selection,
                range,
                moved: lift.mapping,
                itemTypeByList: registry.itemTypeByList,
            });
        }

        dispatch?.(lift);

        return true;
    };

/**
 * Turns `blocks` into one run of lists of `listType`: lists of that type stay, lists of another type convert in place
 * and any other block is wrapped. Changes nothing unless every block fits.
 */
const gatherInList = (
    { listType, itemType, registry }: ToggleListParams,
    blocks: NodeAt[],
    range: TextRange,
): Command => {
    const { itemTypeByList } = registry;
    const gather: Command = (state, dispatch) => {
        const transaction = state.tr;
        const moved = new Mapping();

        // From the last block back, so the earlier positions stay valid.
        for (const block of [...blocks].reverse()) {
            const stepsBefore = transaction.steps.length;
            let fits = true;

            if (!itemTypeByList.has(block.node.type.name)) {
                fits = wrapBlockInList({ transaction, block, listType, registry });
                moved.appendMapping(transaction.mapping.slice(stepsBefore));
            } else if (block.node.type !== listType) {
                fits = convertList({ transaction, list: block, listType, itemType });
            }

            if (!fits) {
                return false;
            }
        }

        if (!transaction.docChanged) {
            return false;
        }

        keepSelection({ transaction, original: state.selection, range, moved, itemTypeByList });
        dispatch?.(transaction.scrollIntoView());

        return true;
    };

    return joiningLists(gather, itemTypeByList);
};

/** Converts `list` to the toggled type in place and joins it with same-markup neighbours, the selection staying put. */
const convertInPlace = ({ listType, itemType, registry }: ToggleListParams, list: NodeAt): Command => {
    const convert: Command = (state, dispatch) => {
        const transaction = state.tr;

        if (!convertList({ transaction, list, listType, itemType })) {
            return false;
        }

        // Mapping would move the selection out of the replaced list, and positions are unchanged.
        transaction.setSelection(Selection.fromJSON(transaction.doc, state.selection.toJSON()));
        dispatch?.(transaction);

        return true;
    };

    return joiningLists(convert, registry.itemTypeByList);
};

/**
 * Toggles `listType` over the text the selection covers. The range's blocks are read, not the selection's own ends,
 * so a selection that starts above a list or spans the whole document never wraps a list in another. A selection
 * that starts in a list of `listType` takes the items of the lists of that type out, as the pressed button shows.
 */
const toggleList =
    (params: ToggleListParams): Command =>
    (state, dispatch) => {
        const { listType, registry } = params;
        const { itemTypeByList } = registry;
        const range = textRangeOf(state.selection);
        const blockRange = range.$from.blockRange(range.$to);

        if (!blockRange) {
            return false;
        }

        // Only whether the range is in a list decides; the list acted on is the innermost one at its start.
        const rangeInsideList = findList(range.$from, itemTypeByList, blockRange.depth) !== null;
        let current: NodeAt | null = null;

        if (rangeInsideList) {
            current = findList(range.$from, itemTypeByList, range.$from.depth);
        }

        if (current === null) {
            const textHoldingBlocks = blocksOf(blockRange).filter(({ node }) => holdsTextblock(node));

            if (textHoldingBlocks.length === 0) {
                return false;
            }

            const onlyToggledLists = textHoldingBlocks.every(({ node }) => node.type === listType);

            if (onlyToggledLists) {
                return liftFromTouchedLists(params, range)(state, dispatch);
            }

            // The pressed button shows any list around the start, not only the innermost, so its item is what lifts.
            const startList = findListOfType(range.$from, itemTypeByList, listType);

            if (startList) {
                const $startItem = state.doc.resolve(range.$from.before(startList.depth + 1));

                return liftFromTouchedLists(params, { $from: $startItem, $to: range.$to })(state, dispatch);
            }

            return gatherInList(params, textHoldingBlocks, range)(state, dispatch);
        }

        if (current.node.type !== listType) {
            return convertInPlace(params, current)(state, dispatch);
        }

        return liftFromInnermostList(params, range)(state, dispatch);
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
            toggleList({ listType, itemType, registry })(view.state, dispatch);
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
        const { $from } = state.selection;

        if (findList($from, itemTypeByList, $from.depth) === null) {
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
