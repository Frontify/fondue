/* (c) Copyright Frontify Ltd., all rights reserved. */

type TextBlockDirection = 'auto';

/** Presentation, never stored: the browser reads the direction off the block's own text. */
const TEXT_BLOCK_DIRECTION: TextBlockDirection = 'auto';

export type ReadingDirection = 'ltr' | 'rtl';

const STRONG_CHARACTER = /[\p{L}\u200E\u200F]/u;

// Bidi classes R and AL as Closure Library's bidi `rtlChars` lists them, plus the right-to-left mark.
const RIGHT_TO_LEFT_CHARACTER = /[\u0591-\u06EF\u06FA-\u08FF\u200F\uFB1D-\uFDFF\uFE70-\uFEFC\u{10800}-\u{10FFF}\u{1E800}-\u{1EFFF}]/u;

/** The direction the bidi algorithm gives a block from its first strong character, `null` when it has none and follows its parent. */
export const readingDirectionOf = (text: string): ReadingDirection | null => {
    const strong = STRONG_CHARACTER.exec(text);
    if (strong === null) {
        return null;
    }

    if (RIGHT_TO_LEFT_CHARACTER.test(strong[0])) {
        return 'rtl';
    }

    return 'ltr';
};

/** The `dir` a text block takes: `auto` when its text holds a letter or a direction mark, none otherwise, so a block without one follows the page in every browser. */
export const directionOf = (text: string): TextBlockDirection | undefined => {
    if (readingDirectionOf(text) === null) {
        return undefined;
    }

    return TEXT_BLOCK_DIRECTION;
};
