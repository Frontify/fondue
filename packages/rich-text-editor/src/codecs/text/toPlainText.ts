/* (c) Copyright Frontify Ltd., all rights reserved. */

// The document's words without formatting, read off its JSON alone. No DOM, no
// engine, so it runs on a server beside the stored value.

import { type RteBlockNode, type RteInlineNode } from '#/core/model';
import { type RtePlugin } from '#/core/plugin';
import { buildContentRegistry, type ContentRegistry, inlineNodeText, type RteContent } from '#/core/schema';
import { type RteBlock, type RteDocument } from '#/documentFormat';

/** A text block's runs as one line; an inline no plugin defines gives its children's text. */
const inlineText = (inlines: readonly RteInlineNode[], registry: ContentRegistry): string =>
    inlines.map((inline) => inlineNodeText(inline, registry)).join('');

/**
 * Whether a block holds other blocks, by its declared `content`; for a block
 * no plugin defines, by whether any child has children of its own.
 */
const holdsBlocks = (block: RteBlockNode, registry: ContentRegistry): boolean => {
    const definition = registry.blocks.get(block.type);
    if (definition) {
        return typeof definition.content === 'object';
    }

    if (block.children === undefined) {
        return false;
    }

    return block.children.some((child) => Array.isArray(child.children));
};

/** One line per text block, lists flattened; a void block (a column break) adds none. */
const blockLines = (blocks: readonly RteBlockNode[], registry: ContentRegistry): string[] =>
    blocks.flatMap((block) => {
        if (block.children === undefined) {
            return [];
        }

        // `children` is inlines or blocks; the block's plugin definition decides which, not the type.
        if (holdsBlocks(block, registry)) {
            return blockLines(block.children as RteBlockNode[], registry);
        }

        return [inlineText(block.children as RteInlineNode[], registry)];
    });

export type ToPlainTextOptions = {
    /**
     * The plugins, or only their content, whose inlines to read. An inline
     * whose plugin is missing contributes its children's text, or its own `text`.
     */
    plugins: readonly (RtePlugin | RteContent)[];
};

/**
 * The document's text without formatting: each text block one line, list
 * items included, joined by `\n` — an empty paragraph stays an empty line.
 * Marks drop away. An inline element is the text of its plugin's `toHtml`
 * (a mention's `@jane`, a line break's `\n`), so no plugin declares a plain
 * form of its own; one no plugin defines gives its children's text. The host
 * passes the plugins whose content the document uses.
 */
export const toPlainText = <TBlock extends RteBlockNode = RteBlock>(
    doc: RteDocument<TBlock>,
    { plugins }: ToPlainTextOptions,
): string => blockLines(doc.blocks, buildContentRegistry(plugins)).join('\n');
