/* (c) Copyright Frontify Ltd., all rights reserved. */

import {
    chainCommands,
    createParagraphNear,
    liftEmptyBlock,
    newlineInCode,
    setBlockType as pmSetBlockType,
    splitBlock,
} from 'prosemirror-commands';
import { type Node as PmNode, type NodeType as PmNodeType, type Schema } from 'prosemirror-model';
import { type Command, type EditorState, Selection, TextSelection, type Transaction } from 'prosemirror-state';
import { type EditorView } from 'prosemirror-view';

import { type EditorControlApi, inlineNodeText, PARAGRAPH, type PluginRegistry } from '#/core';

import { inlineFromEngine, RAW_ATTR, UNKNOWN_MARKS } from '../schema/documentConversion';
import { isCodeType } from '../schema/nodeKinds';
import { warnBlockNotInserted, warnUnknownType } from '../schema/warnings';

import { keepCarriedAttrs, withCarriedAttrs } from './carriedAttrs';
import { type Dispatch } from './dispatch';
import { liftOutOfLists, TEXT_STYLE } from './lists';

const NOT_A_BLOCK_REASON = 'is not a block type';
const NOT_AT_TOP_LEVEL_REASON = 'cannot stand at the top level';
const NOT_CREATABLE_EMPTY_REASON = 'cannot be created empty';

/** Every text block the selection touches, with the given attributes applied. */
const applyToTextBlocks = (view: EditorView, dispatch: Dispatch, attributes: Record<string, unknown>): void => {
    const { from, to } = view.state.selection;
    const transaction = view.state.tr;
    view.state.doc.nodesBetween(from, to, (node, pos) => {
        if (node.isTextblock) {
            // Undeclared attributes are ignored, so mixed selections are safe.
            // Unchanged blocks are skipped so a no-op adds no undo step.
            const hasChange = Object.entries(attributes).some(
                ([name, value]) => name in node.attrs && (node.attrs[name] ?? null) !== (value ?? null),
            );
            if (hasChange) {
                transaction.setNodeMarkup(pos, undefined, { ...node.attrs, ...attributes });
            }
        }
    });
    if (transaction.docChanged) {
        dispatch(transaction);
    }
    view.focus();
};

type TextReplacement = { from: number; to: number; text: string };

/** Whether the engine's set-type turns this block into `nodeType`; a block it leaves alone keeps its inline elements. */
const turnsInto = (block: PmNode, parent: PmNode | null, index: number, nodeType: PmNodeType): boolean =>
    block.type !== nodeType && parent?.canReplaceWith(index, index + 1, nodeType) === true;

/**
 * The plain text an inline element at `from` stands for, or null for what the engine converts itself:
 * text, a line break, and a draft, which has no value to read and which the engine drops.
 */
const inlineTextAt = (child: PmNode, from: number, registry: PluginRegistry): TextReplacement | null => {
    if (child.isText || child.type.spec.linebreakReplacement === true) {
        return null;
    }

    const inline = inlineFromEngine(child);
    if (inline === null) {
        return null;
    }

    return { from, to: from + child.nodeSize, text: inlineNodeText(inline, registry) };
};

/** Each inline element in the block, with the plain text it stands for. */
const inlineTextsIn = (block: PmNode, blockPos: number, registry: PluginRegistry): TextReplacement[] => {
    const replacements: TextReplacement[] = [];
    let from = blockPos + 1;
    for (let index = 0; index < block.childCount; index++) {
        const child = block.child(index);
        const replacement = inlineTextAt(child, from, registry);
        if (replacement !== null) {
            replacements.push(replacement);
        }
        from += child.nodeSize;
    }

    return replacements;
};

/**
 * Replaces the inline elements of the selected blocks that set-type turns into `nodeType` with their plain text,
 * and removes those that give none.
 *
 * @returns A transaction whose mapped positions the caller uses to change the block type.
 */
export const withInlinesAsText = (state: EditorState, registry: PluginRegistry, nodeType: PmNodeType): Transaction => {
    const replacements: TextReplacement[] = [];
    for (const { $from, $to } of state.selection.ranges) {
        state.doc.nodesBetween($from.pos, $to.pos, (block, blockPos, parent, index) => {
            if (!block.isTextblock) {
                return true;
            }

            if (turnsInto(block, parent, index, nodeType)) {
                replacements.push(...inlineTextsIn(block, blockPos, registry));
            }

            return false;
        });
    }

    const transaction = state.tr;
    // Last first, so an earlier position is not moved by a later change.
    for (const { from, to, text } of replacements.reverse()) {
        if (text === '') {
            transaction.delete(from, to);
        } else {
            transaction.replaceWith(from, to, state.schema.text(text));
        }
    }

    return transaction;
};

