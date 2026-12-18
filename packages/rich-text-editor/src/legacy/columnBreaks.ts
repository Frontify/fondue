/* (c) Copyright Frontify Ltd., all rights reserved. */

export const DEFAULT_COLUMNS = 1;

/** Whether the next column break is active: the first `columns - 1` are, and any later one has no column left to start. */
export const hasColumnLeft = (breaksTaken: number, columns: number): boolean => {
    return breaksTaken < columns - 1;
};
