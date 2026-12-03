/* (c) Copyright Frontify Ltd., all rights reserved. */

import {
    Fragment,
    type Mark as PmMark,
    type Node as PmNode,
    type NodeType as PmNodeType,
    type Schema,
} from 'prosemirror-model';

import {
    codeTextOf,
    DOCUMENT_VERSION,
    type RteBlockNode,
    type RteDocumentOf,
    type RteInlineNode,
    type StoredMarkValue,
} from '#/core';

import { withSpansInRange } from './grid';
import { isCodeType } from './nodeKinds';
import { warnUndeclaredKey, warnUnholdableBlock, warnUnknownContent, warnUnplainCode } from './warnings';

/**
 * The document boundary: RTE format <-> engine format. The only place either
 * shape is read structurally. Inbound runs when a new `value` arrives, outbound
 * on every keystroke that changes the document (see `dispatchTransaction` in
 * editing.ts).
 */

/**
 * Marks and inline elements keep their whole value in ONE engine attribute, so
 * the engine needs to know nothing about its shape; this boundary flattens it
 * onto the document node. Every other file reads the value through this name.
 */
export const VALUE_ATTR = 'value';

/** Node-spec property set on a type that is only ever a draft: never handed to the host, whatever its value. */
export const DRAFT_SPEC = 'rteDraft';

// --- Content no mounted plugin knows ---
//
// Kept, not thrown and not dropped: a document written by an editor with more
// plugins must survive being edited by one with fewer, or the next `onChange`
// would hand the host back less than it gave. Each piece rides through the
// engine as an opaque value and comes out exactly as it went in.

/** A block of unknown type, whole: an uneditable placeholder in the text. */
export const UNKNOWN_BLOCK = '__rteUnknownBlock';
/** An inline element of unknown type, whole. */
export const UNKNOWN_INLINE = '__rteUnknownInline';
/** The unknown marks of a run of text, together: `{ glow: true, … }`. */
export const UNKNOWN_MARKS = '__rteUnknownMarks';
/** The attribute an unknown block or inline keeps its document node in, and the unknown marks their values. */
export const RAW_ATTR = 'raw';
/** The attribute a document node or known block keeps its undeclared stored keys in, as one object (or null). */
export const EXTRA_ATTR = '__rteExtra';

/** The words in a piece of unknown content, for its placeholder to show. */
export const plainTextOf = (raw: unknown): string => {
    if (typeof raw !== 'object' || raw === null) {
        return '';
    }
    const { text, children } = raw as { text?: unknown; children?: unknown };
    if (typeof text === 'string') {
        return text;
    }
    return Array.isArray(children) ? children.map(plainTextOf).join('') : '';
};

// --- Reading engine nodes: shared by both directions and the control API ---

/** ProseMirror nodes are not iterable — children have to be indexed. */
export const mapChildren = <TResult>(node: PmNode, map: (child: PmNode) => TResult): TResult[] => {
    const results: TResult[] = [];
    for (let index = 0; index < node.childCount; index++) {
        results.push(map(node.child(index)));
    }
    return results;
};

/** Attributes with a value; unset ones are absent from the document, not null. The extras object is not one. */
const definedAttrs = (attrs: Record<string, unknown>): Record<string, unknown> =>
    Object.fromEntries(
        Object.entries(attrs).filter(([name, value]) => name !== EXTRA_ATTR && value !== null && value !== undefined),
    );

/** A mark's value as the document and the control API see it: the one engine attribute it lives in. */
export const markValueOf = (mark: PmMark): Record<string, unknown> =>
    (mark.attrs[VALUE_ATTR] as Record<string, unknown> | null) ?? {};

/**
 * The reverse, for a mark or an inline element: engine attributes for a value.
 * An empty or absent value leaves the attribute to its default — `{}` for a
 * mark, a draft (`null`) for an inline that has editing UI to complete it.
 */
export const valueAttrsFor = (value: Record<string, unknown> | undefined): Record<string, unknown> => ({
    [VALUE_ATTR]: value !== undefined && Object.keys(value).length > 0 ? value : undefined,
});

/** Type and attributes only — what the toolbar needs, without dragging the subtree along. */
export const shallowBlock = (node: PmNode): { type: string; [attribute: string]: unknown } => {
    // An unknown block's only attribute is its stored data, which no plugin may see.
    if (node.type.name === UNKNOWN_BLOCK) {
        return { type: UNKNOWN_BLOCK };
    }
    return { ...definedAttrs(node.attrs), type: node.type.name };
};

/** The attributes a node type declared, picked off a document node (they live flat on it). */
const declaredAttrs = (
    node: Record<string, unknown>,
    declared: Record<string, unknown> = {},
): Record<string, unknown> =>
    Object.fromEntries(
        Object.keys(declared)
            .filter((name) => node[name] !== undefined)
            .map((name) => [name, node[name]]),
    );

