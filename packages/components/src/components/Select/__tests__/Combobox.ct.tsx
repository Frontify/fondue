/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';
import * as sinon from 'sinon';

import { resolveToken } from '#/testutils/resolveToken';

import {
    type AllowToClear,
    type HandleStateWithDefaultValueSetToFirst,
    type SelectAnItemWithEmptyStringValue,
    type SelectCustomItemInList,
    type SelectItemInGroupInList,
    type SelectItemInList,
    type ShowTheOtherOptionsWhenOpeningTheMenu,
} from './Combobox.ct.fixtures';

const SELECT_TEST_ID = 'test-combobox';

const ITEM_TEST_ID1 = 'test-item1';
const ITEM_TEST_ID2 = 'test-item2';
const SLOT_LEFT_TEST_ID = 'test-slot-left';
const SLOT_RIGHT_TEST_ID = 'test-slot-right';
const SLOT_CLEAR_TEST_ID = 'test-slot-clear';
const PLACEHOLDER_TEXT = 'sample placeholder1';

const ITEM_TEXT1 = 'sample text1';
const ITEM_LABEL2 = 'test2';
const ITEM_TEXT2 = 'sample text2';
const SELECT_SUCCESS_ICON_TEST_ID = `${SELECT_TEST_ID}-success-icon`;
const SELECT_ERROR_ICON_TEST_ID = `${SELECT_TEST_ID}-error-icon`;

test('should render with placeholder', async ({ mount, page }) => {
    const wrapper = await mount('Combobox/Placeholder');
    const component = wrapper.getByTestId(SELECT_TEST_ID);

    await expect(component).toBeVisible();
    await expect(page.getByPlaceholder(PLACEHOLDER_TEXT)).toBeVisible();
});

test('render the success status', async ({ mount }) => {
    const wrapper = await mount('Combobox/SuccessStatus');
    const component = wrapper.getByTestId(SELECT_TEST_ID);

    await expect(component).toHaveAttribute('data-status', 'success');
    await expect(component).toHaveCSS('border', '1px solid rgb(22, 133, 0)');
    await expect(component.getByTestId(SELECT_SUCCESS_ICON_TEST_ID)).toBeVisible();
});

test('render the error status', async ({ mount }) => {
    const wrapper = await mount('Combobox/ErrorStatus');
    const component = wrapper.getByTestId(SELECT_TEST_ID);

    await expect(component).toHaveAttribute('data-status', 'error');
    await expect(component).toHaveCSS('border', '1px solid rgb(222, 36, 23)');
    await expect(component.getByTestId(SELECT_ERROR_ICON_TEST_ID)).toBeVisible();
});

test('should open menu and show item', async ({ mount, page }) => {
    const wrapper = await mount('Combobox/OpenMenuAndShowItem');
    const component = wrapper.getByTestId(SELECT_TEST_ID);

    await expect(component).toBeVisible();
    await component.click();

    await expect(page.getByTestId(ITEM_TEST_ID1)).toBeVisible();
    await expect(page.getByTestId(ITEM_TEST_ID1)).toContainText(ITEM_TEXT1);
    await expect(page.getByTestId(ITEM_TEST_ID2)).toBeVisible();
    await expect(page.getByTestId(ITEM_TEST_ID2)).toContainText(ITEM_TEXT2);
});

test('should navigate though menu with arrow', async ({ mount, page }) => {
    const wrapper = await mount('Combobox/OpenMenuAndShowItem');
    const component = wrapper.getByTestId(SELECT_TEST_ID);

    await expect(component).toBeVisible();
    await component.click();

    await expect(page.getByTestId(ITEM_TEST_ID1)).toHaveAttribute('data-highlighted', 'true');
    await expect(page.getByTestId(ITEM_TEST_ID2)).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(page.getByTestId(ITEM_TEST_ID1)).toHaveCSS(
        'background-color',
        await resolveToken(page, '--color-surface-hover'),
    );

    await page.keyboard.press('ArrowDown');

    await expect(page.getByTestId(ITEM_TEST_ID2)).toHaveAttribute('data-highlighted', 'true');
    await expect(page.getByTestId(ITEM_TEST_ID1)).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(page.getByTestId(ITEM_TEST_ID2)).toHaveCSS(
        'background-color',
        await resolveToken(page, '--color-surface-hover'),
    );

    await page.keyboard.press('ArrowUp');

    await expect(page.getByTestId(ITEM_TEST_ID1)).toHaveAttribute('data-highlighted', 'true');
    await expect(page.getByTestId(ITEM_TEST_ID2)).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(page.getByTestId(ITEM_TEST_ID1)).toHaveCSS(
        'background-color',
        await resolveToken(page, '--color-surface-hover'),
    );
});

