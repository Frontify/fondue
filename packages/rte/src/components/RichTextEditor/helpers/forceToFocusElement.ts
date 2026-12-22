/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type KeyboardEvent } from 'react';

const TABBABLE_ELEMENTS = [
    'input',
    'select',
    'textarea',
    'button',
    'a[href]',
    'area[href]',
    'summary',
    'iframe',
    'object',
    'embed',
    'audio[controls]',
    'video[controls]',
    '[contenteditable="true"]',
    '[tabindex]',
]
    .map((selector) => `${selector}:not([hidden]):not([tabindex="-1"]):not([disabled])`)
    .join(',');

export const forceToFocusNextElement = (event: KeyboardEvent, forwards: boolean) => {
    if (!document.activeElement) {
        return;
    }
    event.preventDefault();
    const focusableElements = Array.from(document.querySelectorAll<HTMLElement>(TABBABLE_ELEMENTS)).filter(
        (element) => isElementVisible(element) && !isEditableContent(element),
    );
    const currentElement = document.activeElement;
    const currentIndex = focusableElements.findIndex((element) => element === currentElement);
    const indexOfNextFocus =
        (forwards ? currentIndex + 1 : currentIndex - 1 + focusableElements.length) % focusableElements.length;
    focusableElements[indexOfNextFocus]?.focus();
};

const isElementVisible = (element: HTMLElement) => {
    let currentElement: HTMLElement | null = element;
    while (currentElement) {
        const style = window.getComputedStyle(currentElement);
        if (style.display === 'none' || style.visibility === 'hidden') {
            return false;
        }
        currentElement = currentElement.parentElement;
    }
    return true;
};

const isEditableContent = (element: HTMLElement) =>
    element.parentElement?.closest('[contenteditable]')?.getAttribute('contenteditable') === 'true';
