/* (c) Copyright Frontify Ltd., all rights reserved. */

/** The custom property that holds how many columns the content is laid out in */
export const COLUMNS_PROPERTY = '--rte-columns';

/** The column count in the element's computed `--rte-columns`, or `undefined` without an element or a positive integer there. */
export const readColumns = (element: Element | null): number | undefined => {
    if (element === null) {
        return undefined;
    }

    const columns = Number(getComputedStyle(element).getPropertyValue(COLUMNS_PROPERTY));
    if (!Number.isInteger(columns) || columns < 1) {
        return undefined;
    }

    return columns;
};
