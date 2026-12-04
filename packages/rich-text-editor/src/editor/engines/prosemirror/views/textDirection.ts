/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type Node as PmNode } from 'prosemirror-model';
import { Plugin as PmPlugin, PluginKey } from 'prosemirror-state';
import { Decoration, DecorationSet } from 'prosemirror-view';

import { directionOf } from '#/core';

const textDirectionKey = new PluginKey<DecorationSet>('textDirection');

const directionDecorations = (doc: PmNode): DecorationSet => {
    const decorations: Decoration[] = [];
    doc.descendants((node, pos) => {
        if (!node.isTextblock) {
            return;
        }

        const dir = directionOf(node.textContent);
        if (dir !== undefined) {
            decorations.push(Decoration.node(pos, pos + node.nodeSize, { dir }));
        }
    });

    return DecorationSet.create(doc, decorations);
};

/**
 * Gives each text block that holds a letter `dir="auto"`, read off its own text.
 * One without a letter gets none, so it follows the page in every browser.
 *
 * A decoration rather than an attribute of the node, because the direction is
 * presentation and never stored. It is rebuilt only when the document changes.
 */
export const textDirectionPlugin = (): PmPlugin<DecorationSet> =>
    new PmPlugin<DecorationSet>({
        key: textDirectionKey,
        state: {
            init: (_config, state) => directionDecorations(state.doc),
            apply: (tr, previous) => {
                if (!tr.docChanged) {
                    return previous;
                }

                return directionDecorations(tr.doc);
            },
        },
        props: {
            decorations: (state) => textDirectionKey.getState(state),
        },
    });
