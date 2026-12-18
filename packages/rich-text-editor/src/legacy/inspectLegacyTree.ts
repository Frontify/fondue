/* (c) Copyright Frontify Ltd., all rights reserved. */

import { isLegacyElement, isLegacyText, isUntypedLegacyElement, readCoercedLeafText } from './legacyNode';
import { MAX_DEPTH, MAX_NODES, MAX_TEXT_LENGTH } from './limits';
import {
    type LegacyElement,
    type LegacyNode,
    type LegacyRichTextPath,
    type LegacyRichTextTree,
    type LegacyText,
} from './types';
import { LEGACY_CHILDREN_KEY, LEGACY_PARAGRAPH_TYPE } from './vocabulary';

/**
 * A node the reader takes for what legacy drew: a leaf whose text is not a string, an element with no type,
 * or a member that is neither, which legacy could not draw. The path is in the tree `inspectLegacyTree` was given.
 */
export type LegacyTreeRepair =
    | { kind: 'text'; path: LegacyRichTextPath }
    | { kind: 'type'; path: LegacyRichTextPath }
    | { kind: 'drop'; path: LegacyRichTextPath };

type TreeInspection =
    | { status: 'valid'; tree: LegacyRichTextTree; repairs: LegacyTreeRepair[] }
    | { status: 'limit-exceeded' };

/** A node of the tree, or a value under a text leaf's `children`, which counts toward the limits only. */
type PendingRole = 'node' | 'leafChild';
type PendingNode = { role: PendingRole; value: unknown; path: LegacyRichTextPath };
type ChildRun = { role: PendingRole; children: unknown[] };
type PendingValue = { value: unknown; depth: number };
type NodeClass =
    | { kind: 'text'; node: LegacyText }
    | { kind: 'element'; node: LegacyElement }
    | { kind: 'coercedText'; node: LegacyNode; text: string }
    | { kind: 'untypedElement'; node: LegacyNode }
    | { kind: 'dropped'; node: LegacyNode };
type PendingInspection =
    | Exclude<TreeInspection, { status: 'valid' }>
    | { status: 'node'; node: LegacyNode; childRun: ChildRun }
    | { status: 'coercedLeaf'; node: LegacyNode; childRun: ChildRun }
    | { status: 'untypedElement'; node: LegacyNode; childRun: ChildRun }
    | { status: 'dropped'; node: LegacyNode; childRun: ChildRun }
    | { status: 'leafChild'; childRun: ChildRun };

// The paths come from `inspectLegacyTree` for the same tree, so a mismatch is a defect in the caller.
const PATH_MISMATCH_MESSAGE = 'The repair paths do not match the tree';

const PATH_KEY_SEPARATOR = ',';

const NO_CHILDREN: ChildRun = { role: 'leafChild', children: [] };

// A leaf with a coercible text, an element with no type or a member to drop is typed as a node until `repairLegacyTree` repairs it.
const classifyNode = (value: unknown): NodeClass => {
    if (isLegacyText(value)) {
        return { kind: 'text', node: value };
    }

    if (isLegacyElement(value)) {
        return { kind: 'element', node: value };
    }

    const coercedText = readCoercedLeafText(value);
    if (coercedText !== undefined) {
        return { kind: 'coercedText', node: value as LegacyNode, text: coercedText };
    }

    if (isUntypedLegacyElement(value)) {
        return { kind: 'untypedElement', node: value as LegacyNode };
    }

    return { kind: 'dropped', node: value as LegacyNode };
};

// A consumer that walks `children` also walks them on a text leaf, so they count toward the depth limit.
const readChildRun = (value: unknown, role: PendingRole): ChildRun => {
    if (typeof value !== 'object' || value === null || !('children' in value) || !Array.isArray(value.children)) {
        return NO_CHILDREN;
    }

    return { role, children: value.children };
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

const inspectNode = (value: unknown): PendingInspection => {
    const nodeClass = classifyNode(value);

    switch (nodeClass.kind) {
        case 'dropped':
            return { status: 'dropped', node: nodeClass.node, childRun: NO_CHILDREN };
        case 'coercedText':
            if (nodeClass.text.length > MAX_TEXT_LENGTH) {
                return { status: 'limit-exceeded' };
            }

            return { status: 'coercedLeaf', node: nodeClass.node, childRun: readChildRun(value, 'leafChild') };
        case 'text':
            if (nodeClass.node.text.length > MAX_TEXT_LENGTH) {
                return { status: 'limit-exceeded' };
            }

            return { status: 'node', node: nodeClass.node, childRun: readChildRun(value, 'leafChild') };
        case 'element':
            return {
                status: 'node',
                node: nodeClass.node,
                childRun: { role: 'node', children: nodeClass.node.children },
            };
        case 'untypedElement':
            return { status: 'untypedElement', node: nodeClass.node, childRun: readChildRun(value, 'node') };
    }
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
            return inspectNode(value);
        case 'leafChild':
            return { status: 'leafChild', childRun: readChildRun(value, 'leafChild') };
    }
};

/**
 * Walks the raw tree without recursion, in document order. It stops at the first limit exceeded.
 * A member that is not a text leaf or an element stays in the tree, with a `drop` repair to remove it.
 *
 * @param startDepth - The levels above the tree that count toward the depth limit; 0 for a whole document.
 */
