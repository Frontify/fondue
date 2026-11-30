/* (c) Copyright Frontify Ltd., all rights reserved. */

const STRONG_CHARACTER = /[\p{L}\u200E\u200F]/u;

/** Whether the text holds a letter or a left-to-right or right-to-left mark, the characters that give `dir="auto"` a direction; digits and punctuation do not. */
export const hasStrongDirection = (text: string): boolean => STRONG_CHARACTER.test(text);
