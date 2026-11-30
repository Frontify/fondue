/* (c) Copyright Frontify Ltd., all rights reserved. */

/** Presentation, never stored: the browser reads the direction off the block's own text. */
export const TEXT_BLOCK_DIRECTION = 'auto' as const;

const STRONG_CHARACTER = /[\p{L}\u200E\u200F]/u;

/** The `dir` a text block takes: `auto` when its text holds a letter or a direction mark, none otherwise, so a block without one follows the page in every browser. */
export const directionOf = (text: string): typeof TEXT_BLOCK_DIRECTION | undefined => {
    if (STRONG_CHARACTER.test(text)) {
        return TEXT_BLOCK_DIRECTION;
    }

    return undefined;
};
