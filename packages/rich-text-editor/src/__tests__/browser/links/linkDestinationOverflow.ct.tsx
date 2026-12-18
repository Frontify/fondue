/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Page } from '@playwright/test';

import { LinkDestinationOverflowFrame } from './LinkDestinationOverflowFrame';

const EDITABLE = '[contenteditable="true"]';
const RESULTS_LABEL = 'Pages';
const FIELD_LABEL = 'Link to';
const LINK_BUTTON_NAME = 'Add link';
const LONG_DESTINATION_NAME = 'Long destination';
const ORDINARY_DESTINATION_NAME = 'Ordinary destination';
const LONG_HREF = `https://example.com/${'longunbrokendestination'.repeat(16)}`;
const ORDINARY_HREF = 'https://example.com/page';
const HREF_ATTRIBUTE = 'href';
const SAVE_BUTTON_NAME = 'Save';
const BOX_SIZING_RULE = '*, *::before, *::after { box-sizing: content-box; }';

const openSearch = async (page: Page): Promise<void> => {
    const editable = page.locator(EDITABLE);
    await editable.click();
    await page.keyboard.press('Shift+End');
    await page.getByRole('button', { name: LINK_BUTTON_NAME, exact: true }).click();
};

test('long destinations fit the results and can be selected with the keyboard', async ({ mount, page }) => {
    await page.addStyleTag({ content: BOX_SIZING_RULE });
    const component = await mount(<LinkDestinationOverflowFrame />);
    const editable = component.locator(EDITABLE);
    await openSearch(page);

    const field = page.getByLabel(FIELD_LABEL);
    await field.fill('destination');
    const results = page.getByRole('list', { name: RESULTS_LABEL });
    const longDestination = results.getByRole('button', { name: LONG_DESTINATION_NAME });
    const ordinaryDestination = results.getByRole('button', { name: ORDINARY_DESTINATION_NAME });
    await expect(longDestination).toHaveAccessibleDescription(LONG_HREF);
    await expect(ordinaryDestination).toHaveAccessibleDescription(ORDINARY_HREF);

    const longHrefText = results.getByText(LONG_HREF, { exact: true });
    await expect(longHrefText).toHaveCSS('text-overflow', 'ellipsis');

    const hrefDimensions = await longHrefText.evaluate((element) => ({
        clientWidth: element.clientWidth,
        scrollWidth: element.scrollWidth,
    }));
    expect(hrefDimensions.scrollWidth).toBeGreaterThan(hrefDimensions.clientWidth);

    const dimensions = await results.evaluate((element) => ({
        clientWidth: element.clientWidth,
        scrollHeight: element.scrollHeight,
        clientHeight: element.clientHeight,
        scrollWidth: element.scrollWidth,
    }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
    expect(dimensions.scrollHeight).toBeGreaterThan(dimensions.clientHeight);

    await field.press('ArrowDown');
    await expect(longDestination).toBeFocused();
    await longDestination.press('Enter');
    await expect(field).toBeFocused();
    await page.getByRole('button', { name: SAVE_BUTTON_NAME, exact: true }).click();
    await expect(editable.locator('a')).toHaveAttribute(HREF_ATTRIBUTE, LONG_HREF);
    await expect(component.getByLabel('Saved destination')).toContainText(LONG_HREF);
});

test('selects the ordinary destination under normal host styling', async ({ mount, page }) => {
    const component = await mount(<LinkDestinationOverflowFrame />);
    const editable = component.locator(EDITABLE);
    await openSearch(page);

    const field = page.getByLabel(FIELD_LABEL);
    await field.fill('destination');
    const results = page.getByRole('list', { name: RESULTS_LABEL });
    const ordinaryDestination = results.getByRole('button', { name: ORDINARY_DESTINATION_NAME });
    await expect(ordinaryDestination).toHaveAccessibleDescription(ORDINARY_HREF);
    await ordinaryDestination.click();

    await expect(field).toBeFocused();
    await page.getByRole('button', { name: SAVE_BUTTON_NAME, exact: true }).click();
    await expect(editable.locator('a')).toHaveAttribute(HREF_ATTRIBUTE, ORDINARY_HREF);
    await expect(component.getByLabel('Saved destination')).toContainText(ORDINARY_HREF);
});
