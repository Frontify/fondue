/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Page } from '@playwright/test';

import { LivePluginsFrame } from './LivePluginsFrame';

// A host that fills a plugin's option after the editor has mounted: the editor keeps working with what it was given.

const LOAD_PEOPLE_NAME = 'Load people';
const MENTION_COMBOBOX_NAME = 'Mention someone';
const ADA_OPTION_NAME = 'Ada Lovelace';
const SELECTED_WORD = 'world';
// Edits closer together than this share one undo step in the history.
const HISTORY_GROUPING_PAUSE_MS = 600;

const loadPeople = async (page: Page): Promise<void> => {
    await page.getByRole('button', { name: LOAD_PEOPLE_NAME }).click();
};

test.describe('a host that fills the mention list after mount', () => {
    test('the mention picker offers people loaded before the trigger is typed', async ({ mount, page }) => {
        await mount(<LivePluginsFrame />);
        await loadPeople(page);
        await page.getByRole('textbox').click();
        await page.keyboard.type('@');

        await expect(page.getByRole('option', { name: ADA_OPTION_NAME })).toBeVisible();
    });

    test('the open mention picker offers people loaded while it is open, and inserts one', async ({ mount, page }) => {
        await mount(<LivePluginsFrame />);
        await page.getByRole('textbox').click();
        await page.keyboard.type('@ad');
        const combobox = page.getByRole('combobox', { name: MENTION_COMBOBOX_NAME });
        await expect(combobox).toHaveValue('ad');

        await loadPeople(page);

        await expect(page.getByRole('option', { name: ADA_OPTION_NAME })).toBeVisible();
        await expect(combobox).toHaveValue('ad');
        await expect(combobox).toBeFocused();

        await page.keyboard.press('Enter');

        await expect(page.locator('output')).toContainText('ada');
    });

    test('typing over a selection still replaces it after people load', async ({ mount, page }) => {
        await mount(<LivePluginsFrame />);
        const textbox = page.getByRole('textbox');
        await textbox.click();
        await page.keyboard.type(`Hello ${SELECTED_WORD}`);
        for (let index = 0; index < SELECTED_WORD.length; index++) {
            await page.keyboard.press('Shift+ArrowLeft');
        }

        await loadPeople(page);
        await page.keyboard.type('X');

        await expect(textbox).toHaveText('Hello X');
    });

    test('undo steps back through edits made before and after people load', async ({ mount, page }) => {
        await mount(<LivePluginsFrame />);
        await page.clock.install();
        const textbox = page.getByRole('textbox');
        await textbox.click();
        await page.keyboard.type('abc');

        await loadPeople(page);
        await page.clock.fastForward(HISTORY_GROUPING_PAUSE_MS);
        await page.keyboard.type('d');
        await page.keyboard.press('ControlOrMeta+z');

        await expect(textbox).toHaveText('abc');

        await page.keyboard.press('ControlOrMeta+z');

        await expect(textbox).toHaveText('');
    });
});
