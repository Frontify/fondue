/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type MarkSpec as PmMarkSpec, type NodeSpec as PmNodeSpec, Schema } from 'prosemirror-model';

import {
    ANY_LIST,
    type BlockDefinition,
    blockHtml,
    type ContentRegistry,
    type InlineDefinition,
    inlineNodeText,
    type MarkDefinition,
    PARAGRAPH,
    type PluginRegistry,
    type RteInlineNode,
} from '#/core';

import {
    DRAFT_SPEC,
    EXTRA_ATTR,
    plainTextOf,
    RAW_ATTR,
    UNKNOWN_BLOCK,
    UNKNOWN_INLINE,
    UNKNOWN_MARKS,
    VALUE_ATTR,
} from './documentConversion';
import { gridNodeSpec, gridSlotAttrs } from './grid';
import { htmlSpecToDom } from './htmlSpecToDom';
import {
    blockParseRules,
    type DefaultStyleRule,
    defaultStyleRules,
    INLINE_PRIORITY,
    markParseRules,
    valueParseRules,
} from './pasteRules';

/**
 * The mounted features -> one engine schema (`buildSchema`, at the bottom, with
 * the per-kind spec builders above it). Built once at mount: the schema is
 * immutable, so changing the feature set means building a new editor.
 *
 * Four invariants live here, each marked where it is carried:
 *
 * (1) The paragraph baseline is declared FIRST (the registry puts it there).
 *     The first node matching the document's `block+` content is the engine's
 *     default block type — what an empty document holds and what pressing
 *     Enter creates.
 * (2) Marks are declared in NESTING order, not mount order, since the
 *     first-declared mark wraps the rest.
 * (3) Every content block except paragraph, lists and blocks made of parts is
 *     `defining`, which makes pasted content keep the block it was copied out of.
 * (4) A list item, and any part (a type named in some block's `{ parts }`),
 *     stays OUT of the `block` group; it is only ever reached through the block
 *     that holds it. That is also why the selection snapshot's `block` is the
 *     paragraph inside an item rather than the item itself.
 */

const contentExpression = (
    type: string,
    definition: BlockDefinition,
    known: Set<string>,
    lists: Set<string>,
): string | undefined => {
    const { content } = definition;
    if (content === undefined) {
        return undefined;
    }
    if (content === 'text') {
        return 'inline*';
    }
    if (content === 'code') {
        return 'text*';
    }
    if ('items' in content) {
        // Thrown, as with `blocks` below: left out, the list would lose its items on the way out.
        if (!known.has(content.items)) {
            throw new Error(`Block "${type}" declares items of type "${content.items}", which is not registered.`);
        }
        return `${content.items}+`;
    }
    if ('parts' in content) {
        // Thrown, as with `items`: a part has no other place to stand, so one left out would be lost on the way out.
        const missing = content.parts.find((name) => !known.has(name));
        if (missing !== undefined) {
            throw new Error(`Block "${type}" declares parts of type "${missing}", which is not registered.`);
        }
        if (content.parts.length === 0) {
            throw new Error(`Block "${type}" declares parts but names no type.`);
        }
        return `(${[...new Set(content.parts)].join(' | ')})+`;
    }
    const expanded = content.blocks.flatMap((name) => (name === ANY_LIST ? [...lists] : [name]));
    const contains = [...new Set(expanded)].filter((name) => known.has(name));
    if (contains.length === 0) {
        throw new Error(`Block "${type}" declares content blocks but none of those types are registered.`);
    }
    // Wherever blocks go, one no plugin knows may stand in for one.
    return `(${[...contains, UNKNOWN_BLOCK].join(' | ')})+`;
};

type BlockNodeSpecParams = {
    registry: PluginRegistry;
    /** A list item or a part: reached only through the block that holds it. */
    isHeld: boolean;
    known: Set<string>;
    lists: Set<string>;
};

