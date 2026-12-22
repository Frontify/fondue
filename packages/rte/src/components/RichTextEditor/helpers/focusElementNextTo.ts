/* (c) Copyright Frontify Ltd., all rights reserved. */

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

/**
 * Moves focus to the Tab stop before or after `origin`.
 * Content inside an editor and anything inside `skip` are not Tab stops.
 */
export const focusElementNextTo = (origin: Element, forwards: boolean, skip?: Element | null) => {
    const focusableElements = Array.from(document.querySelectorAll<HTMLElement>(TABBABLE_ELEMENTS)).filter(
        (element) => isElementVisible(element) && !isEditableContent(element) && !skip?.contains(element),
    );
    const currentIndex = focusableElements.findIndex((element) => element === origin);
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

// Covers controls in a `contenteditable="false"` island of the content too, such as the checkbox of a checkbox item.
const isEditableContent = (element: HTMLElement) => !!element.parentElement?.closest('[contenteditable="true"]');
