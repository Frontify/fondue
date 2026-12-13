/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';

import { ColumnBreakMaximumFrame } from './ColumnBreakMaximumFrame';

// A column break past `columns - 1` starts no column, so the button, the `/` entry and the shortcut leave it out, as in the legacy editor.

const BUTTON_NAME = 'Column break';
const MAXIMUM_REACHED = 'Already at the maximum number of columns';
const INSERT_HOTKEY = 'Control+Shift+Enter';
const COLUMN_BREAK = '[data-column-break]';
const UNDO_HOTKEY = 'ControlOrMeta+z';
const COMMAND_QUERY = '/column';
const SELECT_LINE_HOTKEY = 'Shift+Home';
const TYPED_WORD = 'word';

// The first paragraph, not the editable's centre: in WebKit a click there on an empty multi-column editable lands on the page.
const FIRST_PARAGRAPH = 'p';

test.describe('with one column', () => {
    test('the button is disabled and says why', async ({ mount }) => {
        const component = await mount(<ColumnBreakMaximumFrame columns={1} />);
        const button = component.getByRole('button', { name: BUTTON_NAME });

        await expect(button).toBeDisabled();
        await expect(button).toHaveAccessibleDescription(MAXIMUM_REACHED);
    });

    test('the slash menu has no column break entry', async ({ mount, page }) => {
        await mount(<ColumnBreakMaximumFrame columns={1} />);
        await page.getByRole('textbox').locator(FIRST_PARAGRAPH).first().click();
        await page.keyboard.type(COMMAND_QUERY);

        await expect(page.getByRole('option', { name: BUTTON_NAME })).toHaveCount(0);
    });

    test('the shortcut inserts nothing', async ({ mount, page }) => {
        await mount(<ColumnBreakMaximumFrame columns={1} />);
        await page.getByRole('textbox').locator(FIRST_PARAGRAPH).first().click();
        await page.keyboard.press(INSERT_HOTKEY);

        await expect(page.locator(COLUMN_BREAK)).toHaveCount(0);
    });
});

test.describe('with two columns', () => {
    test('the button inserts one break, then is disabled', async ({ mount, page }) => {
        const component = await mount(<ColumnBreakMaximumFrame columns={2} />);
        const button = component.getByRole('button', { name: BUTTON_NAME });
        await page.getByRole('textbox').locator(FIRST_PARAGRAPH).first().click();

        await expect(button).toBeEnabled();
        await button.click();

        await expect(page.locator(COLUMN_BREAK)).toHaveCount(1);
        await expect(button).toBeDisabled();
        await expect(button).toHaveAccessibleDescription(MAXIMUM_REACHED);
    });

    test('the button is enabled again once the break is undone', async ({ mount, page }) => {
        const component = await mount(<ColumnBreakMaximumFrame columns={2} />);
        const button = component.getByRole('button', { name: BUTTON_NAME });
        await page.getByRole('textbox').locator(FIRST_PARAGRAPH).first().click();
        await button.click();

        await expect(page.locator(COLUMN_BREAK)).toHaveCount(1);
        await expect(button).toBeDisabled();

        await page.keyboard.press(UNDO_HOTKEY);

        await expect(page.locator(COLUMN_BREAK)).toHaveCount(0);
        await expect(button).toBeEnabled();
    });

    test('the slash menu has a column break entry while one more fits',async ({ mount, page }) => {
        await mount(<ColumnBreakMaximumFrame columns={2} />);
        await page.getByRole('textbox').locator(FIRST_PARAGRAPH).first().click();
        await page.keyboard.type(COMMAND_QUERY);

        await expect(page.getByRole('option', { name: BUTTON_NAME })).toHaveCount(1);
    });

    test('the slash menu has no column break entry once the break is in', async ({ mount, page }) => {
        const component = await mount(<ColumnBreakMaximumFrame columns={2} />);
        await page.getByRole('textbox').locator(FIRST_PARAGRAPH).first().click();
        await page.keyboard.type('a');
        await page.keyboard.press('Enter');
        await page.keyboard.press('ArrowUp');
        await component.getByRole('button', { name: BUTTON_NAME }).click();

        await expect(page.locator(COLUMN_BREAK)).toHaveCount(1);

        // The inserted break is selected; the next key goes to the empty paragraph after it.
        await page.keyboard.press('ArrowDown');
        await page.keyboard.type(COMMAND_QUERY);

        await expect(page.getByRole('option', { name: BUTTON_NAME })).toHaveCount(0);
    });

    test('the shortcut inserts a break, then nothing more', async ({ mount, page }) => {
        await mount(<ColumnBreakMaximumFrame columns={2} />);
        await page.getByRole('textbox').locator(FIRST_PARAGRAPH).first().click();
        await page.keyboard.press(INSERT_HOTKEY);

        await expect(page.locator(COLUMN_BREAK)).toHaveCount(1);

        await page.keyboard.press(INSERT_HOTKEY);

        await expect(page.locator(COLUMN_BREAK)).toHaveCount(1);
    });
});

test.describe('in the floating toolbar', () => {
    test('with two columns the button is enabled', async ({ mount, page }) => {
        await mount(<ColumnBreakMaximumFrame columns={2} toolbarPlacement="floating" />);
        await page.getByRole('textbox').locator(FIRST_PARAGRAPH).first().click();
        await page.keyboard.type(TYPED_WORD);
        await page.keyboard.press(SELECT_LINE_HOTKEY);
        const button = page.getByRole('toolbar').getByRole('button', { name: BUTTON_NAME });

        await expect(button).toBeVisible();
        await expect(button).toBeEnabled();
    });

    test('with one column the button is disabled and says why', async ({ mount, page }) => {
        await mount(<ColumnBreakMaximumFrame columns={1} toolbarPlacement="floating" />);
        await page.getByRole('textbox').locator(FIRST_PARAGRAPH).first().click();
        await page.keyboard.type(TYPED_WORD);
        await page.keyboard.press(SELECT_LINE_HOTKEY);
        const button = page.getByRole('toolbar').getByRole('button', { name: BUTTON_NAME });

        await expect(button).toBeVisible();
        await expect(button).toBeDisabled();
        await expect(button).toHaveAccessibleDescription(MAXIMUM_REACHED);
    });

    test('a click inserts one column break and undo takes it back', async ({ mount, page }) => {
        await mount(<ColumnBreakMaximumFrame columns={2} toolbarPlacement="floating" />);
        await page.getByRole('textbox').locator(FIRST_PARAGRAPH).first().click();
        await page.keyboard.type(TYPED_WORD);
        await page.keyboard.press(SELECT_LINE_HOTKEY);
        await page.getByRole('toolbar').getByRole('button', { name: BUTTON_NAME }).click();

        await expect(page.locator(COLUMN_BREAK)).toHaveCount(1);
        await expect(page.getByRole('textbox')).toContainText(TYPED_WORD);

        await page.keyboard.press(UNDO_HOTKEY);

        await expect(page.locator(COLUMN_BREAK)).toHaveCount(0);
        await expect(page.getByRole('textbox')).toContainText(TYPED_WORD);
    });
});
