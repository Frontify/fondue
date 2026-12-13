/* (c) Copyright Frontify Ltd., all rights reserved. */

/**
 * How many column breaks, counted from the start of the document, begin a column: one fewer than the columns.
 * @param columns - How many columns the content is laid out in
 */
export const activeColumnBreakCount = (columns: number): number => Math.max(columns - 1, 0);