export const inspectLegacyTree = (tree: unknown[], startDepth: number): TreeInspection => {
    if (tree.length > MAX_NODES) {
        return { status: 'limit-exceeded' };
    }

    const roots: LegacyRichTextTree = [];
    const repairs: LegacyTreeRepair[] = [];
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
                return inspection;
            case 'coercedLeaf':
                repairs.push({ kind: 'text', path });
                break;
            case 'untypedElement':
                repairs.push({ kind: 'type', path });
                break;
            case 'dropped':
                repairs.push({ kind: 'drop', path });
                break;
            case 'node':
            case 'leafChild':
                break;
        }

        if (path.length === 1 && inspection.status !== 'leafChild') {
            roots.push(inspection.node);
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

    return { status: 'valid', tree: roots, repairs };
};

// Copies the elements along the path, so a repair below them leaves the tree it was given as it was.
const copySpine = (roots: LegacyNode[], ownedSiblings: Set<LegacyNode[]>, path: LegacyRichTextPath): LegacyNode[] => {
    let siblings = roots;

    for (const index of path) {
        const element = siblings[index];
        // An element with no type is repaired before anything below it, because its path comes first.
        if (element === undefined || !isLegacyElement(element)) {
            throw new Error(PATH_MISMATCH_MESSAGE);
        }

        if (ownedSiblings.has(element.children)) {
            siblings = element.children;
            continue;
        }

        const copy = { ...element, children: [...element.children] };
        ownedSiblings.add(copy.children);
        siblings[index] = copy;
        siblings = copy.children;
    }

    return siblings;
};

const repairText = (node: LegacyNode | undefined): LegacyNode => {
    const text = readCoercedLeafText(node);
    if (node === undefined || text === undefined) {
        throw new Error(PATH_MISMATCH_MESSAGE);
    }

    return { ...node, text };
};

const repairType = (node: unknown): LegacyNode => {
    if (!isUntypedLegacyElement(node)) {
        throw new Error(PATH_MISMATCH_MESSAGE);
    }

    return { type: LEGACY_PARAGRAPH_TYPE, ...node };
};

const repairNode = (repair: Exclude<LegacyTreeRepair, { kind: 'drop' }>, node: LegacyNode | undefined): LegacyNode => {
    switch (repair.kind) {
        case 'text':
            return repairText(node);
        case 'type':
            return repairType(node);
    }
};

/**
 * Gives a copy of the tree with each repair applied: a leaf reads as the text legacy showed, an element with no
 * type reads as a paragraph, with `type` first, and a member legacy could not draw is removed. It copies only the
 * spine along each path and shares every other subtree; the tree it is given stays as it is.
 *
 * @param repairs - The repairs `inspectLegacyTree` found, in document order.
 */
export const repairLegacyTree = (tree: LegacyRichTextTree, repairs: LegacyTreeRepair[]): LegacyRichTextTree => {
    const roots = [...tree];
    const ownedSiblings = new Set<LegacyNode[]>([roots]);
    const drops: LegacyRichTextPath[] = [];

    for (const repair of repairs) {
        if (repair.kind === 'drop') {
            drops.push(repair.path);
            continue;
        }

        const nodeIndex = repair.path[repair.path.length - 1];
        if (nodeIndex === undefined) {
            throw new Error(PATH_MISMATCH_MESSAGE);
        }

        const siblings = copySpine(roots, ownedSiblings, repair.path.slice(0, -1));
        siblings[nodeIndex] = repairNode(repair, siblings[nodeIndex]);
    }

    // A removal shifts only the siblings after it, so removing from the last path back leaves each earlier path as it was.
    for (const path of drops.reverse()) {
        const nodeIndex = path[path.length - 1];
        if (nodeIndex === undefined) {
            throw new Error(PATH_MISMATCH_MESSAGE);
        }

        copySpine(roots, ownedSiblings, path.slice(0, -1)).splice(nodeIndex, 1);
    }

    return roots;
};

/**
 * Gives the path a node of the repaired tree had in the tree `inspectLegacyTree` was given, which still held the dropped members.
 *
 * @param repairs - The repairs `inspectLegacyTree` found, in document order.
 * @returns A function that turns a path of the repaired tree into a path of the given tree.
 */
export const createOriginalPathReader = (
    repairs: LegacyTreeRepair[],
): ((path: LegacyRichTextPath) => LegacyRichTextPath) => {
    const droppedIndexesByParent = new Map<string, number[]>();

    for (const repair of repairs) {
        const dropIndex = repair.path[repair.path.length - 1];
        if (repair.kind !== 'drop' || dropIndex === undefined) {
            continue;
        }

        const parentKey = repair.path.slice(0, -1).join(PATH_KEY_SEPARATOR);
        droppedIndexesByParent.set(parentKey, [...(droppedIndexesByParent.get(parentKey) ?? []), dropIndex]);
    }

    return (path) => {
        const originalPath: number[] = [];

        for (const index of path) {
            const droppedIndexes = droppedIndexesByParent.get(originalPath.join(PATH_KEY_SEPARATOR)) ?? [];
            let originalIndex = index;
            for (const droppedIndex of droppedIndexes) {
                if (droppedIndex > originalIndex) {
                    break;
                }

                originalIndex += 1;
            }

            originalPath.push(originalIndex);
        }

        return originalPath;
    };
};
