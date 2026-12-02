/* (c) Copyright Frontify Ltd., all rights reserved. */

import { setBlockType as pmSetBlockType } from 'prosemirror-commands';
import { type NodeType, type Schema } from 'prosemirror-model';
import { type EditorState, type Transaction } from 'prosemirror-state';
import { type EditorView } from 'prosemirror-view';

import { type EditorControlApi, type PluginRegistry } from '#/core';

import { keepCarriedAttrs } from './carriedAttrs';
import { type Dispatch } from './dispatch';
import { liftOutOfLists } from './lists';
import { warnUnknownType } from './warnings';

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

/** The one transaction `setType` would dispatch, or null when it would change nothing. */
const setTypeTransaction = (
    state: EditorState,
    registry: PluginRegistry,
    schema: Schema,
    nodeType: NodeType,
    value?: Record<string, unknown>,
): Transaction | null => {
    // A list item cannot hold the new type, so the blocks leave their lists
    // first. Everything is one transaction: one undo restores the list.
    const combined = state.tr;
    let current = state;
    const lifts = liftOutOfLists(current, registry, schema);

    for (const lift of lifts) {
        for (const step of lift.steps) {
            combined.step(step);
        }
        current = current.apply(lift);
    }

    // The engine's command only says whether the type can be set here;
    // the change itself keeps each block's carried attributes.
    const canSetType = pmSetBlockType(nodeType, value ?? {})(current);
    if (canSetType) {
        const typed = current.tr;
        for (const { $from, $to } of current.selection.ranges) {
            typed.setBlockType($from.pos, $to.pos, nodeType, keepCarriedAttrs(registry, nodeType, value));
        }
        for (const step of typed.steps) {
            combined.step(step);
        }
    }

    // Lifting alone is not enough: if the type cannot be set, nothing changes.
    if (canSetType && combined.docChanged) {
        return combined;
    }

    return null;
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
        setType(type, value) {
            const nodeType = schema.nodes[type];
            if (!nodeType) {
                warnUnknownType('blocks.setType', type);
                return;
            }
            const view = getView();
            const transaction = setTypeTransaction(view.state, registry, schema, nodeType, value);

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

            return setTypeTransaction(getView().state, registry, schema, nodeType, value) !== null;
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
