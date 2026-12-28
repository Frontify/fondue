/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';

import { type RteDocument } from '../../../index';

import { LinkInDialogFrame } from './LinkInDialogFrame';

// An Escape typed ahead on a busy page, before the link popover listens for it, still closes the link form.

const EDITABLE = '[contenteditable="true"]';
const ADD_LINK_LABEL = 'Add link';
const BUSY_MILLISECONDS = 500;
const PLAIN_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ text: 'plain text' }] }],
};
const MODAL_CASES = [
    { dialog: 'a modal dialog', modal: true },
    { dialog: 'a non-modal dialog', modal: false },
];

for (const { dialog, modal } of MODAL_CASES) {
    test(`Escape typed right after Enter closes the link form in ${dialog}`, async ({ mount, page }) => {
        await mount(<LinkInDialogFrame value={PLAIN_DOCUMENT} modal={modal} />);
        const addLink = page.getByRole('button', { name: ADD_LINK_LABEL, exact: true });
        await addLink.focus();
        await page.evaluate((milliseconds) => {
            setTimeout(() => {
                const end = performance.now() + milliseconds;
                while (performance.now() < end) {
                    // Holds the main thread so both key presses queue up behind it.
                }
            }, 0);
        }, BUSY_MILLISECONDS);

        await Promise.all([
            page.keyboard.down('Enter'),
            page.keyboard.up('Enter'),
            page.keyboard.down('Escape'),
            page.keyboard.up('Escape'),
        ]);

        await expect(page.locator(EDITABLE)).toBeFocused();
        await expect(page.getByRole('dialog', { name: ADD_LINK_LABEL, exact: true })).toBeHidden();
    });
}
