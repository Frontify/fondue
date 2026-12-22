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
        isElementVisible,
    );
    const currentElement = document.activeElement;
    const currentIndex = focusableElements.findIndex((element) => element === currentElement);
    const step = forwards ? 1 : -1;
    const count = focusableElements.length;

    for (let offset = 1; offset <= count; offset++) {
        const index = (((currentIndex + step * offset) % count) + count) % count;
        const candidate = focusableElements[index];
        candidate.focus();
        if (candidate !== currentElement && candidate.contains(document.activeElement)) {
            return;
        }
    }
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