/** The stored keys outside `reserved`, or null when there are none. Values stay exactly as stored, nulls included. */
const extrasOf = (
    stored: Record<string, unknown>,
    reserved: ReadonlySet<string>,
    owner: string,
): Record<string, unknown> | null => {
    const extras = Object.fromEntries(Object.entries(stored).filter(([key]) => !reserved.has(key)));
    if (Object.keys(extras).length === 0) {
        return null;
    }
    for (const key of Object.keys(extras)) {
        warnUndeclaredKey(owner, key);
    }
    return extras;
};

/** A node's extras as stored keys; a name its type declares belongs to the declared attribute, which wins. */
const extrasFrom = (node: PmNode): Record<string, unknown> => {
    const declared = new Set(Object.keys(node.type.spec.attrs ?? {}));
    const extras = (node.attrs[EXTRA_ATTR] ?? {}) as Record<string, unknown>;
    return Object.fromEntries(Object.entries(extras).filter(([key]) => key === EXTRA_ATTR || !declared.has(key)));
};

/**
 * `node` with each block's extras replaced by what `map` returns for them,
 * sharing every part `map` leaves as it is. Only blocks hold extras.
 */
export const mapExtras = (
    node: PmNode,
    map: (extras: Record<string, unknown>) => Record<string, unknown> | null,
): PmNode => {
    let content = node.content;
    if (!node.isTextblock) {
        let changed = false;
        const children = mapChildren(node, (child) => {
            const mapped = mapExtras(child, map);
            changed ||= mapped !== child;
            return mapped;
        });
        if (changed) {
            content = Fragment.from(children);
        }
    }
    let attrs = node.attrs;
    const extras = node.attrs[EXTRA_ATTR] as Record<string, unknown> | null | undefined;
    if (extras !== null && extras !== undefined) {
        const mapped = map(extras);
        if (mapped !== extras) {
            attrs = { ...node.attrs, [EXTRA_ATTR]: mapped };
        }
    }
    if (content === node.content && attrs === node.attrs) {
        return node;
    }
    return node.type.create(attrs, content, node.marks);
};

// --- RTE format -> engine ---

/**
 * A document whose blocks are all known but do not fit together — a list
 * holding a paragraph where its items belong. Thrown rather than repaired, for
 * the same reason an unknown type is: the next `onChange` would otherwise write
 * back a different document than the host handed over. Only a parent with no
 * room for an unknown block (a list over its items, a grid over its parts) still
 * throws; every other parent, the root included, loads a known block it cannot
 * hold as an unknown block, kept unchanged.
 */
const invalidDocument = (nodeType: PmNodeType, content: readonly PmNode[]): Error =>
    new Error(
        `Invalid document: a "${nodeType.name}" cannot hold ${
            content.length === 0 ? 'nothing' : content.map((node) => `"${node.type.name}"`).join(', ')
        }.`,
    );

/**
 * `create`, refusing content the type does not allow there. Only a parent with
 * no room for an unknown block (a list over its items, a grid over its parts)
 * still throws; see `blocksToEngine`. Content that is merely missing (no blocks
 * at all, a list without items) is filled in with empty blocks, as an empty
 * document is.
 */
const createFilled = (nodeType: PmNodeType, attrs: Record<string, unknown> | null, content: PmNode[]): PmNode => {
    const node = nodeType.createAndFill(attrs, content);
    if (node === null) {
        throw invalidDocument(nodeType, content);
    }
    return node;
};

const inlinesToEngine = (children: RteInlineNode[], schema: Schema): PmNode[] => {
    const nodes: PmNode[] = [];
    for (const child of children) {
        // Text nodes carry `text`, inline elements `type`; reading one discriminates the union.
        if (child.text !== undefined) {
            if (child.text === '') {
                continue;
            }
            const { text, type: _type, ...markValues } = child;
            // `false` and `null` say the mark is off, as absent does.
            const marks: PmMark[] = [];
            const unknownMarks: Record<string, unknown> = {};
            for (const [key, value] of Object.entries(markValues)) {
                if (value === undefined || value === null || value === false) {
                    continue;
                }
                const markType = schema.marks[key];
                if (!markType || key === UNKNOWN_MARKS) {
                    warnUnknownContent('mark', key);
                    unknownMarks[key] = value;
                    continue;
                }
                // `true` when it carries nothing, else its value (see `StoredMarkValue`).
                const stored = value as StoredMarkValue;
                marks.push(markType.create(valueAttrsFor(stored === true ? undefined : stored)));
            }
            const unknownMarksType = schema.marks[UNKNOWN_MARKS];
            if (unknownMarksType && Object.keys(unknownMarks).length > 0) {
                marks.push(unknownMarksType.create({ [RAW_ATTR]: unknownMarks }));
            }
            nodes.push(schema.text(text, marks));
            continue;
        }
        const { type, text: _text, ...value } = child;
        const nodeType = schema.nodes[type];
        if (!nodeType || !nodeType.isInline || type === UNKNOWN_INLINE) {
            warnUnknownContent('inline', type);
            nodes.push(schema.node(UNKNOWN_INLINE, { [RAW_ATTR]: child }));
            continue;
        }
        nodes.push(nodeType.create(valueAttrsFor(value)));
    }
    return nodes;
};

