/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Page } from '@playwright/test';

import { FloatingToolbarFrame } from './FloatingToolbarFrame';
import { SELECTED_TEXT } from './floatingToolbarValues';

// The floating toolbar offers the same list buttons the legacy editor's did.

type ListCase = { name: string; kind: string };

const LIST_CASES: readonly ListCase[] = [
    { name: 'Bulleted list', kind: 'bulletList' },
    { name: 'Numbered list', kind: 'numberedList' },
    { name: 'To-do list', kind: 'checkList' },
];

const MORE_BUTTON_NAME = 'More';

/** Turn into, five marks, reset formatting, link, the three lists, and the four alignment radios. */
const CONTROL_COUNT = 15;

const VIEWPORT_HEIGHT = 500;
const WIDE_VIEWPORT_WIDTH = 1400;
const NARROW_VIEWPORT_WIDTH = 600;

const selectText = async (page: Page): Promise<void> => {
    await page.getByRole('textbox').getByText(SELECTED_TEXT).selectText();
    await expect(page.getByRole('toolbar')).toBeVisible();
};

test.describe('the floating toolbar', () => {
    test('shows the bullet, numbered and checkbox list buttons for a selection', async ({ mount, page }) => {
        await mount(<FloatingToolbarFrame />);
        await selectText(page);
        const toolbar = page.getByRole('toolbar');

        for (const { name } of LIST_CASES) {
            await expect(toolbar.getByRole('button', { name })).toBeVisible();
        }
    });

    for (const { name, kind } of LIST_CASES) {
        test(`turns the selected paragraph into a ${kind} when the ${name} button is clicked`, async ({
            mount,
            page,
        }) => {
            await mount(<FloatingToolbarFrame />);
            await selectText(page);

            await page.getByRole('toolbar').getByRole('button', { name }).click();

            const stored = page.locator('output');
            await expect(stored).toContainText(`"type":"${kind}"`);
            await expect(stored).toContainText(SELECTED_TEXT);
        });
    }

    for (const width of [WIDE_VIEWPORT_WIDTH, NARROW_VIEWPORT_WIDTH]) {
        test(`keeps every control in the bar, inside the viewport, at ${width}px wide`, async ({ mount, page }) => {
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
});