type SetsInPlaceOptions = { state: EditorState; registry: PluginRegistry; schema: Schema; nodeType: PmNodeType };

/** The types a text block may take inside a list or check item once its item can hold a text style. */
const TYPES_KEPT_IN_ITEM: ReadonlySet<string> = new Set([TEXT_STYLE, PARAGRAPH]);

/** Whether some list or check item can hold a text style, as under the legacy limits. */
const itemsHoldTextStyle = (registry: PluginRegistry, schema: Schema): boolean => {
    const textStyleType = schema.nodes[TEXT_STYLE];
    if (textStyleType === undefined) {
        return false;
    }

    for (const itemName of registry.itemTypeByList.values()) {
        if (schema.nodes[itemName]?.contentMatch.matchType(textStyleType)) {
            return true;
        }
    }

    return false;
};

/**
 * Whether every text block the selection touches already sits in a list or check item that can hold a text style,
 * so a text style or a paragraph can be set there without leaving the list. Items that are all plain paragraphs
 * already are not: "Text" takes them out of their list.
 */
const setsInPlaceInItems = ({ state, registry, schema, nodeType }: SetsInPlaceOptions): boolean => {
    const textStyleType = schema.nodes[TEXT_STYLE];
    if (textStyleType === undefined) {
        return false;
    }
    if (!TYPES_KEPT_IN_ITEM.has(nodeType.name)) {
        return false;
    }

    const itemNames = new Set(registry.itemTypeByList.values());
    let touchesBlock = false;
    let everyInStyledItem = true;
    let everyParagraph = true;
    const { from, to } = state.selection;
    state.doc.nodesBetween(from, to, (node, _pos, parent) => {
        if (!node.isTextblock) {
            return true;
        }

        touchesBlock = true;
        if (node.type.name !== PARAGRAPH) {
            everyParagraph = false;
        }
        if (parent === null || !itemNames.has(parent.type.name)) {
            everyInStyledItem = false;
            return false;
        }
        if (parent.type.contentMatch.matchType(textStyleType) === null) {
            everyInStyledItem = false;
        }
        return false;
    });

    if (!touchesBlock) {
        return false;
    }
    if (nodeType.name === PARAGRAPH && everyParagraph) {
        return false;
    }

    return everyInStyledItem;
};

/** The key a text run of a stored document keeps its own text style under, which no mark of the editor declares. */
const LEAF_TEXT_STYLE_KEY = 'textStyle';

/** Takes the style the inline node at `from` stored off it, keeping the other unknown keys beside it. */
const dropLeafTextStyle = (transaction: Transaction, leaf: PmNode, from: number): void => {
    const mark = leaf.marks.find(({ type }) => type.name === UNKNOWN_MARKS);
    if (mark === undefined) {
        return;
    }

    // The document boundary keeps the unknown marks' values there as one object.
    const stored = mark.attrs[RAW_ATTR] as Record<string, unknown>;
    if (!(LEAF_TEXT_STYLE_KEY in stored)) {
        return;
    }

    const { [LEAF_TEXT_STYLE_KEY]: _dropped, ...kept } = stored;
    const to = from + leaf.nodeSize;
    transaction.removeMark(from, to, mark);
    if (Object.keys(kept).length > 0) {
        transaction.addMark(from, to, mark.type.create({ [RAW_ATTR]: kept }));
    }
};

/** Takes the stored style off every text of each block the selection touches. */
const dropLeafTextStyles = (transaction: Transaction, { ranges }: Selection): void => {
    for (const { $from, $to } of ranges) {
        transaction.doc.nodesBetween($from.pos, $to.pos, (block, blockPos) => {
            if (!block.isTextblock) {
                return true;
            }

            let from = blockPos + 1;
            for (let index = 0; index < block.childCount; index++) {
                const child = block.child(index);
                dropLeafTextStyle(transaction, child, from);
                from += child.nodeSize;
            }

            return false;
        });
    }
};

type SetTypeTransactionOptions = SetsInPlaceOptions & {
    value: Record<string, unknown> | undefined;
    leaveLists: boolean;
};

/** The lifts that take the blocks out of their lists; none when their items take the new type in place. */
const liftsBeforeSetType = (options: SetTypeTransactionOptions): Transaction[] => {
    const { state, registry, schema, leaveLists } = options;
    if (!leaveLists && setsInPlaceInItems(options)) {
        return [];
    }

    return liftOutOfLists(state, registry, schema);
};

const appendSteps = (combined: Transaction, { steps }: Transaction): void => {
    for (const step of steps) {
        combined.step(step);
    }
};

