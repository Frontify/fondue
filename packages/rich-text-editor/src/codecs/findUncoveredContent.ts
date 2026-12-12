/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type RteBlockNode, type RteDocumentOf, type RteInlineNode, type RteTextNode } from '#/core/model';
import { type RtePlugin } from '#/core/plugin';
import {
    type BlockDefinition,
    buildContentRegistry,
    type ContentModel,
    type ContentRegistry,
    type RteContent,
} from '#/core/schema';

/** Child indexes from the document's `blocks` array. */
export type RichTextDocumentPath = readonly number[];

/**
 * Content the given plugins cannot hold. A mark's path is its text run's; an attribute's path is its block's.
 * A block that holds text checks any child other than a text run as an inline; a block that holds code holds no marks or inlines.
 */
export type UncoveredContent =
    | {
          kind: 'block' | 'inline' | 'mark' | 'attribute';
          name: string;
          path: RichTextDocumentPath;
      }
    /** A text run inside a block that holds blocks, or inside a void block. */
    | { kind: 'text'; path: RichTextDocumentPath };

type ChildKind = 'inlines' | 'code' | 'blocks' | 'none';
type StoredChild = RteInlineNode | RteBlockNode;

const TEXT_KEY = 'text';
const STRUCTURE_KEYS = new Set(['type', 'children']);
const NO_MARKS: ReadonlySet<string> = new Set();

const childKindOf = (content: ContentModel | undefined): ChildKind => {
    if (typeof content === 'object') {
        return 'blocks';
    }

    switch (content) {
        case 'text':
            return 'inlines';
        case 'code':
            return 'code';
        case undefined:
            return 'none';
    }
};

const isTextRun = (child: StoredChild): child is RteTextNode => child.type === undefined;

const findUncoveredAttributes = (
    block: RteBlockNode,
    definition: BlockDefinition,
    path: RichTextDocumentPath,
    registry: ContentRegistry,
    found: UncoveredContent[],
): void => {
    for (const key of Object.keys(block)) {
        if (STRUCTURE_KEYS.has(key) || Object.keys(definition.defaults ?? {}).includes(key)) {
            continue;
        }

        // The shared block attributes go only to blocks that hold text.
        if (definition.content === 'text' && registry.blockAttributes.has(key)) {
            continue;
        }

        found.push({ kind: 'attribute', name: key, path });
    }
};

const findUncoveredMarks = (
    run: RteTextNode,
    marks: Pick<ReadonlySet<string>, 'has'>,
    path: RichTextDocumentPath,
    found: UncoveredContent[],
): void => {
    for (const key of Object.keys(run)) {
        if (key === TEXT_KEY) {
            continue;
        }

        if (!marks.has(key)) {
            found.push({ kind: 'mark', name: key, path });
        }
    }
};

const findUncoveredInRun = (
    run: RteTextNode,
    kind: ChildKind,
    path: RichTextDocumentPath,
    registry: ContentRegistry,
    found: UncoveredContent[],
): void => {
    switch (kind) {
        case 'inlines':
            findUncoveredMarks(run, registry.marks, path, found);
            break;
        case 'code':
            findUncoveredMarks(run, NO_MARKS, path, found);
            break;
        case 'blocks':
        case 'none':
            found.push({ kind: 'text', path });
            break;
    }
};

const findUncoveredInElement = (
    element: Exclude<StoredChild, RteTextNode>,
    kind: ChildKind,
    path: RichTextDocumentPath,
    registry: ContentRegistry,
    found: UncoveredContent[],
): void => {
    switch (kind) {
        case 'inlines':
            if (!registry.inlines.has(element.type)) {
                found.push({ kind: 'inline', name: element.type, path });
            }
            break;
        case 'code':
            found.push({ kind: 'inline', name: element.type, path });
            break;
        case 'blocks':
            // The block's declared content says its elements are blocks; stored JSON is not validated.
            findUncoveredInBlock(element as RteBlockNode, path, registry, found);
            break;
        case 'none':
            found.push({ kind: 'block', name: element.type, path });
            break;
    }
};

const findUncoveredInBlock = (
    block: RteBlockNode,
    path: RichTextDocumentPath,
    registry: ContentRegistry,
    found: UncoveredContent[],
): void => {
    const definition = registry.blocks.get(block.type);
    if (definition === undefined) {
        found.push({ kind: 'block', name: block.type, path });
        return;
    }

    findUncoveredAttributes(block, definition, path, registry, found);

    const kind = childKindOf(definition.content);
    const children: readonly StoredChild[] = block.children ?? [];
    for (const [index, child] of children.entries()) {
        const childPath = [...path, index];

        if (isTextRun(child)) {
            findUncoveredInRun(child, kind, childPath, registry, found);
        } else {
            findUncoveredInElement(child, kind, childPath, registry, found);
        }
    }
};

export type FindUncoveredContentOptions = {
    /**
     * The plugins, or only their content, whose blocks, marks, inlines and block attributes the document may use.
     * The paragraph is built in and needs no plugin.
     */
    plugins: readonly (RtePlugin | RteContent)[];
};

/**
 * Lists the blocks, inlines, marks, attributes and misplaced text runs of a document that the given plugins cannot hold.
 *
 * @example
 * const uncovered = findUncoveredContent(converted.document, { plugins });
 */
export const findUncoveredContent = (
    document: RteDocumentOf,
    { plugins }: FindUncoveredContentOptions,
): UncoveredContent[] => {
    const registry = buildContentRegistry(plugins);
    const found: UncoveredContent[] = [];

    for (const [index, block] of document.blocks.entries()) {
        findUncoveredInBlock(block, [index], registry, found);
    }

    return found;
};
