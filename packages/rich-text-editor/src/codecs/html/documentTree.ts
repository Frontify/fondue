/* (c) Copyright Frontify Ltd., all rights reserved. */

// A stored document as one tree of what to draw, before it is drawn: the
// readonly view turns it into React, export into an HTML string, so the walk
// over blocks, marks and inlines (and the order marks nest in) exists once.
//
// A node's markup is its `toHtml`. With `useComponents`, its `render.component`
// takes over; the readonly view asks for that, export never does.

import { type ComponentType } from 'react';

import { codeTextOf, type RteBlockNode, type RteDocumentOf, type RteInlineNode, type RteTextNode } from '#/core/model';
import {
    blockAttributeStyle,
    blockHtml,
    blockValueOf,
    type ContentRegistry,
    directionOf,
    type HtmlAttributes,
    type HtmlSpec,
    type MarkDefinition,
    storedInlineChildren,
    type StyleMap,
    type TypeIndexed,
    withTypeIndexes,
} from '#/core/schema';

import styles from './document.module.scss';

export type DrawnNode =
    | string
    /** A node's markup, its content going where `children: true` is. */
    | { kind: 'html'; spec: HtmlSpec; content: DrawnNode[] }
    /** A node's `render.component`, its content as `children`. */
    | {
          kind: 'component';
          component: ComponentType<Record<string, unknown>>;
          props: Record<string, unknown>;
          style?: StyleMap;
          content: DrawnNode[];
      };

type Options = { useComponents: boolean };

const warnedUnknown = new Set<string>();

/**
 * Names, once per kind and type and outside production, a node no plugin passed in defines: a plugin left out,
 * or a document from a newer version. Drawing what can be drawn beats losing the whole document, so a block or
 * inline still draws its content and a mark is skipped.
 */
const warnUnknownType = (kind: 'block' | 'inline' | 'mark', type: string): void => {
    const key = `${kind}:${type}`;

    if (process.env.NODE_ENV === 'production' || warnedUnknown.has(key)) {
        return;
    }

    warnedUnknown.add(key);
    console.warn(
        `[RichTextRenderer] Unknown ${kind} type "${type}" skipped. Did you forget to pass the plugin that defines it in \`plugins\`?`,
    );
};

/** A stored mark value that puts the mark on: `false` and `null` say it is off, as if left out. */
const isCarried = (stored: unknown): boolean => stored !== undefined && stored !== null && stored !== false;

// --- Building blocks ---

const html = (spec: HtmlSpec, content: DrawnNode[] = []): DrawnNode => ({
    kind: 'html',
    spec,
    content,
});

/** The node drawn by its `render.component`, or null when components are off or it has none. */
const component = <TProps>(
    drawn: ComponentType<TProps> | undefined,
    props: Record<string, unknown>,
    content: DrawnNode[],
    options: Options,
    style?: StyleMap,
): DrawnNode | null => {
    if (!options.useComponents || !drawn) {
        return null;
    }

    return {
        kind: 'component',
        // Callers pass the props this component declares; the tree stores them loosely and only hands them back.
        component: drawn as unknown as ComponentType<Record<string, unknown>>,
        props,
        style,
        content,
    };
};

/** An empty text block still takes up a line, as it does while editing. */
const isEmpty = (inlines: readonly RteInlineNode[]): boolean =>
    inlines.length === 0 || (inlines.length === 1 && inlines[0]?.text === '');

/** The words of a text block's runs; an inline element has none, and gives no direction to the block. */
const textOf = (inlines: readonly RteInlineNode[]): string => {
    let text = '';
    for (const inline of inlines) {
        text += inline.text ?? '';
    }

    return text;
};

/** A mark a text run carries: its type, its value as `toHtml` takes it, and its definition. */
type CarriedMark = {
    type: string;
    value: Record<string, unknown>;
    definition: MarkDefinition;
};

/** A carried mark whose drawn content is still being collected. */
type OpenMark = CarriedMark & { content: DrawnNode[] };

/** The registry's marks as a list, cached per registry rather than rebuilt per text run. */
const markLists = new WeakMap<ContentRegistry, readonly [string, MarkDefinition][]>();
const markListOf = (registry: ContentRegistry): readonly [string, MarkDefinition][] => {
    let list = markLists.get(registry);
    if (list === undefined) {
        list = [...registry.marks];
        markLists.set(registry, list);
    }
    return list;
};

/** The marks a text run carries, outermost first — the registry's order. Unknown marks are left off. */
const carriedMarks = (text: RteTextNode, registry: ContentRegistry): CarriedMark[] => {
    for (const key of Object.keys(text)) {
        if (key !== 'text' && key !== 'type' && isCarried(text[key]) && !registry.marks.has(key)) {
            warnUnknownType('mark', key);
        }
    }
    return markListOf(registry)
        .filter(([type]) => isCarried(text[type]))
        .map(([type, definition]) => {
            const stored = text[type];
            return {
                type,
                value: stored === true ? {} : (stored as Record<string, unknown>),
                definition,
            };
        });
};