const blockNodeSpec = (
    type: string,
    definition: BlockDefinition,
    { registry, isHeld, known, lists }: BlockNodeSpecParams,
): PmNodeSpec => {
    const isVoid = definition.content === undefined;
    const isList = typeof definition.content === 'object' && 'items' in definition.content;
    const hasParts = typeof definition.content === 'object' && 'parts' in definition.content;
    // Attributes every text block carries are engine attributes of each one.
    const carried = definition.content === 'text' ? [...registry.blockAttributes] : [];

    const spec: PmNodeSpec = {
        content: contentExpression(type, definition, known, lists),
        atom: isVoid,
        // Mod-click selects the innermost selectable node whole; for a block of
        // text that would only draw a ring around it.
        selectable: isVoid || registry.edits.has(type),
        // invariant (3)
        ...(isVoid || isList || hasParts || type === PARAGRAPH ? {} : { defining: true }),
        // invariant (4)
        ...(isHeld ? {} : { group: 'block' }),
        ...gridNodeSpec(definition),
        attrs: {
            [EXTRA_ATTR]: { default: null },
            ...gridSlotAttrs(definition),
            ...Object.fromEntries(
                Object.entries(definition.defaults ?? {}).map(([name, value]) => [name, { default: value ?? null }]),
            ),
            ...Object.fromEntries(carried.map(([name, attribute]) => [name, { default: attribute.default ?? null }])),
        },
        parseDOM: blockParseRules(definition, carried),
        toDOM: (node) => htmlSpecToDom(blockHtml(registry, definition, node.attrs)),
    };
    if (definition.content === 'code') {
        // Plain text that keeps its spaces and line breaks, and takes the marks off what is turned into it.
        spec.marks = '';
        spec.code = true;
        spec.whitespace = 'pre';
    }

    return spec;
};

type InlineNodeSpecParams = {
    hasEditView: boolean;
    hasCodeBlock: boolean;
};

const inlineNodeSpec = (
    definition: InlineDefinition,
    { hasEditView, hasCodeBlock }: InlineNodeSpecParams,
): PmNodeSpec => ({
    group: 'inline',
    inline: true,
    atom: true,
    // Swapped for a new line when a block turns into code, and back; without a code block a raw new line must keep reading as a space.
    linebreakReplacement: hasCodeBlock && definition.lineBreak === true,
    // With editing UI, a node inserted without a value is a draft (null) the UI
    // completes; without it, it stores the declared defaults.
    attrs: { [VALUE_ATTR]: { default: hasEditView ? null : (definition.defaults ?? {}) } },
    parseDOM: valueParseRules(definition.parse, INLINE_PRIORITY),
    toDOM: (node) => {
        const value = node.attrs[VALUE_ATTR] as Record<string, unknown> | null;
        // A draft has nothing portable to say yet.
        return value === null ? ['span'] : htmlSpecToDom(definition.toHtml(value));
    },
});

/** A draft type: the host's copy of the document leaves it out, whatever its value. */
const draftNodeSpec: PmNodeSpec = {
    group: 'inline',
    inline: true,
    atom: true,
    attrs: { [VALUE_ATTR]: { default: null } },
    [DRAFT_SPEC]: true,
    toDOM: () => ['span'],
};

/**
 * The mark itself plus the marks it excludes: the engine's list replaces its default of the mark itself.
 * @param type - the mark's name in the schema
 */
const excludesSpec = (type: string, definition: MarkDefinition): string | undefined => {
    if (!definition.excludes) {
        return undefined;
    }
    return [type, ...definition.excludes].join(' ');
};

const markSpec = (
    type: string,
    definition: MarkDefinition,
    defaultStyles: readonly DefaultStyleRule[],
): PmMarkSpec => ({
    // A mark turned on without a value carries its declared defaults.
    attrs: { [VALUE_ATTR]: { default: definition.defaults ?? {} } },
    inclusive: definition.inclusive ?? true,
    excludes: excludesSpec(type, definition),
    parseDOM: markParseRules(type, definition.parse, defaultStyles),
    toDOM: (mark) => htmlSpecToDom(definition.toHtml(mark.attrs[VALUE_ATTR] as Record<string, unknown>)),
});

