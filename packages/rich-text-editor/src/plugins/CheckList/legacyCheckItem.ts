/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type CheckItemBlock } from './CheckList';

const IN_PROGRESS = 'inProgress';
const IN_PROGRESS_TEXT = '[~] ';
const CHECKED_ATTRIBUTE = 'data-checked';
const FIRST_PARAGRAPH = ':scope > p, :scope > div > p';

type LegacyCheckValue = Pick<CheckItemBlock, 'checked'>;

export const readLegacyCheckItem = (element: HTMLElement): LegacyCheckValue => {
    const checked = element.getAttribute(CHECKED_ATTRIBUTE);
    if (checked === IN_PROGRESS) {
        const paragraph = element.querySelector(FIRST_PARAGRAPH);
        let target: Element = element;
        if (paragraph !== null) {
            target = paragraph;
        }

        target.insertBefore(element.ownerDocument.createTextNode(IN_PROGRESS_TEXT), target.firstChild);
        element.setAttribute(CHECKED_ATTRIBUTE, 'false');
    }

    return { checked: checked === 'true' };
};