const sameValue = (left: unknown, right: unknown): boolean => {
    if (left === right) {
        return true;
    }
    if (typeof left !== 'object' || typeof right !== 'object' || left === null || right === null) {
        return false;
    }
    const leftEntries = Object.entries(left);
    return (
        leftEntries.length === Object.keys(right).length &&
        leftEntries.every(([key, value]) => sameValue(value, (right as Record<string, unknown>)[key]))
    );
};

const sameMark = (left: CarriedMark, right: CarriedMark): boolean =>
    left.type === right.type && sameValue(left.value, right.value);

/**
 * An inline element. One no plugin defines draws its children in a plain span, like an unknown block;
 * one with `text` of its own never gets here, as `inlineNodes` draws it as a run.
 */
const inlineElement = (
    inline: Exclude<RteInlineNode, RteTextNode>,
    registry: ContentRegistry,
    options: Options,
): DrawnNode | null => {
    const definition = registry.inlines.get(inline.type);
    if (!definition) {
        warnUnknownType('inline', inline.type);
        const content = inlineNodes(storedInlineChildren(inline), registry, options);
        if (content.length === 0) {
            return null;
        }

        return html({ tag: 'span', children: true }, content);
    }
    const { type: _type, text: _text, ...value } = inline;
    return component(definition.render?.component, { value }, [], options) ?? html(definition.toHtml(value));
};

/** How many of the open marks the run carries too, in the same order and with the same values. */
const sharedMarkCount = (open: readonly OpenMark[], marks: readonly CarriedMark[]): number => {
    let shared = 0;

    for (const [index, mark] of marks.entries()) {
        const opened = open[index];
        if (opened === undefined || !sameMark(opened, mark)) {
            break;
        }
        shared++;
    }

    return shared;
};

/** Draws each open mark beyond `keep` around what it collected, into the mark outside it or the root. */
const closeMarks = (root: DrawnNode[], open: OpenMark[], keep: number, options: Options): void => {
    while (open.length > keep) {
        const mark = open.pop();
        if (mark === undefined) {
            break;
        }

        const drawn =
            component(mark.definition.render?.component, { value: mark.value }, mark.content, options) ??
            html(mark.definition.toHtml(mark.value), mark.content);
        (open[open.length - 1]?.content ?? root).push(drawn);
    }
};

/**
 * A text block's inlines, with each mark drawn once around the whole stretch of
 * neighbours sharing it, as the editor does — wrapping each run alone would
 * split a code span at a superscript inside it, or a partly bold link, in two.
 *
 * Marks nest outermost first; a mark stays open while the following runs carry
 * it, and every mark outside it, with the same values.
 */
const inlineNodes = (inlines: readonly RteInlineNode[], registry: ContentRegistry, options: Options): DrawnNode[] => {
    const root: DrawnNode[] = [];
    const open: OpenMark[] = [];

    for (const inline of inlines) {
        if (inline.text === undefined) {
            const element = inlineElement(inline, registry, options);
            if (element !== null) {
                closeMarks(root, open, 0, options);
                root.push(element);
            }
            continue;
        }
        const marks = carriedMarks(inline, registry);
        const keep = sharedMarkCount(open, marks);
        closeMarks(root, open, keep, options);
        for (const mark of marks.slice(keep)) {
            open.push({ ...mark, content: [] });
        }
        (open[open.length - 1]?.content ?? root).push(inline.text);
    }
    closeMarks(root, open, 0, options);
    return root;
};

const isLineBreak = (node: DrawnNode | undefined): boolean =>
    typeof node === 'object' && node.kind === 'html' && node.spec.tag === 'br';

/** A text block's content: inlines, or one break when empty so the line still takes space. */
const textBlockContent = (
    inlines: readonly RteInlineNode[],
    registry: ContentRegistry,
    options: Options,
): DrawnNode[] => {
    if (isEmpty(inlines)) {
        return [html({ tag: 'br' })];
    }
    const content = inlineNodes(inlines, registry, options);
    // A trailing line break starts a line the browser would not draw; one more
    // break holds it open, as the editor shows it.
    if (isLineBreak(content[content.length - 1])) {
        content.push(html({ tag: 'br' }));
    }
    return content;
};

/** A block of code's content: its text as written, with no marks and no break held open. */
const codeRuns = (block: RteBlockNode): DrawnNode[] => {
    const text = codeTextOf(block.children);
    if (text === '') {
        return [];
    }

    return [text];
};

/** A child stored as a block (it has a type the plugins know, or children of its own) rather than an inline. */
const isBlockLike = (node: unknown, registry: ContentRegistry): boolean => {
    const { type, children } = node as { type?: unknown; children?: unknown };
    return Array.isArray(children) || (typeof type === 'string' && registry.blocks.has(type));
};

/**
 * A block no plugin defines: its content, in a plain `div`, so the text in it
 * still reads. Nothing when it holds nothing (a void block).
 */