/** The one transaction `setType` would dispatch, or null when it would change nothing. */
const setTypeTransaction = (options: SetTypeTransactionOptions): Transaction | null => {
    const { state, registry, schema, nodeType, value } = options;
    // Everything is one transaction: one undo restores the list.
    const combined = state.tr;
    let current = state;

    for (const lift of liftsBeforeSetType(options)) {
        appendSteps(combined, lift);
        current = current.apply(lift);
    }

    if (isCodeType(nodeType)) {
        const written = withInlinesAsText(current, registry, nodeType);
        appendSteps(combined, written);
        current = current.apply(written);
    }

    // The engine's command only says whether the type can be set here;
    // the change itself keeps each block's carried attributes.
    const canSetType = pmSetBlockType(nodeType, value ?? {})(current);
    if (canSetType) {
        const typed = current.tr;
        for (const { $from, $to } of current.selection.ranges) {
            typed.setBlockType($from.pos, $to.pos, nodeType, keepCarriedAttrs(registry, nodeType, value));
        }
        appendSteps(combined, typed);
    }

    // Legacy draws a stored leaf style in an item, so it would undo the chosen type on the next read, now or once the block is in a list.
    if (canSetType && combined.docChanged && itemsHoldTextStyle(registry, schema)) {
        dropLeafTextStyles(combined, current.selection);
    }

    // Lifting alone is not enough: if the type cannot be set, nothing changes.
    if (canSetType && combined.docChanged) {
        return combined;
    }

    return null;
};

/**
 * Enter's split outside a list and outside a block of code: split the text block at the selection (a range deleted
 * first), keeping the attributes every text block carries, which the engine's split drops on the paragraph after a
 * block's end and on the empty block above a heading's start.
 */
export const splitKeepingCarriedAttrs =
    (registry: PluginRegistry): Command =>
    (state, dispatch) => {
        // Over a range the text that stays is the block the range ends in, so that block decides.
        const source = state.selection.$to.parent;
        const split: Command = (splitState, splitDispatch) => {
            if (!splitDispatch) {
                return splitBlock(splitState);
            }
            return splitBlock(splitState, (transaction) => {
                const { $from } = transaction.selection;
                const below = $from.parent;
                const above = transaction.doc.resolve($from.before()).nodeBefore;
                const belowAttrs = withCarriedAttrs(registry, below, source);
                if (belowAttrs) {
                    transaction.setNodeMarkup($from.before(), undefined, belowAttrs);
                }
                if (above?.isTextblock) {
                    const aboveAttrs = withCarriedAttrs(registry, above, source);
                    if (aboveAttrs) {
                        transaction.setNodeMarkup($from.before() - above.nodeSize, undefined, aboveAttrs);
                    }
                }
                splitDispatch(transaction);
            });
        };
        return chainCommands(createParagraphNear, liftEmptyBlock, split)(state, dispatch);
    };

/** Where an inserted block goes: after a top-level block, or between two items of a list, which splits there. */
type InsertionPlace =
    | { kind: 'afterBlock'; position: number }
    | { kind: 'insideList'; position: number; listType: string };

/** The place after the list item or top-level block that holds the selection's end. */
const insertionPlaceOf = ({ selection }: EditorState, registry: PluginRegistry): InsertionPlace => {
    const { $to } = selection;
    if ($to.depth === 0) {
        return { kind: 'afterBlock', position: $to.pos };
    }

    const block = $to.node(1);
    if (registry.itemTypeByList.has(block.type.name)) {
        const index = $to.indexAfter(1);
        if (index < block.childCount) {
            return { kind: 'insideList', position: $to.posAtIndex(index, 1), listType: block.type.name };
        }
    }

    return { kind: 'afterBlock', position: $to.after(1) };
};

/** Adds an empty default text block at `position`, between top-level blocks, and puts the caret in it, where the content allows one. */
const continueInNewTextBlock = (transaction: Transaction, position: number): void => {
    const { doc } = transaction;
    const textBlockType = doc.contentMatchAt(doc.resolve(position).index()).defaultType;
    if (!textBlockType?.isTextblock) {
        return;
    }

    const textBlock = textBlockType.createAndFill();
    if (!textBlock) {
        return;
    }

    transaction.insert(position, textBlock);
    transaction.setSelection(TextSelection.create(transaction.doc, position + 1));
};

/** Where the empty default text block with the caret starts, if a block of `nodeType` takes its place. */
const replacedTextBlockStart = ({ doc, selection }: Transaction, nodeType: PmNodeType): number | null => {
    const { $to } = selection;
    if (!selection.empty || $to.depth !== 1 || $to.parent.content.size > 0) {
        return null;
    }
    if ($to.parent.type !== doc.contentMatchAt(0).defaultType) {
        return null;
    }

    const index = $to.index(0);
    if (index === 0 || doc.child(index - 1).type === nodeType) {
        return null;
    }

    return $to.before(1);
};

