/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type RteBlockNode } from '#/core/model';
import { type ContentRegistry } from '#/core/schema';

import { type MarkdownForms } from '../forms';
import { type Tokenize } from '../markdownIt';

/** What a node lost on write: `path` is the index of each block, child and inline from `document.blocks` down to it. */
export type MarkdownLoss = {
    path: readonly number[];
    /** The block type, mark key, inline type or block attribute name that has no Markdown form. */
    type: string;
};

export type WriteContext = {
    registry: ContentRegistry;
    forms: MarkdownForms;
    breaks: boolean;
    /** Reads what a text block wrote back, to check that it reads as the block. */
    tokenize: Tokenize;
};

export type WriteState = WriteContext & { losses: MarkdownLoss[] };

export type NodeValue = Record<string, unknown>;

export type Path = readonly number[];

export const LINE_SEPARATOR = '\n';

const UNKNOWN_TYPE = 'unknown';

export const isNode = <TNode extends object>(value: unknown): value is TNode =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

/** What a loss names a node by: its type, or `unknown` for one a host sent without a usable type. */
export const typeNameOf = (node: unknown): string => {
    if (isNode<{ type?: unknown }>(node) && typeof node.type === 'string') {
        return node.type;
    }

    return UNKNOWN_TYPE;
};

export const samePath = (left: Path, right: Path): boolean =>
    left.length === right.length && left.every((step, index) => step === right[index]);

/** Adds the loss unless the node is already in `losses`, so a node is reported once however many rules find it. */
export const reportLoss = (losses: MarkdownLoss[], loss: MarkdownLoss): void => {
    if (!losses.some((reported) => reported.type === loss.type && samePath(reported.path, loss.path))) {
        losses.push(loss);
    }
};

export const childrenOf = (block: RteBlockNode): unknown[] => {
    if (Array.isArray(block.children)) {
        return block.children;
    }

    return [];
};