const unknownBlockNode = (block: RteBlockNode, registry: ContentRegistry, options: Options): DrawnNode | null => {
    warnUnknownType('block', block.type);
    const children = (block.children as unknown[] | undefined) ?? [];
    if (children.length === 0) {
        return null;
    }
    let content: DrawnNode[];
    if (children.every((child) => isBlockLike(child, registry))) {
        content = (children as RteBlockNode[]).flatMap((child) => blockNode(child, registry, options) ?? []);
    } else {
        content = inlineNodes(children as RteInlineNode[], registry, options);
    }

    if (content.length === 0) {
        return null;
    }

    return html({ tag: 'div', children: true }, content);
};

/** A block's child. A list holds only items, so a block no plugin defines stands in one as an item of its own. */
const childNode = (
    child: RteBlockNode,
    parent: RteBlockNode,
    registry: ContentRegistry,
    options: Options,
): DrawnNode | null => {
    const drawn = blockNode(child, registry, options);
    const isUnknownInList = registry.itemTypeByList.has(parent.type) && !registry.blocks.has(child.type);
    if (drawn === null || !isUnknownInList) {
        return drawn;
    }
    return html({ tag: 'li', children: true }, [drawn]);
};

// --- Public ---

/** The block drawn, or null for a block no plugin defines that holds nothing. */
export const blockNode = (block: RteBlockNode, registry: ContentRegistry, options: Options): DrawnNode | null => {
    const definition = registry.blocks.get(block.type);
    if (!definition) {
        return unknownBlockNode(block, registry, options);
    }
    const stored = block as Record<string, unknown>;
    let content: DrawnNode[] = [];
    let style: StyleMap | undefined;
    let dir: HtmlAttributes['dir'];
    if (definition.content === 'text') {
        const inlines = (block.children as RteInlineNode[] | undefined) ?? [];
        content = textBlockContent(inlines, registry, options);
        style = blockAttributeStyle(registry, stored);
        dir = directionOf(textOf(inlines));
    } else if (definition.content === 'code') {
        content = codeRuns(block);
    } else if (definition.content !== undefined) {
        content = ((block.children as RteBlockNode[] | undefined) ?? []).flatMap(
            (child) => childNode(child, block, registry, options) ?? [],
        );
    }

    const drawn = component(
        definition.render?.component,
        { value: blockValueOf(definition, stored) },
        content,
        options,
        style,
    );
    if (drawn !== null) {
        return drawn;
    }

    const spec = blockHtml(registry, definition, stored);
    if (dir === undefined) {
        return html(spec, content);
    }

    return html({ ...spec, attrs: { ...spec.attrs, dir } }, content);
};

/** The drawn markup with a class added to its own, or as drawn when it has no element of its own to carry it (a component). */
const withClassName = (drawn: DrawnNode, className: string | undefined): DrawnNode => {
    if (className === undefined || typeof drawn === 'string' || drawn.kind !== 'html') {
        return drawn;
    }

    const own = drawn.spec.attrs?.class;
    if (own === undefined) {
        return {
            ...drawn,
            spec: {
                ...drawn.spec,
                attrs: { ...drawn.spec.attrs, class: className },
            },
        };
    }

    return {
        ...drawn,
        spec: {
            ...drawn.spec,
            attrs: { ...drawn.spec.attrs, class: `${own} ${className}` },
        },
    };
};

/** A top-level block drawn, with the class its definition gives it for its `typeIndex` among the top-level blocks of its type. */
export const topLevelBlockNode = (
    { item: block, typeIndex }: TypeIndexed<RteBlockNode>,
    registry: ContentRegistry,
    options: Options,
): DrawnNode | null => {
    const drawn = blockNode(block, registry, options);
    if (drawn === null) {
        return null;
    }

    return withClassName(drawn, registry.blocks.get(block.type)?.classNameAt?.(typeIndex));
};

export const documentTree = (doc: RteDocumentOf, registry: ContentRegistry, options: Options): DrawnNode[] =>
    withTypeIndexes(doc.blocks).flatMap((indexed) => topLevelBlockNode(indexed, registry, options) ?? []);

export type DocumentRootSpecOptions = Pick<HtmlAttributes, 'id'> & {
    /**
     * A class for the element the document sits in, beside the document's own
     */
    className?: string;
} & Partial<Pick<HtmlAttributes, 'data-test-id'>>;

/**
 * The element a document sits in: the document's own class, plugins' content
 * classes and their custom properties, and the host's id and test id. Readonly
 * view and export both wrap in it, so a document reads the same in either, and
 * as in the editor.
 */
export const documentRootSpec = (
    registry: ContentRegistry,
    { id, className, 'data-test-id': dataTestId }: DocumentRootSpecOptions = {},
): HtmlSpec => {
    const attrs: HtmlAttributes = {
        class: [styles.document, className, ...registry.contentClassNames].filter(Boolean).join(' '),
        style: { ...registry.contentProperties },
    };

    if (id !== undefined) {
        attrs.id = id;
    }

    if (dataTestId !== undefined) {
        attrs['data-test-id'] = dataTestId;
    }

    return { tag: 'div', attrs, children: true };
};
