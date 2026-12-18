/* (c) Copyright Frontify Ltd., all rights reserved. */

import { BASE_CHECK_INDENT } from './vocabulary';

/** Returns the indent a stored value gives a check item, or undefined when it is not an integer from the base level on. */
export const readCheckIndent = (stored: unknown): number | undefined => {
    if (typeof stored === 'number' && Number.isInteger(stored) && stored >= BASE_CHECK_INDENT) {
        return stored;
    }

    return undefined;
};
