/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';
import * as sinon from 'sinon';

import {
    type DeselectAnItemWithEmptyStringValue,
    type SelectAnItemWithEmptyStringValue,
} from './Multiselect.ct.fixtures';

const SELECT_TEST_ID = 'test-multiselect';
const ITEM_TEST_ID1 = 'test-item1';

test('should select an item with empty string value', async ({ mount, page }) => {
    const onSelectChange = sinon.spy();
    const wrapper = await mount<typeof SelectAnItemWithEmptyStringValue>(
        'Multiselect/SelectAnItemWithEmptyStringValue',
        { onSelectChange },
    );
    const component = wrapper.getByTestId(SELECT_TEST_ID);

    await expect(component).toBeVisible();
    await component.click();

    const firstItem = page.getByTestId(ITEM_TEST_ID1);
    await expect(firstItem).toBeVisible();

    // Use dispatchEvent to avoid Playwright's click simulation issues
    await firstItem.dispatchEvent('click');

    await expect(firstItem).toHaveAttribute('aria-selected', 'true');
    expect(onSelectChange.callCount).toBe(1);
    expect(onSelectChange.calledWith([''])).toBe(true);
});

test('should deselect an item with empty string value', async ({ mount, page }) => {
    const onSelectChange = sinon.spy();
    const wrapper = await mount<typeof DeselectAnItemWithEmptyStringValue>(
        'Multiselect/DeselectAnItemWithEmptyStringValue',
        { onSelectChange },
    );
    const component = wrapper.getByTestId(SELECT_TEST_ID);

    await expect(component).toBeVisible();
    await component.click();

    const firstItem = page.getByTestId(ITEM_TEST_ID1);
    await expect(firstItem).toBeVisible();
    await expect(firstItem).toHaveAttribute('aria-selected', 'true');

    // Use dispatchEvent to avoid Playwright's click simulation issues
    await firstItem.dispatchEvent('click');

    await expect(firstItem).toHaveAttribute('aria-selected', 'false');
    expect(onSelectChange.callCount).toBe(1);
    expect(onSelectChange.calledWith([])).toBe(true);
});
