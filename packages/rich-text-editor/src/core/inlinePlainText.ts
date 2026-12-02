/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type ContentRegistry } from './contentRegistry';
import { type RteInlineNode } from './document';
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

/** One run as text; an inline no plugin defines has no text to give. */
export const inlinePlainText = (inline: RteInlineNode, registry: ContentRegistry): string => {
    if (inline.text !== undefined) {
        return inline.text;
    }

    const definition = registry.inlines.get(inline.type);
    if (!definition) {
        return '';
    }

    const { type: _type, text: _text, ...value } = inline;

    return specText(definition.toHtml(value));
};
