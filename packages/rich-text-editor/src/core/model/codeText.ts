/* (c) Copyright Frontify Ltd., all rights reserved. */

/** The text of a block of code's children, as written: no marks, no inline elements, and nothing for a non-array. */
export const codeTextOf = (children: unknown): string => {
    if (!Array.isArray(children)) {
        return '';
    }

    // `Array.isArray` narrows to `any[]`; named as unknown so each child is guarded.
    const items: unknown[] = children;
    let text = '';
    for (const child of items) {
        if (typeof child === 'object' && child !== null && 'text' in child && typeof child.text === 'string') {
            text += child.text;
        }
    }

    return text;
};
