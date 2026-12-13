/* (c) Copyright Frontify Ltd., all rights reserved. */

// Apart from the editing registry, so rendering, export and plain text never load hotkeys, toolbar or commands.

import { PARAGRAPH } from '#/core/model';

import {
    ANY_LIST,
    type BlockAttributeDefinition,
    type BlockDefinition,
    type ContentModel,
    defineBlock,
    GRID_ROLES,
    type GridRole,
    type InlineDefinition,
    type MarkDefinition,
    type RteContent,
    type RtePluginSchema,
    typesOf,
} from './definitions';
import { type HtmlSpec, type StyleMap, withRootStyle } from './htmlSpec';

/** The paragraph, registered ahead of every plugin's blocks so it is treated like any other block. */
const paragraphBlock: BlockDefinition = defineBlock({
    content: 'text',
    toHtml: () => ({ tag: 'p', children: true }),
    parse: [{ tag: 'p' }],
    markdown: { read: [{ token: 'paragraph_open' }], write: () => ({ first: '', rest: '' }) },
});

/** What rendering, export and plain text read from plugins and contents. */
export type ContentRegistry = {
    /** Every block type, the paragraph baseline first. */
    blocks: Map<string, BlockDefinition>;
    inlines: Map<string, InlineDefinition>;
    /** Outermost first (lower `nesting` wraps higher, ties keep plugin order), so engine and renderer nest alike. */
    marks: Map<string, MarkDefinition>;
    /** Carried by every text block (alignment). */
    blockAttributes: Map<string, BlockAttributeDefinition>;
    /** Inferred from `content: { items }`. */
    itemTypeByList: Map<string, string>;
    /** Classes for the element holding the content (the column layout). */
    contentClassNames: readonly string[];
    /** Custom properties set alongside them, later plugins winning. */
    contentProperties: Readonly<Record<string, string>>;
};

/** A bare content has no id, so errors name it by its first type. */
const firstTypeOf = (content: RteContent): string => typesOf(content)[0] ?? 'content';

type RegisterParams<TDefinition> = {
    /** What the types are, such as `'block type'`, as the error message names them. */
    kind: string;
    target: Map<string, TDefinition>;
    owners: Map<string, string>;
    owner: string;
    declared: Record<string, TDefinition> | undefined;
};

/** Throws when two plugins declare one type; the same definition twice is fine (two list plugins share their item). */
export const register = <TDefinition>({ kind, target, owners, owner, declared }: RegisterParams<TDefinition>): void => {
    for (const [type, definition] of Object.entries(declared ?? {})) {
        const existing = target.get(type);
        if (existing !== undefined && existing !== definition) {
            const first = owners.get(type);
            let message: string;
            if (first === undefined) {
                message = `Duplicate ${kind} "${type}": built into the editor and declared by plugin "${owner}".`;
            } else {
                message = `Duplicate ${kind} "${type}": declared by plugin "${first}" and plugin "${owner}".`;
            }
            throw new Error(message);
        }
        target.set(type, definition);
        if (!owners.has(type)) {
            owners.set(type, owner);
        }
    }
};

/** The type requires an id, but a hand-built plugin can omit it. */
const assertHasId = (plugin: RtePluginSchema): void => {
    if (typeof plugin.id === 'string' && plugin.id !== '') {
        return;
    }
    const first = typesOf(plugin.content)[0] ?? 'no type declared';
    throw new Error(`Plugin has no id: ${first}`);
};

/** A name no mounted plugin registers is dropped. */
const withMutualExcludes = (marks: Map<string, MarkDefinition>): Map<string, MarkDefinition> => {
    const excluded = new Map<string, Set<string>>();
    for (const [name, mark] of marks) {
        for (const other of mark.excludes ?? []) {
            if (!marks.has(other)) {
                continue;
            }
            excluded.set(name, (excluded.get(name) ?? new Set()).add(other));
            excluded.set(other, (excluded.get(other) ?? new Set()).add(name));
        }
    }
    const folded = new Map<string, MarkDefinition>();
    for (const [name, mark] of marks) {
        const names = excluded.get(name);
        if (mark.excludes === undefined && names === undefined) {
            folded.set(name, mark);
        } else {
            folded.set(name, { ...mark, excludes: [...(names ?? [])] });
        }
    }
    return folded;
};

/** A stable sort, so ties stay in mount order. */
const byNesting = (marks: Map<string, MarkDefinition>): Map<string, MarkDefinition> =>
    new Map([...marks].sort(([, left], [, right]) => (left.nesting ?? 0) - (right.nesting ?? 0)));

type ContentDraft = {
    blocks: Map<string, BlockDefinition>;
    inlines: Map<string, InlineDefinition>;
    marks: Map<string, MarkDefinition>;
    blockAttributes: Map<string, BlockAttributeDefinition>;
    itemTypeByList: Map<string, string>;
    contentClassNames: string[];
    contentProperties: Record<string, string>;
    blockOwners: Map<string, string>;
    inlineOwners: Map<string, string>;
    markOwners: Map<string, string>;
    attributeOwners: Map<string, string>;
};

