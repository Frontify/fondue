/* (c) Copyright Frontify Ltd., all rights reserved. */

import { isLegacyElement, isLegacyText } from './legacyNode';
import { MAX_DEPTH, MAX_NODES, MAX_TEXT_LENGTH } from './limits';
import { type LegacyNode, type LegacyRichTextPath, type LegacyRichTextTree } from './types';
import { LEGACY_CHILDREN_KEY } from './vocabulary';

type TreeInspection =
    | { status: 'valid'; tree: LegacyRichTextTree }
    | { status: 'limit-exceeded' }
    | { status: 'invalid-node'; path: LegacyRichTextPath };

/** A node of the tree, or a value under a text leaf's `children`, which counts toward the limits only. */
type PendingRole = 'node' | 'leafChild';
type PendingNode = { role: PendingRole; value: unknown; path: LegacyRichTextPath };
type ChildRun = { role: PendingRole; children: unknown[] };
type PendingValue = { value: unknown; depth: number };
type PendingInspection =
    | Exclude<TreeInspection, { status: 'valid' }>
    | { status: 'node'; node: LegacyNode; childRun: ChildRun }
    | { status: 'leafChild'; childRun: ChildRun };

const NO_CHILDREN: ChildRun = { role: 'leafChild', children: [] };

const isLegacyNode = (value: unknown): value is LegacyNode => {
    return isLegacyText(value) || isLegacyElement(value);
};

// A consumer that walks `children` also walks them on a text leaf, so they count toward the depth limit.
const readLeafChildren = (value: unknown): ChildRun => {
    if (typeof value !== 'object' || value === null || !('children' in value) || !Array.isArray(value.children)) {
        return NO_CHILDREN;
    }

    return { role: 'leafChild', children: value.children };
};

// A consumer that serialises or clones the document recurses into every property value, so they count toward the depth limit too.
const exceedsValueDepth = (node: object, depth: number): boolean => {
    const pending: PendingValue[] = [];
    for (const [key, value] of Object.entries(node)) {
        if (key !== LEGACY_CHILDREN_KEY) {
            pending.push({ value, depth: depth + 1 });
        }
    }

    while (pending.length > 0) {
        const next = pending.pop();
        if (next === undefined) {
            break;
        }

        if (typeof next.value !== 'object' || next.value === null) {
            continue;
        }

        if (next.depth > MAX_DEPTH) {
            return true;
        }

        for (const child of Object.values(next.value)) {
            pending.push({ value: child, depth: next.depth + 1 });
        }
    }

    return false;
};

const inspectPending = (pending: PendingNode, startDepth: number): PendingInspection => {
    const { role, value, path } = pending;
    const depth = path.length + startDepth;
    if (depth > MAX_DEPTH) {
        return { status: 'limit-exceeded' };
    }

    if (typeof value === 'object' && value !== null && exceedsValueDepth(value, depth)) {
        return { status: 'limit-exceeded' };
    }

    switch (role) {
        case 'node':
            if (!isLegacyNode(value)) {
                return { status: 'invalid-node', path };
            }

            if (!isLegacyText(value)) {
                return { status: 'node', node: value, childRun: { role: 'node', children: value.children } };
            }

            if (value.text.length > MAX_TEXT_LENGTH) {
                return { status: 'limit-exceeded' };
            }

            return { status: 'node', node: value, childRun: readLeafChildren(value) };
        case 'leafChild':
            return { status: 'leafChild', childRun: readLeafChildren(value) };
    }
};

/**
 * Walks the raw tree without recursion, in document order. It stops at the first limit exceeded
 * or the first node that is not a text leaf or an element.
 *
 * @param startDepth - The levels above the tree that count toward the depth limit; 0 for a whole document.
 */
export const inspectLegacyTree = (tree: unknown[], startDepth: number): TreeInspection => {
    if (tree.length > MAX_NODES) {
        return { status: 'limit-exceeded' };
    }

    const roots: LegacyRichTextTree = [];
    const pending: PendingNode[] = [];
    let discovered = tree.length;

    for (let index = tree.length - 1; index >= 0; index--) {
        pending.push({ role: 'node', value: tree[index], path: [index] });
    }

    while (pending.length > 0) {
        const next = pending.pop();
        if (next === undefined) {
            break;
        }

        const { path } = next;
        const inspection = inspectPending(next, startDepth);

        switch (inspection.status) {
            case 'limit-exceeded':
            case 'invalid-node':
                return inspection;
            case 'node':
                if (path.length === 1) {
                    roots.push(inspection.node);
                }

                break;
            case 'leafChild':
                break;
        }

        const { childRun } = inspection;
        discovered += childRun.children.length;
        if (discovered > MAX_NODES) {
            return { status: 'limit-exceeded' };
        }

        for (let index = childRun.children.length - 1; index >= 0; index--) {
            pending.push({ role: childRun.role, value: childRun.children[index], path: [...path, index] });
        }
    }

    return { status: 'valid', tree: roots };
};
