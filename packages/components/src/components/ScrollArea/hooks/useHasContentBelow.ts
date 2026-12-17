/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type RefObject, useEffect, useState } from 'react';

// Scroll positions can be fractional while the scroll and client heights are rounded.
const SCROLL_END_TOLERANCE = 1;

/**
 * Tells if a scroll container has more content below its visible part.
 * It updates when the container scrolls and when the container or its content changes size.
 */
export const useHasContentBelow = (viewportRef: RefObject<HTMLElement | null>): boolean => {
    const [hasContentBelow, setHasContentBelow] = useState(false);

    useEffect(() => {
        const viewport = viewportRef.current;
        if (!viewport) {
            return;
        }

        const update = () => {
            const remainingHeight = viewport.scrollHeight - viewport.clientHeight - viewport.scrollTop;
            setHasContentBelow(remainingHeight > SCROLL_END_TOLERANCE);
        };

        // The observer also reports the initial size, so there is no need for a first manual update.
        const resizeObserver = new ResizeObserver(update);
        resizeObserver.observe(viewport);
        for (const content of viewport.children) {
            resizeObserver.observe(content);
        }
        viewport.addEventListener('scroll', update, { passive: true });

        return () => {
            resizeObserver.disconnect();
            viewport.removeEventListener('scroll', update);
        };
    }, [viewportRef]);

    return hasContentBelow;
};
