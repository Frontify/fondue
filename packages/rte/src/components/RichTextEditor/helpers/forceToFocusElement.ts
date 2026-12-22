/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type KeyboardEvent } from 'react';

import { focusElementNextTo } from './focusElementNextTo';

export const forceToFocusNextElement = (event: KeyboardEvent, forwards: boolean) => {
    if (!document.activeElement) {
        return;
    }
    event.preventDefault();
    focusElementNextTo(document.activeElement, forwards);
};
