/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Page } from '@playwright/test';

import { FocusAfterCloseFrame } from './FocusAfterCloseFrame';

// After a link is saved from its toolbar flyout, the text has the caret back at once, so what is typed next is not lost.

const EDITABLE = '[contenteditable="true"]';
const LINK_BUTTON_NAME = 'Add link';
const LINK_TEXT_LABEL = 'Text';
const LINK_URL_LABEL = 'Link to';
const MENTION_COMBOBOX_NAME = 'Mention someone';
const LINK_TEXT = 'link';
const LINK_URL = 'https://example.com';
const MENTION_TRIGGER_AND_QUERY = '@ja';
const MENTION_QUERY = 'ja';
const TYPED_AFTER_LINK = 'X';
const LINK_RUN_THEN_TYPED_RUN = `{"text":"${LINK_TEXT}","link":{"href":"${LINK_URL}"}},{"text":"${TYPED_AFTER_LINK}"}`;

/** Longer than the 24 to 56 ms Radix takes to run `onCloseAutoFocus` after the flyout unmounts. */
const LATE_RESTORE_WINDOW_MS = 200;

/** Puts the caret at the end of the text, then saves a new link through the toolbar flyout. */
const saveLinkAtCaret = async (page: Page): Promise<void> => {
    await page.locator(EDITABLE).click();
    await page.keyboard.press('End');
    await page.getByRole('button', { name: LINK_BUTTON_NAME, exact: true }).click();
    await page.getByRole('textbox', { name: LINK_TEXT_LABEL, exact: true }).fill(LINK_TEXT);
    await page.getByRole('textbox', { name: LINK_URL_LABEL, exact: true }).fill(LINK_URL);
    await page.keyboard.press('Enter');
};

test('keeps a mention typed right after saving a link', async ({ mount, page }) => {
    await mount(<FocusAfterCloseFrame />);
    await saveLinkAtCaret(page);

    await page.keyboard.type(MENTION_TRIGGER_AND_QUERY);

    const combobox = page.getByRole('combobox', { name: MENTION_COMBOBOX_NAME });
    await expect(combobox).toBeVisible();
    await expect(combobox).toHaveValue(MENTION_QUERY);
    await expect(combobox).toBeFocused();

    await page.waitForTimeout(LATE_RESTORE_WINDOW_MS);

    await expect(combobox).toHaveValue(MENTION_QUERY);
    await expect(combobox).toBeFocused();
});

test("returns focus to the text at the link's end after saving a link", async ({ mount, page }) => {
    await mount(<FocusAfterCloseFrame />);
    await saveLinkAtCaret(page);

    await page.waitForTimeout(LATE_RESTORE_WINDOW_MS);

    await expect(page.getByRole('textbox')).toBeFocused();

    await page.keyboard.type(TYPED_AFTER_LINK);

    await expect(page.locator('output')).toContainText(LINK_RUN_THEN_TYPED_RUN);
});
