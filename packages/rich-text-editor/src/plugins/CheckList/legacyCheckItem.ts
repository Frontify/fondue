/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type CheckItemBlock } from './CheckList';

const IN_PROGRESS = 'inProgress';
const IN_PROGRESS_TEXT = '[~] ';
const CHECKED_ATTRIBUTE = 'data-checked';
const TEXT_BLOCK = ':is(p, h1, h2, h3, h4, h5, h6)';
const FIRST_TEXT_BLOCK = `:scope > ${TEXT_BLOCK}, :scope > div > ${TEXT_BLOCK}`;

type LegacyCheckValue = Pick<CheckItemBlock, 'checked'>;

export const readLegacyCheckItem = (element: HTMLElement): LegacyCheckValue => {
    const checked = element.getAttribute(CHECKED_ATTRIBUTE);
    if (checked === IN_PROGRESS) {
        const textBlock = element.querySelector(FIRST_TEXT_BLOCK);
        let target: Element = element;
        if (textBlock !== null) {
            target = textBlock;
        }

        target.insertBefore(element.ownerDocument.createTextNode(IN_PROGRESS_TEXT), target.firstChild);
        element.setAttribute(CHECKED_ATTRIBUTE, 'false');
    }

    return { checked: checked === 'true' };
};
