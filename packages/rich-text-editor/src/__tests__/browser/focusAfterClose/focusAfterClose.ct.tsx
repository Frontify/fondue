/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Page } from '@playwright/test';

import { FocusAfterCloseFrame } from './FocusAfterCloseFrame';
import { OUTSIDE_FIELD_LABEL } from './outsideFieldLabel';

// After a toolbar flyout is ended from inside, the text has the caret back at once, so what is typed next is not lost.
// A click outside leaves focus where the user put it.

const EDITABLE = '[contenteditable="true"]';
const LINK_BUTTON_NAME = 'Add link';
const LINK_TEXT_LABEL = 'Text';
const LINK_URL_LABEL = 'Link to';
const LINK_DIALOG_NAME = 'Add link';
const COLOR_BUTTON_NAME = 'Text color';
const COLOR_PRESETS_NAME = 'Suggested colors';
const EMOJI_NAME = 'Emoji';
const MENTION_COMBOBOX_NAME = 'Mention someone';
const LINK_TEXT = 'link';
const LINK_URL = 'https://example.com';
// The space keeps the trigger from sitting against the word, where it starts no mention.
const MENTION_TRIGGER_AND_QUERY = ' @ja';
const MENTION_QUERY = 'ja';
const TYPED_AFTER_LINK = 'X';
const WORD_THEN_TYPED_RUN = `{"text":"word${TYPED_AFTER_LINK}"}`;
const LINK_RUN_THEN_TYPED_RUN = `{"text":"${LINK_TEXT}","link":{"href":"${LINK_URL}"}},{"text":"${TYPED_AFTER_LINK}"}`;

/** Longer than Radix's close-focus delay. */
const RADIX_CLOSE_FOCUS_WINDOW_MS = 200;

/** Past the fake clock's start, so pausing at it holds every timer until `runFor`. */
const CLOCK_PAUSE_OFFSET_MS = 1000;

/** Holds every timer on the page until the test runs the clock. */
const holdTimers = async (page: Page): Promise<void> => {
    await page.clock.install();
    await page.clock.pauseAt(Date.now() + CLOCK_PAUSE_OFFSET_MS);
};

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
    await holdTimers(page);
    await saveLinkAtCaret(page);

    await page.keyboard.type(MENTION_TRIGGER_AND_QUERY);

    const combobox = page.getByRole('combobox', { name: MENTION_COMBOBOX_NAME });
    await expect(combobox).toBeVisible();
    await expect(combobox).toHaveValue(MENTION_QUERY);
    await expect(combobox).toBeFocused();

    // Radix's delayed close focus fires now.
    await page.clock.runFor(RADIX_CLOSE_FOCUS_WINDOW_MS);

    await expect(combobox).toHaveValue(MENTION_QUERY);
    await expect(combobox).toBeFocused();
});

test("returns focus to the text at the link's end after saving a link", async ({ mount, page }) => {
    await mount(<FocusAfterCloseFrame />);
    await holdTimers(page);
    await saveLinkAtCaret(page);

    // Radix's delayed close focus fires now.
    await page.clock.runFor(RADIX_CLOSE_FOCUS_WINDOW_MS);

    await expect(page.locator(EDITABLE)).toBeFocused();

    await page.keyboard.type(TYPED_AFTER_LINK);

    await expect(page.locator('output')).toContainText(LINK_RUN_THEN_TYPED_RUN);
});

test('leaves focus on a field clicked outside the open link popover', async ({ mount, page }) => {
    await mount(<FocusAfterCloseFrame />);
    await holdTimers(page);
    await page.locator(EDITABLE).click();
    await page.getByRole('button', { name: LINK_BUTTON_NAME, exact: true }).click();
    await expect(page.getByRole('dialog', { name: LINK_DIALOG_NAME })).toBeVisible();

    const elsewhere = page.getByRole('textbox', { name: OUTSIDE_FIELD_LABEL });
    await elsewhere.click();
    // Radix's delayed close focus fires now.
    await page.clock.runFor(RADIX_CLOSE_FOCUS_WINDOW_MS);

    await expect(elsewhere).toBeFocused();
    await expect(page.getByRole('dialog', { name: LINK_DIALOG_NAME })).toBeHidden();
});

test('returns focus to the text after choosing a font colour', async ({ mount, page }) => {
    await mount(<FocusAfterCloseFrame />);
    await holdTimers(page);
    await page.locator(EDITABLE).click();
    await page.getByRole('button', { name: COLOR_BUTTON_NAME }).click();
    await page.getByRole('group', { name: COLOR_PRESETS_NAME }).getByRole('button').first().click();

    // Radix's delayed close focus fires now.
    await page.clock.runFor(RADIX_CLOSE_FOCUS_WINDOW_MS);

    await expect(page.locator(EDITABLE)).toBeFocused();
});

test('returns focus to the text after choosing an emoji', async ({ mount, page }) => {
    await mount(<FocusAfterCloseFrame />);
    await holdTimers(page);
    await page.locator(EDITABLE).click();
    await page.getByRole('button', { name: EMOJI_NAME, exact: true }).click();
    await page.getByRole('dialog', { name: EMOJI_NAME }).getByRole('button').first().click();

    // Radix's delayed close focus fires now.
    await page.clock.runFor(RADIX_CLOSE_FOCUS_WINDOW_MS);

    await expect(page.locator(EDITABLE)).toBeFocused();
});

test('returns focus to the text when Escape closes the link popover', async ({ mount, page }) => {
    await mount(<FocusAfterCloseFrame />);
    await holdTimers(page);
    await page.locator(EDITABLE).click();
    await page.keyboard.press('End');
    await page.getByRole('button', { name: LINK_BUTTON_NAME, exact: true }).click();
    await expect(page.getByRole('dialog', { name: LINK_DIALOG_NAME })).toBeVisible();

    await page.keyboard.press('Escape');
    // Radix's delayed close focus fires now.
    await page.clock.runFor(RADIX_CLOSE_FOCUS_WINDOW_MS);

    await expect(page.locator(EDITABLE)).toBeFocused();
    await expect(page.getByRole('dialog', { name: LINK_DIALOG_NAME })).toBeHidden();

    await page.keyboard.type(TYPED_AFTER_LINK);

    await expect(page.locator('output')).toContainText(WORD_THEN_TYPED_RUN);
});
