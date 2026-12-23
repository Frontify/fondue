/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Page } from '@playwright/test';

import { FloatingToolbarFrame } from './FloatingToolbarFrame';
import { SELECTED_TEXT } from './floatingToolbarValues';

type ListCase = { buttonName: string; blockType: string };

const LIST_CASES: readonly ListCase[] = [
    { buttonName: 'Bulleted list', blockType: 'bulletList' },
    { buttonName: 'Numbered list', blockType: 'numberedList' },
    { buttonName: 'To-do list', blockType: 'checkList' },
];

const MORE_BUTTON_NAME = 'More';
const TURN_INTO_BUTTON_NAME = 'Turn into: Text';
const HEADING_ITEM_NAME = 'Heading 1';
const FOCUS_TOOLBAR = 'Alt+F10';
const ACTIVATE_KEY = 'Enter';
const NEXT_ITEM_KEY = 'ArrowDown';
const CLOSE_KEY = 'Escape';
const MENU_OPENING_KEYS = [ACTIVATE_KEY, 'Space', NEXT_ITEM_KEY];
const HEADING_BLOCK = '"type":"textStyle","style":"heading1"';

/** The buttons and radios in the bar: Turn into, five marks, reset formatting, link, the three lists, and the four alignment radios. */
const CONTROL_COUNT = 15;

const VIEWPORT_HEIGHT = 500;
const WIDE_VIEWPORT_WIDTH = 1400;
const NARROW_VIEWPORT_WIDTH = 600;

const selectText = async (page: Page): Promise<void> => {
    await page.getByRole('textbox').getByText(SELECTED_TEXT).selectText();
    await expect(page.getByRole('toolbar')).toBeVisible();
};

const openTurnIntoFromKeyboard = async (page: Page, key: string): Promise<void> => {
    await selectText(page);
    await page.keyboard.press(FOCUS_TOOLBAR);
    await expect(page.getByRole('button', { name: TURN_INTO_BUTTON_NAME })).toBeFocused();

    await page.keyboard.press(key);

    const menu = page.getByRole('menu');
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('menuitem').first()).toBeFocused();
};

// The floating toolbar draws the list buttons, and every control stays in its one bar.
test.describe('the floating toolbar', () => {
    test('shows the bullet, numbered and checkbox list buttons for a selection', async ({ mount, page }) => {
        await mount(<FloatingToolbarFrame />);
        await selectText(page);
        const toolbar = page.getByRole('toolbar');

        for (const { buttonName } of LIST_CASES) {
            await expect(toolbar.getByRole('button', { name: buttonName })).toBeVisible();
        }
    });

    for (const { buttonName, blockType } of LIST_CASES) {
        test(`turns the selected paragraph into a ${blockType} when the ${buttonName} button is clicked`, async ({
            mount,
            page,
        }) => {
            await mount(<FloatingToolbarFrame />);
            await selectText(page);
            const toolbar = page.getByRole('toolbar');

            await toolbar.getByRole('button', { name: buttonName }).click();

            const stored = page.locator('output');
            await expect(stored).toContainText(`"type":"${blockType}"`);
            await expect(stored).toContainText(SELECTED_TEXT);
        });
    }

    for (const width of [WIDE_VIEWPORT_WIDTH, NARROW_VIEWPORT_WIDTH]) {
        test(`shows every control with no More button, within the viewport width, at ${width}px wide`, async ({
            mount,
            page,
        }) => {
            await page.setViewportSize({ width, height: VIEWPORT_HEIGHT });
            await mount(<FloatingToolbarFrame />);
            await selectText(page);
            const toolbar = page.getByRole('toolbar');

            await expect(toolbar.getByRole('button', { name: MORE_BUTTON_NAME })).toHaveCount(0);
            await expect(toolbar.getByRole('button').or(toolbar.getByRole('radio'))).toHaveCount(CONTROL_COUNT);

            const box = await toolbar.boundingBox();

            if (box === null) {
                throw new Error('The toolbar has no box.');
            }

            expect(box.x).toBeGreaterThanOrEqual(0);
            expect(box.x + box.width).toBeLessThanOrEqual(width);
        });
    }

    for (const key of MENU_OPENING_KEYS) {
        test(`opens Turn into with ${key} and stays on screen`, async ({ mount, page }) => {
            await mount(<FloatingToolbarFrame />);

            await openTurnIntoFromKeyboard(page, key);

            await expect(page.getByRole('toolbar')).toBeVisible();
        });
    }

    test('turns the selected paragraph into a heading chosen from Turn into by keyboard', async ({ mount, page }) => {
        await mount(<FloatingToolbarFrame />);
        await openTurnIntoFromKeyboard(page, ACTIVATE_KEY);

        await page.keyboard.press(NEXT_ITEM_KEY);
        await expect(page.getByRole('menuitem', { name: HEADING_ITEM_NAME, exact: true })).toBeFocused();
        await page.keyboard.press(ACTIVATE_KEY);

        const stored = page.locator('output');
        await expect(stored).toContainText(HEADING_BLOCK);
        await expect(stored).toContainText(SELECTED_TEXT);
        await expect(page.getByRole('textbox')).toBeFocused();
    });

    test('returns to the selected text when Escape closes Turn into', async ({ mount, page }) => {
        await mount(<FloatingToolbarFrame />);
        await openTurnIntoFromKeyboard(page, ACTIVATE_KEY);

        await page.keyboard.press(CLOSE_KEY);

        await expect(page.getByRole('menu')).toHaveCount(0);
        await expect(page.getByRole('textbox')).toBeFocused();
        await expect.poll(() => page.evaluate(() => window.getSelection()?.toString())).toBe(SELECTED_TEXT);
    });
});
