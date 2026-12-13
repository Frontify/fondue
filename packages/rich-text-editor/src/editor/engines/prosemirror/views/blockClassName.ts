/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type Node as PmNode } from 'prosemirror-model';
import { Plugin as PmPlugin, PluginKey } from 'prosemirror-state';
import { Decoration, DecorationSet } from 'prosemirror-view';

import { type PluginRegistry, withTypeIndexes } from '#/core';

const blockClassNameKey = new PluginKey<DecorationSet>('blockClassName');

/** A top-level node with its position, typed by its name so `withTypeIndexes` can count it. */
type TopLevelNode = {
    type: string;
    node: PmNode;
    pos: number;
};

const classNameDecorations = (doc: PmNode, registry: PluginRegistry): DecorationSet => {
    const topLevel: TopLevelNode[] = [];
    let pos = 0;
    for (let index = 0; index < doc.childCount; index += 1) {
        const node = doc.child(index);
        topLevel.push({ type: node.type.name, node, pos });
        pos += node.nodeSize;
    }

    const decorations: Decoration[] = [];
    for (const { item, typeIndex } of withTypeIndexes(topLevel)) {
        const className = registry.blocks.get(item.type)?.classNameAt?.(typeIndex);
        if (className !== undefined) {
            decorations.push(Decoration.node(item.pos, item.pos + item.node.nodeSize, { class: className }));
        }
    }

    return DecorationSet.create(doc, decorations);
};

/**
 * Gives each top-level block the class its definition's `classNameAt` returns for its place among blocks of its type.
 *
 * A decoration rather than an attribute of the node, because the class follows from the position and is never
 * stored. It is rebuilt only when the document changes.
 */
export const blockClassNamePlugin = (registry: PluginRegistry): PmPlugin<DecorationSet> =>
    new PmPlugin<DecorationSet>({
        key: blockClassNameKey,
        state: {
            init: (_config, state) => classNameDecorations(state.doc, registry),
            apply: (tr, previous) => {
                if (!tr.docChanged) {
                    return previous;
                }

                return classNameDecorations(tr.doc, registry);
            },
        },
        props: {
            decorations: (state) => blockClassNameKey.getState(state),
        },
    });
