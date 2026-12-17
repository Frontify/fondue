/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';

const PREVIEW_SLOT_TEST_ID = 'fondue-asset-input-preview-slot';

test('should render a single child without adding placeholder slots', async ({ mount }) => {
    const wrapper = await mount('AssetInputPreview/SingleChildWithoutAddingPlaceholderSlots');
    await expect(wrapper.getByTestId(PREVIEW_SLOT_TEST_ID)).toHaveCount(1);
    await expect(wrapper.locator('img')).toHaveCount(1);
});

test('should fill up to 4 slots when 2 children are provided', async ({ mount }) => {
    const wrapper = await mount('AssetInputPreview/FillUpTo4SlotsWhen2Children');
    await expect(wrapper.getByTestId(PREVIEW_SLOT_TEST_ID)).toHaveCount(4);
    await expect(wrapper.locator('img')).toHaveCount(2);
});

test('should render exactly 4 children without padding when 4 are provided', async ({ mount }) => {
    const wrapper = await mount('AssetInputPreview/Exactly4ChildrenWithoutPaddingWhen4');
    await expect(wrapper.getByTestId(PREVIEW_SLOT_TEST_ID)).toHaveCount(4);
    await expect(wrapper.locator('img')).toHaveCount(4);
});

test('should truncate to 4 children when more than 4 are provided', async ({ mount }) => {
    const wrapper = await mount('AssetInputPreview/TruncateTo4ChildrenWhenMoreThan4');
    await expect(wrapper.getByTestId(PREVIEW_SLOT_TEST_ID)).toHaveCount(4);
    await expect(wrapper.locator('img')).toHaveCount(4);
    await expect(wrapper.locator('img[alt="fifth"]')).toHaveCount(0);
});