const addContent = (draft: ContentDraft, content: RteContent | undefined, owner: string): void => {
    if (content?.contentClassName) {
        draft.contentClassNames.push(content.contentClassName);
    }
    Object.assign(draft.contentProperties, content?.contentProperties);

    register({ kind: 'block type', target: draft.blocks, owners: draft.blockOwners, owner, declared: content?.blocks });
    register({
        kind: 'inline type',
        target: draft.inlines,
        owners: draft.inlineOwners,
        owner,
        declared: content?.inlines,
    });
    register({ kind: 'mark type', target: draft.marks, owners: draft.markOwners, owner, declared: content?.marks });
    register({
        kind: 'block attribute',
        target: draft.blockAttributes,
        owners: draft.attributeOwners,
        owner,
        declared: content?.blockAttributes,
    });
    for (const [type, definition] of Object.entries(content?.blocks ?? {})) {
        if (typeof definition.content === 'object' && 'items' in definition.content) {
            draft.itemTypeByList.set(type, definition.content.items);
        }
    }
};

type GridRule = {
    /** What the role holds. */
    holds: 'parts' | 'blocks';
    /** The role a row or a slot must sit in, as one of its `{ parts }`. */
    parentRole: GridRole | undefined;
    /** What a grid's and a row's parts must be, as errors name them. */
    partName: string | undefined;
};

const gridRuleOf = (role: GridRole): GridRule => {
    switch (role) {
        case 'grid':
            return { holds: 'parts', parentRole: undefined, partName: 'row' };
        case 'row':
            return { holds: 'parts', parentRole: 'grid', partName: 'slot' };
        case 'slot':
            return { holds: 'blocks', parentRole: 'row', partName: undefined };
        case 'headerSlot':
            return { holds: 'blocks', parentRole: 'row', partName: undefined };
    }
};

/** The rule of a block's role, if it has one. */
const gridRuleOfBlock = (role: GridRole | undefined): GridRule | undefined => {
    if (role === undefined) {
        return undefined;
    }

    return gridRuleOf(role);
};

const childTypesOf = (content: BlockDefinition['content']): readonly string[] => {
    if (typeof content !== 'object') {
        return [];
    }
    if ('parts' in content) {
        return content.parts;
    }
    if ('blocks' in content) {
        return content.blocks;
    }
    return [content.items];
};

type GridBlock = { type: string; definition: BlockDefinition; owner: string };

const assertGridContent = ({ type, definition, owner }: GridBlock, role: GridRole): void => {
    const expected = gridRuleOf(role).holds;
    const { content } = definition;
    if (typeof content !== 'object' || !(expected in content)) {
        throw new Error(`Plugin "${owner}" makes "${type}" a ${role}, whose content must be \`{ ${expected} }\`.`);
    }
};

/** A grid's parts must be rows and a row's parts slots; a row or a slot sits nowhere else. */
const assertPlacement = (
    { type, definition, owner }: GridBlock,
    child: string,
    childRole: GridRole | undefined,
): void => {
    const role = definition.gridRole;
    const parentRole = gridRuleOfBlock(childRole)?.parentRole;
    const partName = gridRuleOfBlock(role)?.partName;

    if (partName !== undefined && parentRole !== role) {
        throw new Error(`Plugin "${owner}" makes "${type}" a ${role}, but its part "${child}" is not a ${partName}.`);
    }
    if (parentRole !== undefined && parentRole !== role) {
        throw new Error(
            `Plugin "${owner}" puts "${child}", a ${childRole}, in "${type}", which is not a ${parentRole}.`,
        );
    }
};

/** Every row needs a grid, and every slot a row, that holds it. */
const assertPlaced = (draft: ContentDraft, placed: ReadonlySet<string>): void => {
    for (const [type, definition] of draft.blocks) {
        const parentRole = gridRuleOfBlock(definition.gridRole)?.parentRole;
        if (parentRole !== undefined && !placed.has(type)) {
            const owner = draft.blockOwners.get(type) ?? type;
            throw new Error(
                `Plugin "${owner}" makes "${type}" a ${definition.gridRole}, but no ${parentRole} holds it.`,
            );
        }
    }
};

/**
 * Any other grid shape breaks grid editing at the first keystroke, so it is
 * rejected here, where the plugin can be named.
 */
