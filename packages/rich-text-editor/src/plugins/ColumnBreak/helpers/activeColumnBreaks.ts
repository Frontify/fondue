/* (c) Copyright Frontify Ltd., all rights reserved. */

/**
 * How many column breaks, counted from the start of the document, begin a column: one fewer than the columns.
 * @param columns - How many columns the content is laid out in
 */
export const activeColumnBreakCount = (columns: number): number => Math.max(columns - 1, 0);

/**
 * Whether one more column break would start a column: while the document holds fewer than `activeColumnBreakCount(columns)`.
 * @param columns - How many columns the content is laid out in
 * @param columnBreakCount - How many column breaks the document holds
 */
export const canInsertColumnBreak = (columns: number, columnBreakCount: number): boolean =>
    columnBreakCount < activeColumnBreakCount(columns);
