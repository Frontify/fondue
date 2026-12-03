/* (c) Copyright Frontify Ltd., all rights reserved. */

import { autoUpdate, flip, offset, shift, size, type SizeOptions, useFloating } from '@floating-ui/react-dom';
import { type ComponentProps, type CSSProperties, type ReactNode, type RefObject, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';

/** The gap between the anchor and the popup. */
const POPUP_OFFSET = 4;

/** The room kept between the popup and the viewport's edge. */
const VIEWPORT_MARGIN = 8;

type CapToAvailableHeightArgs = Pick<Parameters<NonNullable<SizeOptions['apply']>>[0], 'availableHeight' | 'elements'>;

const capToAvailableHeight = ({ availableHeight, elements }: CapToAvailableHeightArgs): void => {
    elements.floating.style.maxHeight = `${Math.max(0, availableHeight)}px`;
};

type AnchoredPopupProps = {
    anchorRef: RefObject<HTMLElement | null>;
    className: ComponentProps<'div'>['className'];
    children: ReactNode;
};

/**
 * A popup under the text it belongs to, flipped above when there is no room
 * below, slid inside the viewport sideways, and no taller than the room on the
 * side it took. Focus never moves into it, and it has no focus or dismiss
 * handling of its own.
 */
export const AnchoredPopup = ({ anchorRef, className, children }: AnchoredPopupProps): ReactNode => {
    const { refs, floatingStyles, isPositioned } = useFloating({
        strategy: 'fixed',
        placement: 'bottom-start',
        middleware: [
            offset(POPUP_OFFSET),
            flip({ padding: VIEWPORT_MARGIN }),
            shift({ padding: VIEWPORT_MARGIN }),
            size({ padding: VIEWPORT_MARGIN, apply: capToAvailableHeight }),
        ],
        whileElementsMounted: autoUpdate,
    });

    useLayoutEffect(() => {
        refs.setReference(anchorRef.current);
    }, [anchorRef, refs]);

    const style: CSSProperties = { ...floatingStyles };
    if (!isPositioned) {
        style.visibility = 'hidden';
    }

    return createPortal(
        <div ref={refs.setFloating} className={className} style={style}>
            {children}
        </div>,
        anchorRef.current?.ownerDocument.body ?? document.body,
    );
};