const assertGridShapes = (draft: ContentDraft): void => {
    for (const [type, { gridRole }] of draft.blocks) {
        // Only an untyped plugin gets here: every typed role is one of GRID_ROLES.
        if (gridRole !== undefined && !GRID_ROLES.includes(gridRole)) {
            throw new Error(
                `Plugin "${draft.blockOwners.get(type) ?? type}" makes "${type}" a ${gridRole}, which is not a grid role (${GRID_ROLES.join(', ')}).`,
            );
        }
    }

    const placed = new Set<string>();
    for (const [type, definition] of draft.blocks) {
        const block = { type, definition, owner: draft.blockOwners.get(type) ?? type };
        if (definition.gridRole !== undefined) {
            assertGridContent(block, definition.gridRole);
        }
        for (const child of childTypesOf(definition.content)) {
            const childRole = draft.blocks.get(child)?.gridRole;
            assertPlacement(block, child, childRole);
            if (gridRuleOfBlock(childRole)?.parentRole !== undefined) {
                placed.add(child);
            }
        }
    }
    assertPlaced(draft, placed);
};

/** Reads only each entry's content, never a plugin's editing parts. */
export const buildContentRegistry = (entries: readonly (RtePluginSchema | RteContent)[]): ContentRegistry => {
    const draft: ContentDraft = {
        blocks: new Map<string, BlockDefinition>([[PARAGRAPH, paragraphBlock]]),
        inlines: new Map(),
        marks: new Map(),
        blockAttributes: new Map(),
        itemTypeByList: new Map(),
        contentClassNames: [],
        contentProperties: {},
        blockOwners: new Map(),
        inlineOwners: new Map(),
        markOwners: new Map(),
        attributeOwners: new Map(),
    };

    for (const entry of entries) {
        switch (entry.kind) {
            case 'content':
                addContent(draft, entry, firstTypeOf(entry));
                break;
            case 'plugin':
                assertHasId(entry);
                addContent(draft, entry.content, entry.id);
                break;
            // Only an untyped caller gets here: every typed entry is one of the two kinds above.
            default:
                throw new Error(
                    `Unknown entry kind ${JSON.stringify((entry as { kind?: unknown }).kind)}: build a plugin with \`definePlugin\` and a content with \`defineContent\`.`,
                );
        }
    }

    assertGridShapes(draft);

    return {
        blocks: draft.blocks,
        inlines: draft.inlines,
        marks: byNesting(withMutualExcludes(draft.marks)),
        blockAttributes: draft.blockAttributes,
        itemTypeByList: draft.itemTypeByList,
        contentClassNames: draft.contentClassNames,
        contentProperties: draft.contentProperties,
    };
};

/** The types kept out of the top level: list items and parts, reached only through the block that holds them. */
export const heldTypesOf = (registry: ContentRegistry): Set<string> => {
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

type BlockContent = Extract<ContentModel, { blocks: readonly string[] }>;

/** The names, `ANY_LIST` expanded to every list, without repeats. */
const expandedTypesOf = (names: readonly string[], registry: ContentRegistry): string[] => {
    const expanded = names.flatMap((name) => (name === ANY_LIST ? [...registry.itemTypeByList.keys()] : [name]));

    return [...new Set(expanded)];
};

/** The registered block types a block of this content holds, `ANY_LIST` expanded to every list, `kept` after `blocks`. */
export const childBlockTypesOf = (content: Extract<ContentModel, object>, registry: ContentRegistry): string[] => {
    if ('items' in content) {
        return [content.items];
    }

    if ('parts' in content) {
        return [...new Set(content.parts)];
    }

    const expanded = expandedTypesOf([...content.blocks, ...(content.kept ?? [])], registry);

    return expanded.filter((name) => registry.blocks.has(name));
};

/** The registered block types stored content may hold here that no edit may add: `kept` minus `blocks`. */
export const keptOnlyBlockTypesOf = (content: BlockContent, registry: ContentRegistry): string[] => {
    const allowed = new Set(expandedTypesOf(content.blocks, registry));

    return expandedTypesOf(content.kept ?? [], registry).filter(
        (name) => registry.blocks.has(name) && !allowed.has(name),
    );
};

/** The declared `defaults` fill the attributes missing from `stored` (the document node or the engine's node). */
export const blockValueOf = (definition: BlockDefinition, stored: Record<string, unknown>): Record<string, unknown> => {
    const defaults = definition.defaults ?? {};
    return Object.fromEntries(Object.entries(defaults).map(([name, fallback]) => [name, stored[name] ?? fallback]));
};

export const blockAttributeStyle = (registry: ContentRegistry, stored: Record<string, unknown>): StyleMap => {
    const style: StyleMap = {};
    for (const [name, attribute] of registry.blockAttributes) {
        const value = stored[name];
        if (typeof value !== 'string' || value === '') {
            continue;
        }

        const attributeStyle = attribute.style(value);
        if (attributeStyle !== null) {
            Object.assign(style, attributeStyle);
        }
    }
    return style;
};

/** Applies the block attributes to a text block's outermost element, so editor, readonly view and export agree. */
export const blockHtml = (
    registry: ContentRegistry,
    definition: BlockDefinition,
    stored: Record<string, unknown>,
): HtmlSpec => {
    const spec = definition.toHtml(blockValueOf(definition, stored));
    if (definition.content !== 'text') {
        return spec;
    }
    return withRootStyle(spec, blockAttributeStyle(registry, stored));
};
