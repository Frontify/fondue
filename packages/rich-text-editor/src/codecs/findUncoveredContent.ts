/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type RteBlockNode, type RteDocumentOf, type RteInlineNode, type RteTextNode } from '#/core/model';
import { type RtePlugin } from '#/core/plugin';
import {
    buildContentRegistry,
    childBlockTypesOf,
    type ContentModel,
    type ContentRegistry,
    heldTypesOf,
    type RteContent,
} from '#/core/schema';

/** Child indexes from the document's `blocks` array. */
export type RichTextDocumentPath = readonly number[];

/**
 * Content the given plugins cannot edit: the editor keeps it as a placeholder and writes it back unchanged.
 * A key the editor carries as it is, on a block or on a text run, is covered and not listed.
 * A `mark` is a key of a code run, which the editor keeps whole as a placeholder; its path is the run's.
 */
export type UncoveredContent =
    | {
          /** `placement` is a block of a declared type where its parent cannot hold it: an item or part outside its parent, or a type the parent's content does not name. */
          kind: 'block' | 'inline' | 'mark' | 'placement';
          name: string;
          path: RichTextDocumentPath;
      }
    /** A text run inside a block that holds blocks, or inside a void block. */
    | { kind: 'text'; path: RichTextDocumentPath };

type ChildKind = 'inlines' | 'code' | 'blocks' | 'none';
type StoredChild = RteInlineNode | RteBlockNode;

const TEXT_KEY = 'text';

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

// The editor tells a text run from an inline element by its `text`, so this does too.
const isTextRun = (child: StoredChild): child is RteTextNode => 'text' in child && child.text !== undefined;

// The editor keeps a code block editable only when each run holds nothing but `text`, whatever the other values are.
const findUncoveredCodeKeys = (run: RteTextNode, path: RichTextDocumentPath, found: UncoveredContent[]): void => {
    for (const key of Object.keys(run)) {
        if (key !== TEXT_KEY) {
            found.push({ kind: 'mark', name: key, path });
        }
    }
};

const findUncoveredInRun = (
    run: RteTextNode,
    kind: ChildKind,
    path: RichTextDocumentPath,
    found: UncoveredContent[],
): void => {
    switch (kind) {
        case 'inlines':
            // The editor carries every other key of a run as it is, a mark no plugin defines included.
            break;
        case 'code':
            findUncoveredCodeKeys(run, path, found);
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
    blockTypes: readonly string[],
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
            if (registry.blocks.has(element.type) && !blockTypes.includes(element.type)) {
                found.push({ kind: 'placement', name: element.type, path });
                break;
            }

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

    const kind = childKindOf(definition.content);
    const blockTypes = typeof definition.content === 'object' ? childBlockTypesOf(definition.content, registry) : [];
    const children: readonly StoredChild[] = block.children ?? [];
    for (const [index, child] of children.entries()) {
        const childPath = [...path, index];

        if (isTextRun(child)) {
            findUncoveredInRun(child, kind, childPath, found);
        } else {
            findUncoveredInElement(child, kind, blockTypes, childPath, registry, found);
        }
    }
};

export type FindUncoveredContentOptions = {
    /**
     * The plugins, or only their content, whose blocks and inlines the document may use.
     * The paragraph is built in and needs no plugin.
     */
    plugins: readonly (RtePlugin | RteContent)[];
};

/**
 * Lists the blocks, inlines, code run keys, misplaced blocks and misplaced text runs of a document that the given plugins cannot edit.
 * A key the editor carries as it is, such as an undeclared key on a block or an unknown mark on a text run, is covered.
 *
 * @example
 * const uncovered = findUncoveredContent(converted.document, { plugins });
 */
export const findUncoveredContent = (
    document: RteDocumentOf,
    { plugins }: FindUncoveredContentOptions,
): UncoveredContent[] => {
    const registry = buildContentRegistry(plugins);
    const heldTypes = heldTypesOf(registry);
    const found: UncoveredContent[] = [];

    for (const [index, block] of document.blocks.entries()) {
        if (heldTypes.has(block.type)) {
            found.push({ kind: 'placement', name: block.type, path: [index] });
            continue;
        }

        findUncoveredInBlock(block, [index], registry, found);
    }

    return found;
};