// --- Content no mounted plugin knows (see `UNKNOWN_BLOCK` in documentConversion.ts) ---
//
// Shown, never edited: the words it holds, in a box the caret steps over. No
// parse rules, so pasting one in elsewhere brings its words, not the node.

const unknownBlockSpec: PmNodeSpec = {
    group: 'block',
    atom: true,
    selectable: true,
    attrs: { [RAW_ATTR]: {} },
    toDOM: (node) => ['div', { 'data-rte-unknown': '', contenteditable: 'false' }, plainTextOf(node.attrs[RAW_ATTR])],
};

const unknownInlineSpec = (registry: ContentRegistry): PmNodeSpec => ({
    group: 'inline',
    inline: true,
    atom: true,
    attrs: { [RAW_ATTR]: {} },
    toDOM: (node) => [
        'span',
        { 'data-rte-unknown': '', contenteditable: 'false' },
        // The raw attribute holds the stored node as it came in.
        inlineNodeText(node.attrs[RAW_ATTR] as RteInlineNode, registry),
    ],
});

/** Carried along with the text it is on, drawing nothing; typing next to it does not extend it. */
const unknownMarksSpec: PmMarkSpec = {
    attrs: { [RAW_ATTR]: {} },
    inclusive: false,
    toDOM: () => ['span', 0],
};

/** The types invariant (4) keeps out of the `block` group: list items and parts. */
const heldTypesOf = (registry: PluginRegistry): Set<string> => {
    const heldTypes = new Set(registry.itemTypeByList.values());
    for (const block of registry.blocks.values()) {
        if (typeof block.content === 'object' && 'parts' in block.content) {
            for (const part of block.content.parts) {
                heldTypes.add(part);
            }
        }
    }

    return heldTypes;
};

export const buildSchema = (registry: PluginRegistry): Schema => {
    const heldTypes = heldTypesOf(registry);
    const lists = new Set(registry.itemTypeByList.keys());
    const known = new Set(registry.blocks.keys());

    const nodes: Record<string, PmNodeSpec> = { doc: { content: 'block+' }, text: { group: 'inline' } };

    // invariant (1): the registry puts the paragraph first.
    let hasCodeBlock = false;
    for (const [type, block] of registry.blocks) {
        nodes[type] = blockNodeSpec(type, block, { registry, isHeld: heldTypes.has(type), known, lists });
        if (block.content === 'code') {
            hasCodeBlock = true;
        }
    }

    let lineBreakType: string | undefined;
    for (const [type, inline] of registry.inlines) {
        if (inline.lineBreak === true) {
            // One only: the engine swaps a single node type for a new line.
            if (lineBreakType !== undefined) {
                throw new Error(`Inlines "${lineBreakType}" and "${type}" are both a line break; a document has one.`);
            }
            lineBreakType = type;
        }
        nodes[type] = inlineNodeSpec(inline, { hasEditView: registry.edits.has(type), hasCodeBlock });
    }
    for (const type of registry.drafts.keys()) {
        nodes[type] = draftNodeSpec;
    }
    nodes[UNKNOWN_BLOCK] = unknownBlockSpec;
    nodes[UNKNOWN_INLINE] = unknownInlineSpec(registry);

    // invariant (2): the registry already holds marks in nesting order.
    const marks: Record<string, PmMarkSpec> = {};
    const defaultStyles = defaultStyleRules(registry);
    for (const [type, mark] of registry.marks) {
        marks[type] = markSpec(type, mark, defaultStyles);
    }
    // Last, so it wraps nothing a plugin's mark would.
    marks[UNKNOWN_MARKS] = unknownMarksSpec;

    return new Schema({ nodes, marks });
};
