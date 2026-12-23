/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type FocusEvent, type ForwardedRef, type RefObject } from 'react';

import { type InputModality } from './inputModality';

export const MAX_HEIGHT_MARGIN = 8;

/**
 * Sets the maximum height for a dialog element based on its position on the viewport.
 * The function calculates the space below the dialog up to the bottom of the viewport window,
 * subtracting a default margin, and sets this value as the max-height style of the dialog.
 *
 * @param dialog - The dialog element whose maximum height is to be set.
 *
 * @example
 * // Suppose you have a dialog element with id 'my-dialog'.
 * const dialogElement = myDialogRef.current || document.getElementById('my-dialog');
 * // Setting its max height relative to its current position and the viewport's dimensions.
 * setMaxHeightToAvailableSpace(dialogElement);
 */
export function setMaxHeightToAvailableSpace(dialog: HTMLElement) {
    if (!window) {
        throw new Error('Window object not found, this method should be used in a browser environment');
    }

    dialog.style.maxHeight = '';

    const { top, bottom } = dialog.getBoundingClientRect();
    if (top - MAX_HEIGHT_MARGIN < 0) {
        // if the dialog is overflowing to the top
        dialog.style.maxHeight = `${bottom - MAX_HEIGHT_MARGIN}px`;
    } else if (bottom + MAX_HEIGHT_MARGIN > window.innerHeight) {
        // if the dialog is overflowing to the bottom
        dialog.style.maxHeight = `${window.innerHeight - top - MAX_HEIGHT_MARGIN}px`;
    }
}

/**
 * Checks if a specified HTML element is visible within the viewport.
 * Visibility is determined by several factors:
 * - The element must have non-zero dimensions.
 * - The element's computed style must not be `display: none`, `visibility: hidden`, or `opacity: 0`.
 * - The element must be within the bounds of the current viewport.
 *
 * @param element - The HTML element to check for visibility.
 * @returns Returns true if the element is visible according to the criteria specified, otherwise returns false.
 */
export function isElementVisible(element: HTMLElement) {
    const rect = element.getBoundingClientRect();
    const hasSize = rect.width > 0 && rect.height > 0;

    const style = window.getComputedStyle(element);
    const isVisibleStyle =
        style.display !== 'none' && style.visibility !== 'hidden' && Number.parseFloat(style.opacity) !== 0;

    // Check if the element is within the viewport
    const isInViewport =
        rect.top < window.innerHeight && rect.left < window.innerWidth && rect.bottom > 0 && rect.right > 0;

    return hasSize && isVisibleStyle && isInViewport;
}

/**
 * Assigns a local DOM ref to a forwarded ref.
 *
 * @param localRef - The local React reference to an HTMLDivElement.
 * @param forwardedRef - The ref forwarded from a parent component.
 */
export function syncRefs<TElement = HTMLElement>(
    localRef: RefObject<TElement | null>,
    forwardedRef: ForwardedRef<TElement>,
) {
    if (!forwardedRef) {
        return;
    }

    if (typeof forwardedRef === 'function') {
        forwardedRef(localRef.current);
    } else if (forwardedRef && 'current' in forwardedRef) {
        forwardedRef.current = localRef.current;
    }
}

/**
 * Hides the focus ring of a field that receives focus when a pointer interaction brings focus into a container.
 *
 * @param event - The focus event handled by the container.
 * @param inputModality - The input modality of the latest interaction.
 */
export function hideFocusRingOnPointerEntry(event: FocusEvent<HTMLElement>, inputModality: InputModality) {
    if (inputModality === 'keyboard') {
        return;
    }

    // React bubbles focus events out of portals nested in the container
    if (!event.currentTarget.contains(event.target)) {
        return;
    }

    if (event.currentTarget.contains(event.relatedTarget)) {
        return;
    }

    event.target.dataset.showFocusRing = 'false';
}
