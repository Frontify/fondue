/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Plugin as PmPlugin } from 'prosemirror-state';
import { Decoration, DecorationSet } from 'prosemirror-view';

import { directionOf } from '#/core';

/**
 * Gives each text block that holds a letter `dir="auto"`, read off its own text.
 * One without a letter gets none, so it follows the page in every browser.
 *
 * A decoration rather than an attribute of the node, because the direction is
 * presentation and never stored.
 */
export const textDirectionPlugin = (): PmPlugin =>
    new PmPlugin({
        props: {
            decorations(state) {
                const decorations: Decoration[] = [];
                state.doc.descendants((node, pos) => {
                    if (!node.isTextblock) {
                        return;
                    }

                    const dir = directionOf(node.textContent);
                    if (dir !== undefined) {
                        decorations.push(Decoration.node(pos, pos + node.nodeSize, { dir }));
                    }
                });

                return DecorationSet.create(state.doc, decorations);
            },
        },
    });
