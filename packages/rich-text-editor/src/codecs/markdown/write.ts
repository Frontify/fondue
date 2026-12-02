/* (c) Copyright Frontify Ltd., all rights reserved. */

// A document as Markdown. Each block writes its lines, and the block holding it adds its prefix to them,
// so a quote inside a list item reads `  > text` without either knowing the other.

import { type RteBlockNode, type RteDocumentOf } from '#/core/model';

import { EMPTY_BLOCK_ENTITY } from './emptyBlock';
import { writeBlocks } from './write/blocks';
import { LINE_SEPARATOR, type MarkdownLoss, type WriteContext, type WriteState } from './write/state';

export type { MarkdownLoss, WriteContext } from './write/state';

export type WriteResult = {
    markdown: string;
    losses: MarkdownLoss[];
};

export const writeDocument = <TBlock extends RteBlockNode>(
    document: RteDocumentOf<TBlock>,
    context: WriteContext,
): WriteResult => {
    const state: WriteState = { ...context, losses: [] };
    const markdown = writeBlocks(document.blocks, [], 'blankLine', state).join(LINE_SEPARATOR);

    // The empty document is one empty paragraph, which is the empty string, not an empty-paragraph entity.
    if (document.blocks.length === 1 && markdown === EMPTY_BLOCK_ENTITY) {
        return { markdown: '', losses: state.losses };
    }

    return { markdown, losses: state.losses };
};
