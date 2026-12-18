/* (c) Copyright Frontify Ltd., all rights reserved. */

/**
 * Whether one more column break would start a column: while the document holds fewer than one break per column after the first.
 * @param columns - How many columns the content is laid out in
 * @param columnBreakCount - How many column breaks the document holds
 */
export const canInsertColumnBreak = (columns: number, columnBreakCount: number): boolean =>
    columnBreakCount < Math.max(columns - 1, 0);
