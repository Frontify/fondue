/* (c) Copyright Frontify Ltd., all rights reserved. */

type TextBlockDirection = 'auto';

/** Presentation, never stored: the browser reads the direction off the block's own text. */
const TEXT_BLOCK_DIRECTION: TextBlockDirection = 'auto';

export type ReadingDirection = 'ltr' | 'rtl';

const STRONG_CHARACTER = /[\p{L}\u200E\u200F]/u;

/** The `dir` a text block takes: `auto` when its text holds a letter or a direction mark, none otherwise, so a block without one follows its surroundings in every browser. */
export const directionOf = (text: string): TextBlockDirection | undefined => {
    if (STRONG_CHARACTER.test(text)) {
        return TEXT_BLOCK_DIRECTION;
    }

    return undefined;
};
