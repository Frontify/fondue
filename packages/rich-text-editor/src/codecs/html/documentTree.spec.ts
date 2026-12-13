/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { defineBlock, defineContent, type RteBlockNode, type RteDocumentOf } from '#/core';
import { buildContentRegistry } from '#/core/schema';

import { documentTree } from './documentTree';
import { toHtmlString } from './toHtmlString';

// A block's `classNameAt` is asked once per top-level block, with how many blocks of its type came before it.

const MARKER_FROM = 2;
const MARKER_CLASS = 'late';

const markerContent = defineContent({
    blocks: {
        marker: defineBlock({
            toHtml: () => ({ tag: 'hr', attrs: { class: 'own' } }),
            parse: [{ tag: 'hr' }],
            classNameAt: (index) => {
                if (index >= MARKER_FROM) {
                    return MARKER_CLASS;
                }

                return undefined;
            },
        }),
        plain: defineBlock({
            toHtml: () => ({ tag: 'br' }),
            parse: [{ tag: 'br' }],
        }),
        wrapper: defineBlock({
            content: { blocks: ['marker'] },
            toHtml: () => ({ tag: 'div', children: true }),
            parse: [{ tag: 'div' }],
        }),
    },
});

const registry = buildContentRegistry([markerContent]);

const doc = (...blocks: RteBlockNode[]): RteDocumentOf => ({ version: 1, blocks });
const marker: RteBlockNode = { type: 'marker' };
const plain: RteBlockNode = { type: 'plain' };

const htmlOf = (document: RteDocumentOf): string =>
    toHtmlString(documentTree(document, registry, { useComponents: false }));

describe('the class a block gets from its place among blocks of its type', () => {
    it('is added to the own class of each block it is returned for', () => {
        expect(htmlOf(doc(marker, marker, marker, marker))).toBe(
            '<hr class="own"/><hr class="own"/><hr class="own late"/><hr class="own late"/>',
        );
    });

    it('counts blocks of its own type only', () => {
        expect(htmlOf(doc(marker, plain, plain, marker, plain, marker))).toBe(
            '<hr class="own"/><br/><br/><hr class="own"/><br/><hr class="own late"/>',
        );
    });

    it('is left to blocks without one', () => {
        expect(htmlOf(doc(plain, plain, plain))).toBe('<br/><br/><br/>');
    });

    it('is not asked for blocks nested in another block', () => {
        const wrapper: RteBlockNode = {
            type: 'wrapper',
            children: [marker, marker, marker],
        };

        expect(htmlOf(doc(wrapper))).toBe('<div><hr class="own"/><hr class="own"/><hr class="own"/></div>');
    });
});