/** Puts `node` at `position`, or in place of the empty text block with the caret, and moves the caret where needed. */
const insertAfterBlock = (transaction: Transaction, position: number, node: PmNode): void => {
    const replacedFrom = replacedTextBlockStart(transaction, node.type);
    const from = replacedFrom ?? position;
    // Over an empty range this is a plain insert.
    transaction.replaceWith(from, position, node);

    const end = from + node.nodeSize;
    if (replacedFrom !== null) {
        // Text only: a selected void block would be overwritten by typing.
        const nextText = Selection.findFrom(transaction.doc.resolve(end), 1, true);
        if (nextText !== null) {
            transaction.setSelection(nextText);
            return;
        }
    }

    // A leaf block cannot hold the caret, so with no text after it there would be nowhere to type.
    const hasLostCaretPlace = replacedFrom !== null || end === transaction.doc.content.size;
    if (node.isLeaf && hasLostCaretPlace) {
        continueInNewTextBlock(transaction, end);
    }
};

const insertAtPlace = (transaction: Transaction, place: InsertionPlace, node: PmNode): void => {
    switch (place.kind) {
        case 'afterBlock':
            insertAfterBlock(transaction, place.position, node);
            return;
        case 'insideList':
            transaction.split(place.position);
            // One position on is between the two halves of the list.
            transaction.insert(place.position + 1, node);
            return;
    }
};

/**
 * Block types and the attributes on them. Which block the selection is in is
 * not here: features read that off the selection snapshot.
 */
export const createBlockApi = (
    getView: () => EditorView,
    schema: Schema,
    registry: PluginRegistry,
    dispatch: Dispatch,
): EditorControlApi['blocks'] => {
    return {
        setType(type, value, { leaveLists = false } = {}) {
            const nodeType = schema.nodes[type];
            if (!nodeType) {
                warnUnknownType('blocks.setType', type);
                return;
            }
            const view = getView();
            const transaction = setTypeTransaction({
                state: view.state,
                registry,
                schema,
                nodeType,
                value,
                leaveLists,
            });

            if (transaction !== null) {
                dispatch(transaction.scrollIntoView());
            }

            view.focus();
        },
        canSetType(type, value) {
            // No warning: toolbars ask on every render.
            const nodeType = schema.nodes[type];
            if (!nodeType) {
                return false;
            }

            const { state } = getView();
            const transaction = setTypeTransaction({ state, registry, schema, nodeType, value, leaveLists: false });

            return transaction !== null;
        },
        split() {
            const view = getView();
            if (newlineInCode(view.state)) {
                // Enter adds a line in a block of code rather than splitting it.
                return false;
            }

            const split = splitKeepingCarriedAttrs(registry)(view.state, dispatch);
            if (split) {
                view.focus();
            }

            return split;
        },
        count(type) {
            const { doc } = getView().state;
            let count = 0;
            for (let index = 0; index < doc.childCount; index++) {
                if (doc.child(index).type.name === type) {
                    count++;
                }
            }

            return count;
        },
        insertAfter(type) {
            const nodeType = schema.nodes[type];
            if (!nodeType) {
                warnUnknownType('blocks.insertAfter', type);
                return;
            }
            if (!nodeType.isBlock) {
                warnBlockNotInserted(type, NOT_A_BLOCK_REASON);
                return;
            }
            const view = getView();
            const { doc, selection } = view.state;
            const index = selection.$to.indexAfter(0);
            // Without this check the insert goes through the engine's fitter, which wraps or drops the block.
            if (!doc.canReplaceWith(index, index, nodeType)) {
                warnBlockNotInserted(type, NOT_AT_TOP_LEVEL_REASON);
                return;
            }
            const node = nodeType.createAndFill();
            if (!node) {
                warnBlockNotInserted(type, NOT_CREATABLE_EMPTY_REASON);
                return;
            }

            // The insert lies after the selection, which therefore stays unless it is moved.
            const transaction = view.state.tr;
            insertAtPlace(transaction, insertionPlaceOf(view.state, registry), node);

            dispatch(transaction.scrollIntoView());
            view.focus();
        },
        neighbors() {
            const { state } = getView();
            const place = insertionPlaceOf(state, registry);
            switch (place.kind) {
                case 'afterBlock': {
                    const { nodeBefore, nodeAfter } = state.doc.resolve(place.position);

                    return { before: nodeBefore?.type.name ?? null, after: nodeAfter?.type.name ?? null };
                }
                case 'insideList':
                    return { before: place.listType, after: place.listType };
            }
        },
        updateAttributes(attributes) {
            applyToTextBlocks(getView(), dispatch, attributes);
        },
        resetAttributes() {
            // Resets whichever attributes features inject into text blocks; names none.
            applyToTextBlocks(
                getView(),
                dispatch,
                Object.fromEntries(
                    [...registry.blockAttributes].map(([name, attribute]) => [name, attribute.default ?? null]),
                ),
            );
        },
    };
};