test('should select item in list', async ({ mount, page }) => {
    const onSelectChange = sinon.spy();
    const wrapper = await mount<typeof SelectItemInList>('Combobox/SelectItemInList', { onSelectChange });
    const component = wrapper.getByTestId(SELECT_TEST_ID);

    await expect(component).toBeVisible();
    await component.click();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');

    await expect(component).toHaveValue(ITEM_TEXT2);
    expect(onSelectChange.callCount).toBe(1);
    expect(onSelectChange.calledWith('test2')).toBe(true);
});

test('should select item in group in list', async ({ mount, page }) => {
    const onSelectChange = sinon.spy();
    const wrapper = await mount<typeof SelectItemInGroupInList>('Combobox/SelectItemInGroupInList', { onSelectChange });
    const component = wrapper.getByTestId(SELECT_TEST_ID);

    await expect(component).toBeVisible();
    await component.click();

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');

    await expect(component).toHaveValue(ITEM_TEXT2);
    expect(onSelectChange.callCount).toBe(1);
    expect(onSelectChange.calledWith('test2')).toBe(true);
});

test('should select custom item in list', async ({ mount, page }) => {
    const onSelectChange = sinon.spy();
    const wrapper = await mount<typeof SelectCustomItemInList>('Combobox/SelectCustomItemInList', { onSelectChange });
    const component = wrapper.getByTestId(SELECT_TEST_ID);
    await expect(component).toBeVisible();
    await component.click();

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');

    await expect(component).toHaveValue(ITEM_LABEL2);
    expect(onSelectChange.callCount).toBe(1);
    expect(onSelectChange.calledWith('test2')).toBe(true);
});

test('should not open menu when disabled', async ({ mount, page }) => {
    const wrapper = await mount('Combobox/NotOpenMenuWhenDisabled');
    const input = wrapper.getByTestId(SELECT_TEST_ID);
    await expect(input).toBeVisible();
    await input.click({ force: true });

    await expect(page.getByTestId(ITEM_TEST_ID1)).not.toBeVisible();

    await page.keyboard.press('ArrowDown');

    await expect(page.getByTestId(ITEM_TEST_ID1)).not.toBeVisible();

    await page.keyboard.press('Enter');

    await expect(page.getByPlaceholder(PLACEHOLDER_TEXT)).toBeVisible();
    await expect(input).not.toHaveValue(ITEM_TEXT2);
});

test('should allow to clear', async ({ mount, page }) => {
    const onSelectChange = sinon.spy();
    const wrapper = await mount<typeof AllowToClear>('Combobox/AllowToClear', { onSelectChange });

    const input = wrapper.getByTestId(SELECT_TEST_ID);
    await expect(input).toBeVisible();
    await input.click();

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');

    expect(onSelectChange.callCount).toBe(1);
    expect(onSelectChange.calledWith('test2')).toBe(true);
    await expect(input).toHaveValue(ITEM_TEXT2);

    await page.click(`[data-test-id=${SLOT_CLEAR_TEST_ID}]`);

    await expect(input).not.toHaveValue(ITEM_TEXT2);
    await expect(page.getByPlaceholder(PLACEHOLDER_TEXT)).toBeVisible();
    expect(onSelectChange.callCount).toBe(2);
    expect(onSelectChange.calledWith(null)).toBe(true);
});

test('should render left slot', async ({ mount, page }) => {
    const wrapper = await mount('Combobox/LeftSlot');

    const input = wrapper.getByTestId(SELECT_TEST_ID);
    await expect(input).toBeVisible();
    await expect(page.getByTestId(SLOT_LEFT_TEST_ID)).toBeVisible();
    await expect(wrapper).toContainText('Left Slot');
});

test('should render right slot', async ({ mount, page }) => {
    const wrapper = await mount('Combobox/RightSlot');
    const input = wrapper.getByTestId(SELECT_TEST_ID);
    await expect(input).toBeVisible();
    await expect(page.getByTestId(SLOT_RIGHT_TEST_ID)).toBeVisible();
    await expect(wrapper).toContainText('Right Slot');
});

test('should render custom clear slot', async ({ mount, page }) => {
    const wrapper = await mount('Combobox/CustomClearSlot');
    const input = wrapper.getByTestId(SELECT_TEST_ID);
    await expect(input).toBeVisible();
    await expect(page.getByTestId(SLOT_CLEAR_TEST_ID)).toBeVisible();
    await expect(wrapper).toContainText('Clear Slot');
});

test('should clear input when typed value is not selected', async ({ mount, page }) => {
    const wrapper = await mount('Combobox/OpenMenuAndShowItem');

    const input = wrapper.getByTestId(SELECT_TEST_ID);
    await expect(input).toBeVisible();
    await input.click();

    const nonExistentValue = 'test1';
    await input.fill(nonExistentValue);
    await wrapper.press('Tab');

    await expect(input).not.toHaveValue(nonExistentValue);
    await expect(page.getByPlaceholder(PLACEHOLDER_TEXT)).toBeVisible();
});