/** A run of bare text: no marks and no inline element, which a block of code cannot hold. */
const isPlainRun = (child: unknown): boolean => {
    if (typeof child !== 'object' || child === null) {
        return false;
    }

    const keys = Object.keys(child);

    return keys.length === 1 && keys[0] === 'text' && 'text' in child && typeof child.text === 'string';
};

/** A block of code holds the text of the children that have any, as written: no marks, no inline elements. */
const codeToEngine = (children: unknown, schema: Schema): PmNode[] => {
    const code = codeTextOf(children);
    if (code === '') {
        return [];
    }

    return [schema.text(code)];
};

/** The node type a stored block loads as; undefined means unknown content. */
const knownBlockType = (schema: Schema, type: string): PmNodeType | undefined => {
    const nodeType = schema.nodes[type];
    if (!nodeType || nodeType.isInline || nodeType === schema.topNodeType || type === UNKNOWN_BLOCK) {
        return undefined;
    }

    return nodeType;
};

/**
 * A block the parent can never hold, where it has room for an unknown one to stand in. Every
 * content expression repeats a set of alternatives, so the opening match accepts every type the parent can hold.
 */
const cannotHold = (parent: PmNodeType, nodeType: PmNodeType, schema: Schema): boolean => {
    const unknownBlock = schema.nodes[UNKNOWN_BLOCK];
    if (unknownBlock === undefined) {
        return false;
    }

    const opening = parent.contentMatch;

    return opening.matchType(unknownBlock) !== null && opening.matchType(nodeType) === null;
};

const blocksToEngine = (parent: PmNodeType, blocks: RteBlockNode[], schema: Schema): PmNode[] =>
    blocks.map((block) => {
        const nodeType = knownBlockType(schema, block.type);
        if (nodeType !== undefined && cannotHold(parent, nodeType, schema)) {
            warnUnholdableBlock(parent.name, block.type);
            return schema.node(UNKNOWN_BLOCK, { [RAW_ATTR]: block });
        }

        return blockToEngine(block, schema);
    });

/**
 * A block's children are inlines or blocks depending on what the block type
 * declared — the schema decides, so the document format needs no marker.
 */
const childrenToEngine = (
    nodeType: PmNodeType,
    children: RteInlineNode[] | RteBlockNode[],
    schema: Schema,
): PmNode[] => {
    if (isCodeType(nodeType)) {
        return codeToEngine(children, schema);
    }
    if (nodeType.isTextblock) {
        return inlinesToEngine(children as RteInlineNode[], schema);
    }

    return blocksToEngine(nodeType, children as RteBlockNode[], schema);
};

export const blockToEngine = (block: RteBlockNode, schema: Schema): PmNode => {
    // A block this editor handed out: reuse the node it came from (see `engineNodeOf`).
    const known = engineNodeOf.get(block);
    if (known !== undefined && known.type.schema === schema) {
        return known;
    }
    const nodeType = knownBlockType(schema, block.type);
    if (nodeType === undefined) {
        warnUnknownContent('block', block.type);
        return schema.node(UNKNOWN_BLOCK, { [RAW_ATTR]: block });
    }
    if (isCodeType(nodeType) && !(block.children ?? []).every(isPlainRun)) {
        warnUnplainCode(block.type);
        return schema.node(UNKNOWN_BLOCK, { [RAW_ATTR]: block });
    }
    const stored = block as Record<string, unknown>;
    const reserved = new Set(['type', 'children', ...Object.keys(nodeType.spec.attrs ?? {})]);
    // A stored key named like the extras attribute is just another undeclared key.
    reserved.delete(EXTRA_ATTR);
    const attrs = {
        ...declaredAttrs(stored, nodeType.spec.attrs),
        [EXTRA_ATTR]: extrasOf(stored, reserved, `block "${block.type}"`),
    };
    return createFilled(
        nodeType,
        withSpansInRange(nodeType, attrs),
        block.children ? childrenToEngine(nodeType, block.children, schema) : [],
    );
};

/**
 * The document's own undeclared keys. No edit changes them, so they stay out of
 * the engine document: a host changing only them redraws nothing.
 */
export const rootExtrasOf = (doc: RteDocumentOf): Record<string, unknown> | null =>
    extrasOf(doc as Record<string, unknown>, new Set(['version', 'blocks']), 'the document');

