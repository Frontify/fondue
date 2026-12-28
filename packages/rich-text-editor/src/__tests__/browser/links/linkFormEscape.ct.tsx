/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Locator, type Page } from '@playwright/test';

import { type RteDocument } from '../../../index';

import { LinkInDialogFrame } from './LinkInDialogFrame';

// Escape closes the link form, not the dialog around the editor, even when typed ahead on a busy page.

const EDITABLE = '[contenteditable="true"]';
const ADD_LINK_LABEL = 'Add link';
const TEXT_LABEL = 'Text';
const KEYBOARD_FOCUS = 'data-keyboard-focus';
const BUSY_MILLISECONDS = 500;
const PLAIN_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ text: 'plain text' }] }],
};

type Opening = {
    way: string;
    startOn: (page: Page) => Locator;
    /** Held down in this order and released in reverse. */
    keys: readonly string[];
};

const OPENINGS: readonly Opening[] = [
    {
        way: 'Enter on the toolbar button',
        startOn: (page) => page.getByRole('button', { name: ADD_LINK_LABEL, exact: true }),
        keys: ['Enter'],
    },
    {
        way: 'the shortcut in the text',
        startOn: (page) => page.locator(EDITABLE),
        keys: ['ControlOrMeta', 'k'],
    },
];
const MODAL_CASES = [
    { dialog: 'a modal dialog', modal: true },
    { dialog: 'a non-modal dialog', modal: false },
];

/** Keeps the main thread busy from the next task on, and marks the body once it is free again. */
const startBusyLoop = async (page: Page): Promise<void> => {
    await page.evaluate((milliseconds) => {
        setTimeout(() => {
            const end = performance.now() + milliseconds;
            while (performance.now() < end) {
                // Holds the main thread so the key presses queue up behind it.
            }
            document.body.dataset.busyLoop = 'over';
        }, 0);
    }, BUSY_MILLISECONDS);
};

/** Sends every key event without waiting for the page to handle the one before. */
const typeAhead = async (page: Page, keys: readonly string[]): Promise<void> => {
    const opening = [
        ...keys.map((key) => page.keyboard.down(key)),
        ...[...keys].reverse().map((key) => page.keyboard.up(key)),
    ];
    const escaping = [page.keyboard.down('Escape'), page.keyboard.up('Escape')];

    await Promise.all([...opening, ...escaping]);
};

for (const { way, startOn, keys } of OPENINGS) {
    for (const { dialog, modal } of MODAL_CASES) {
        test(`Escape typed right after ${way} closes the link form in ${dialog}`, async ({ mount, page }) => {
            const openChanges: boolean[] = [];
            await mount(
                <LinkInDialogFrame
                    value={PLAIN_DOCUMENT}
                    onOpenChange={(open) => openChanges.push(open)}
                    modal={modal}
                />,
            );
            await startOn(page).focus();
            await startBusyLoop(page);

            await typeAhead(page, keys);
            // The text can hold focus before any key is handled, so wait for the busy page to catch up first.
            await page.waitForFunction(() => document.body.dataset.busyLoop === 'over');

            await expect(page.getByRole('dialog', { name: ADD_LINK_LABEL, exact: true })).toBeHidden();
            await expect(page.locator(EDITABLE)).toBeFocused();
            expect(openChanges).toEqual([]);
        });
    }
}

test('Escape after a click on the toolbar button gives the text its keyboard focus mark', async ({ mount, page }) => {
    await mount(<LinkInDialogFrame value={PLAIN_DOCUMENT} />);
    await page.getByRole('button', { name: ADD_LINK_LABEL, exact: true }).click();
    const form = page.getByRole('dialog', { name: ADD_LINK_LABEL, exact: true });
    await expect(form.getByRole('textbox', { name: TEXT_LABEL, exact: true })).toBeFocused();

    await page.keyboard.press('Escape');

    await expect(form).toBeHidden();
    await expect(page.locator(EDITABLE)).toBeFocused();
    await expect(page.locator(`[${KEYBOARD_FOCUS}]`)).toHaveAttribute(KEYBOARD_FOCUS, 'true');
});
