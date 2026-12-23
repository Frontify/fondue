/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type HTMLAttributes, useRef } from 'react';

export type DropdownFocusRingProps = Pick<HTMLAttributes<HTMLDivElement>, 'onMouseEnter' | 'onFocus' | 'onBlur'> & {
    'data-show-focus-ring': boolean;
};

export const useFocusRing = (): DropdownFocusRingProps => {
    const wasMouseInteractedRef = useRef(false);

    return {
        'data-show-focus-ring': wasMouseInteractedRef.current,
        onMouseEnter: () => {
            wasMouseInteractedRef.current = true;
        },
        onFocus: (focusEvent) => {
            if (!wasMouseInteractedRef.current) {
                focusEvent.target.dataset.showFocusRing = 'true';
            }
        },
        onBlur: (blurEvent) => {
            blurEvent.target.dataset.showFocusRing = 'false';
            wasMouseInteractedRef.current = false;
        },
    };
};