export const toEngineDocument = (doc: RteDocumentOf, schema: Schema): PmNode => {
    const docType = schema.nodes.doc;
    if (!docType) {
        throw new Error('Schema is missing the "doc" node type.');
    }
    // A block the host repeats comes in as one engine node: each place gets its own
    // extras, so an edit never takes one for a copy of the other.
    const seen = new Set<Record<string, unknown>>();
    return mapExtras(createFilled(docType, null, blocksToEngine(docType, doc.blocks, schema)), (extras) => {
        if (seen.has(extras)) {
            return { ...extras };
        }
        seen.add(extras);
        return extras;
    });
};

// --- Engine -> RTE format ---
//
// Runs on every keystroke over an unbounded document. Engine nodes are
// immutable and an edit rebuilds only the path it touched, so conversions are
// remembered per node and the walk costs what changed, not the document size.
//
// Consequences: documents handed to `onChange` SHARE their unchanged parts (a
// host memoizing on a block holds still while another is edited), so what comes
// out must not be mutated.

/** Keyed on the engine node, so entries go away exactly when it does. */
const convertedInlines = new WeakMap<PmNode, RteInlineNode>();
const convertedBlocks = new WeakMap<PmNode, RteBlockNode>();
/**
 * The way back: which engine node a block handed out came from. A host that
 * echoes a document as a new object, its unchanged blocks shared, then costs
 * what changed rather than the whole document on the way in.
 */
const engineNodeOf = new WeakMap<RteBlockNode, PmNode>();

/** An inline not part of the document: valueless while its view completes it, or of a type that is only ever a draft. */
const isDraft = (node: PmNode): boolean => {
    if (!node.isInline || node.isText) {
        return false;
    }

    return node.attrs[VALUE_ATTR] === null || node.type.spec[DRAFT_SPEC] === true;
};

/** The engine document as the host's copy of it reads: drafts left out. Unchanged when there are none. */
export const withoutDrafts = (node: PmNode): PmNode => {
    if (node.isLeaf) {
        return node;
    }
    let changed = false;
    const children = mapChildren(node, (child) => {
        const kept = isDraft(child) ? null : withoutDrafts(child);
        changed ||= kept !== child;
        return kept;
    }).filter((child) => child !== null);
    // `Fragment.from` joins the text a draft separated, as reading the host's copy back in does.
    return changed ? node.copy(Fragment.from(children)) : node;
};

export const inlineFromEngine = (child: PmNode): RteInlineNode | null => {
    if (isDraft(child)) {
        return null;
    }
    const remembered = convertedInlines.get(child);
    if (remembered !== undefined) {
        return remembered;
    }

    let converted: RteInlineNode;
    if (child.type.name === UNKNOWN_INLINE) {
        converted = child.attrs[RAW_ATTR] as RteInlineNode;
    } else if (child.isText) {
        const text: Record<string, unknown> = { text: child.text ?? '' };
        for (const mark of child.marks) {
            if (mark.type.name === UNKNOWN_MARKS) {
                Object.assign(text, mark.attrs[RAW_ATTR]);
                continue;
            }
            // A mark that carries nothing is stored as `true` — see `StoredMarkValue`.
            const value = markValueOf(mark);
            text[mark.type.name] = Object.keys(value).length > 0 ? value : true;
        }
        converted = text as RteInlineNode;
    } else {
        converted = {
            type: child.type.name,
            ...(child.attrs[VALUE_ATTR] as Record<string, unknown>),
        };
    }

    convertedInlines.set(child, converted);
    return converted;
};

const blockFromEngine = (node: PmNode): RteBlockNode => {
    const remembered = convertedBlocks.get(node);
    if (remembered !== undefined) {
        return remembered;
    }

    if (node.type.name === UNKNOWN_BLOCK) {
        return node.attrs[RAW_ATTR] as RteBlockNode;
    }

    const block: Record<string, unknown> = {
        type: node.type.name,
        ...extrasFrom(node),
        ...definedAttrs(node.attrs),
    };
    if (node.isTextblock) {
        block.children = mapChildren(node, inlineFromEngine).filter((child) => child !== null);
    } else if (!node.isAtom) {
        block.children = mapChildren(node, blockFromEngine);
    }

    const converted = block as unknown as RteBlockNode;
    convertedBlocks.set(node, converted);
    engineNodeOf.set(converted, node);
    return converted;
};

/**
 * The document itself is built fresh every time, unlike the blocks in it: a new
 * object is what tells a host its `value` changed. `rootExtras` are the
 * document's own undeclared keys, from `rootExtrasOf`.
 */
export const toRteDocument = (doc: PmNode, rootExtras: Record<string, unknown> | null = null): RteDocumentOf => ({
    version: DOCUMENT_VERSION,
    blocks: mapChildren(doc, blockFromEngine),
    ...rootExtras,
});
