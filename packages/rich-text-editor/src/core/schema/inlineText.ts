/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type RteInlineNode } from '#/core/model';

import { type ContentRegistry } from './contentRegistry';
import { type HtmlSpec } from './htmlSpec';

const childText = (child: HtmlSpec | string): string => {
    if (typeof child === 'string') {
        return child;
    }

    return specText(child);
};

/**
 * The text an inline element's markup holds — a mention's `@jane`. A `<br>`
 * is a line break and an image its `alt`, as plain text spells them.
 */
const specText = (spec: HtmlSpec): string => {
    if (spec.tag === 'br') {
        return '\n';
    }

    if (spec.tag === 'img') {
        return spec.attrs?.alt ?? '';
    }

    if (typeof spec.children === 'string') {
        return spec.children;
    }

    if (typeof spec.children !== 'object') {
        return '';
    }

    return spec.children.map(childText).join('');
};

/**
 * The children of a stored inline element. A stored node is not validated, so a
 * child that is not an object is skipped.
 */
export const storedInlineChildren = (inline: RteInlineNode): RteInlineNode[] => {
    const { children } = inline;
    if (!Array.isArray(children)) {
        return [];
    }

    return children.filter((child): child is RteInlineNode => typeof child === 'object' && child !== null);
};

/**
 * The text one stored inline holds: a run's text, a known element's markup text,
 * or for an element no plugin defines its children's text.
 */
export const inlineNodeText = (inline: RteInlineNode, registry: ContentRegistry): string => {
    if (inline.text !== undefined) {
        return inline.text;
    }

    const definition = registry.inlines.get(inline.type);
    if (definition) {
        const { type: _type, text: _text, ...value } = inline;
        return specText(definition.toHtml(value));
    }

    return storedInlineChildren(inline)
        .map((child) => inlineNodeText(child, registry))
        .join('');
};