test('should show the other options when opening the menu meanwhile it has a value', async ({ mount, page }) => {
    const onSelectChange = sinon.spy();
    const wrapper = await mount<typeof ShowTheOtherOptionsWhenOpeningTheMenu>(
        'Combobox/ShowTheOtherOptionsWhenOpeningTheMenu',
        { onSelectChange },
    );
    const component = wrapper.getByTestId(SELECT_TEST_ID);

    await expect(component).toBeVisible();
    await component.click();

    await expect(page.getByTestId(ITEM_TEST_ID2)).toBeVisible();
});

test('should filter the items when typing', async ({ mount, page }) => {
    const onSelectChange = sinon.spy();
    const wrapper = await mount<typeof SelectItemInList>('Combobox/SelectItemInList', { onSelectChange });
    const component = wrapper.getByTestId(SELECT_TEST_ID);

    await expect(component).toBeVisible();
    await component.click();

    await page.keyboard.type(ITEM_TEXT1);

    await expect(page.getByTestId(ITEM_TEST_ID1)).toBeVisible();
    await expect(page.getByTestId(ITEM_TEST_ID2)).not.toBeVisible();

    await page.keyboard.press('Backspace');
    await expect(page.getByTestId(ITEM_TEST_ID1)).toBeVisible();
    await expect(page.getByTestId(ITEM_TEST_ID2)).toBeVisible();
});

test('should display loading circle when typing and hide loading circle after loading is finished', async ({
    mount,
    page,
}) => {
    const wrapper = await mount('Combobox/DisplayLoadingCircleWhenTypingAndHideLoading');
    const component = wrapper.getByTestId(SELECT_TEST_ID);

    await expect(component).toBeVisible();
    await component.click();

    component
        .pressSequentially(ITEM_TEXT1, {
            delay: 100,
        })
        .then(async () => {
            await expect(page.getByTestId(`${SELECT_TEST_ID}-loading-circle`)).not.toBeVisible();
            return undefined;
        })
        .catch(() => {});
    await expect(page.getByTestId(`${SELECT_TEST_ID}-loading-circle`)).toBeVisible();
});

test('should display error when getAsyncItems fails', async ({ mount, page }) => {
    const wrapper = await mount('Combobox/DisplayErrorWhenGetAsyncItemsFails');
    const component = wrapper.getByTestId(SELECT_TEST_ID);

    await expect(component).toBeVisible();
    await component.click();

    await expect(page.getByTestId(`${SELECT_TEST_ID}-error-icon`)).toBeVisible();
});

test('should select an item with empty string value', async ({ mount, page }) => {
    const onSelectChange = sinon.spy();
    const wrapper = await mount<typeof SelectAnItemWithEmptyStringValue>('Combobox/SelectAnItemWithEmptyStringValue', {
        onSelectChange,
    });
    const component = wrapper.getByTestId(SELECT_TEST_ID);

    await expect(component).toBeVisible();
    await component.click();
    await page.keyboard.press('Enter');

    await expect(component).toHaveValue(ITEM_TEXT1);
    expect(onSelectChange.callCount).toBe(1);
    expect(onSelectChange.calledWith('')).toBe(true);
});

test('should not display error when async items is empty', async ({ mount, page }) => {
    const wrapper = await mount('Combobox/NotDisplayErrorWhenAsyncItemsIsEmpty');
    const component = wrapper.getByTestId(SELECT_TEST_ID);

    await expect(component).toBeVisible();
    await component.click();

    await expect(component.getByTestId(`${SELECT_TEST_ID}-error-icon`)).not.toBeVisible();

    await page.keyboard.type(ITEM_TEXT1);

    await expect(component.getByTestId(`${SELECT_TEST_ID}-error-icon`)).not.toBeVisible();
});

test('should handle state with default value set to first item', async ({ mount, page }) => {
    const onSelectChange = sinon.spy();

    const wrapper = await mount<typeof HandleStateWithDefaultValueSetToFirst>(
        'Combobox/HandleStateWithDefaultValueSetToFirst',
        {
            onSelect: (value) => {
                onSelectChange(value);
            },
        },
    );
    const component = wrapper.getByTestId(SELECT_TEST_ID);

    await expect(component).toBeVisible();
    await expect(component).toHaveValue(ITEM_TEXT1);

    await component.click();

    const firstItem = page.getByTestId(ITEM_TEST_ID1);
    await expect(firstItem).toBeVisible();
    await expect(firstItem).toHaveAttribute('data-selected', 'true');
    await expect(firstItem).toHaveAttribute('aria-selected', 'true');

    await page.keyboard.press('Enter');

    await expect(component).toHaveValue(ITEM_TEXT1);
    expect(onSelectChange.callCount).toBe(1);
    expect(onSelectChange.calledWith('test1')).toBe(true);
});

test('should render lang on the combobox input', async ({ mount }) => {
    const component = await mount('Combobox/LangOnTheComboboxInput');
    await expect(component.getByTestId(SELECT_TEST_ID)).toHaveAttribute('lang', 'fr-CH');
});
