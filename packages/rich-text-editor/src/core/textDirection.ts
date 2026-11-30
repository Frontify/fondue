/* (c) Copyright Frontify Ltd., all rights reserved. */

const STRONG_CHARACTER = /\p{L}/u;

/** Whether the text holds a letter, the characters that give `dir="auto"` a direction; digits, punctuation and marks do not. */
export const hasStrongDirection = (text: string): boolean => STRONG_CHARACTER.test(text);
