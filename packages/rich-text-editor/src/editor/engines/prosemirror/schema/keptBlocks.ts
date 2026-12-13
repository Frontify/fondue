/* (c) Copyright Frontify Ltd., all rights reserved. */

import { isHistoryTransaction } from 'prosemirror-history';
import { type Node as PmNode } from 'prosemirror-model';
import { Plugin } from 'prosemirror-state';

import { type ContentRegistry, keptOnlyBlockTypesOf } from '#/core';

import { HOST_DOC } from './transactionMeta';

// A block's `kept` types load and edit as stored, yet no edit may add one: the schema accepts them, so this refuses the edit.

/** Parent block type to the child types stored content may hold there but no edit may add. */
export type KeptOnlyTypes = ReadonlyMap<string, ReadonlySet<string>>;

/** The blocks that declare `kept` types no other child rule allows, by parent type. */
export const keptOnlyTypesOf = (registry: ContentRegistry): KeptOnlyTypes => {
    const kept = new Map<string, ReadonlySet<string>>();
    for (const [type, definition] of registry.blocks) {
        const { content } = definition;
        if (typeof content !== 'object' || !('blocks' in content) || content.kept === undefined) {
            continue;
        }

        const keptOnly = keptOnlyBlockTypesOf(content, registry);
        if (keptOnly.length > 0) {
            kept.set(type, new Set(keptOnly));
        }
    }

    return kept;
};

/** Whether a change leaves more kept-only placements in the document than it started with. */
export type AddsKeptBlock = (before: PmNode, after: PmNode) => boolean;

/**
 * Counts per node and remembers the count: nodes are persistent, so unchanged subtrees are reused
 * and an edit costs only the path it touched.
 */
export const addsKeptBlockOf = (kept: KeptOnlyTypes): AddsKeptBlock => {
    if (kept.size === 0) {
        return () => false;
    }

    const counts = new WeakMap<PmNode, number>();

    const countIn = (node: PmNode): number => {
        const known = counts.get(node);
        if (known !== undefined) {
            return known;
        }

        const keptOnly = kept.get(node.type.name);
        let count = 0;
        for (const child of node.children) {
            count += countIn(child);
            if (keptOnly?.has(child.type.name) === true) {
                count += 1;
            }
        }
        counts.set(node, count);

        return count;
    };

    return (before, after) => countIn(after) > countIn(before);
};

/**
 * Refuses a change that adds a kept-only block. A host document and an undo or redo pass: they bring back
 * what was stored.
 */
export const keptBlocksPlugin = (kept: KeptOnlyTypes): Plugin => {
    const addsKeptBlock = addsKeptBlockOf(kept);

    return new Plugin({
        filterTransaction(transaction, state) {
            if (!transaction.docChanged) {
                return true;
            }
            if (transaction.getMeta(HOST_DOC) === true || isHistoryTransaction(transaction)) {
                return true;
            }

            return !addsKeptBlock(state.doc, transaction.doc);
        },
    });
};
