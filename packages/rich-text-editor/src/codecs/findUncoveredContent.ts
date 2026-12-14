/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type RteBlockNode, type RteDocumentOf, type RteInlineNode, type RteTextNode } from '#/core/model';
import { type RtePlugin } from '#/core/plugin';
import {
    type BlockDefinition,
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
 * Content the given plugins cannot edit: the editor keeps it as a placeholder or as carried keys and writes it back unchanged.
 * A mark's path is its text run's; an attribute's path is its block's.
 * A block of code with any child that is not a bare text run is reported whole, as a `block`, because the editor keeps the whole block as a placeholder.
 */
export type UncoveredContent =
    | {
          /** `placement` is a block of a declared type where its parent cannot hold it: an item or part outside its parent, or a type the parent's content does not name. */
          kind: 'block' | 'inline' | 'mark' | 'attribute' | 'placement';
          name: string;
          path: RichTextDocumentPath;
      }
    /** A text run inside a block that holds blocks, or inside a void block. */
    | { kind: 'text'; path: RichTextDocumentPath };

type ChildKind = 'inlines' | 'code' | 'blocks' | 'none';
type StoredChild = RteInlineNode | RteBlockNode;

const TEXT_KEY = 'text';
// The editor reads `type` off a text run as nothing, so it is no mark either.
const NON_MARK_KEYS = new Set([TEXT_KEY, 'type']);
const STRUCTURE_KEYS = new Set(['type', 'children']);
// A slot always has its spans while editing, whether or not the block declares them.
const SLOT_ROLES: readonly (BlockDefinition['gridRole'])[] = ['slot', 'headerSlot'];
const SLOT_SPAN_KEYS = new Set(['colspan', 'rowspan']);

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

// `undefined`, `null` and `false` turn a mark off, as an absent key does.
const isMarkOn = (value: unknown): boolean => value !== undefined && value !== null && value !== false;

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

        if (SLOT_SPAN_KEYS.has(key) && SLOT_ROLES.includes(definition.gridRole)) {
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
    path: RichTextDocumentPath,
    registry: ContentRegistry,
    found: UncoveredContent[],
): void => {
    // The editor skips a run without text before it reads any mark.
    if (run.text === '') {
        return;
    }

    for (const [key, value] of Object.entries(run)) {
        if (NON_MARK_KEYS.has(key) || !isMarkOn(value)) {
            continue;
        }

        if (!registry.marks.has(key)) {
            found.push({ kind: 'mark', name: key, path });
        }
    }
};

// The editor keeps a code block editable only when each child is a run of bare text: its one key is `text`, holding a string.
const isPlainRun = (child: StoredChild): boolean => {
    const keys = Object.keys(child);

    return keys.length === 1 && keys[0] === TEXT_KEY && isTextRun(child) && typeof child.text === 'string';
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
            findUncoveredMarks(run, path, registry, found);
            break;
        case 'code':
            // The whole block is checked once, where it is read.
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
            // The whole block is checked once, where it is read.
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
    const children: readonly StoredChild[] = block.children ?? [];

    // The placeholder keeps the whole block as stored, so nothing inside it is read.
    if (kind === 'code' && !children.every(isPlainRun)) {
        found.push({ kind: 'block', name: block.type, path });
        return;
    }

    findUncoveredAttributes(block, definition, path, registry, found);

    const blockTypes = typeof definition.content === 'object' ? childBlockTypesOf(definition.content, registry) : [];
    for (const [index, child] of children.entries()) {
        const childPath = [...path, index];

        if (isTextRun(child)) {
            findUncoveredInRun(child, kind, childPath, registry, found);
        } else {
            findUncoveredInElement(child, kind, blockTypes, childPath, registry, found);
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
 * Lists the blocks, inlines, marks, attributes, misplaced blocks and misplaced text runs of a document that the given plugins cannot edit.
 * A block of code is listed once, as a block, when any child is not a bare text run.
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
