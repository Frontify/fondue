/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';
import * as sinon from 'sinon';

import { resolveToken } from '#/testutils/resolveToken';
import { MAX_HEIGHT_MARGIN } from '#/utilities/domUtilities';

import {
    type CallOnCloseAutoFocusWhenTheDropdown,
    type CallOnEscapeKeyDownWhenEscape,
    type CallOnSelectByClick,
    type CallOnSelectByKeyboard,
    type CallOpenAndCloseCallbacks,
    type OpenSubmenuByKeyboard,
} from './Dropdown.ct.fixtures';

const DROPDOWN_TRIGGER_TEST_ID = 'fondue-dropdown-trigger';
const DROPDOWN_CONTENT_TEST_ID = 'fondue-dropdown-content';
const DROPDOWN_GROUP_TEST_ID = 'fondue-dropdown-group';
const DROPDOWN_SUB_TRIGGER_TEST_ID = 'fondue-dropdown-sub-trigger';
const DROPDOWN_SUB_CONTENT_TEST_ID = 'fondue-dropdown-sub-content';
const DROPDOWN_ITEM_TEST_ID = 'fondue-dropdown-item';
const DROPDOWN_ICON_TEST_ID = 'fondue-dropdown-icon';
const DROPDOWN_SHORTCUT_TEST_ID = 'fondue-dropdown-shortcut';

test('should render without error', async ({ mount, page }) => {
    const component = await mount('Dropdown/Default');
    await expect(component).toBeVisible();
    await expect(page.getByTestId(DROPDOWN_TRIGGER_TEST_ID)).toBeVisible();
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeVisible();
});

test('should render with comfortable trigger distance', async ({ mount, page }) => {
    const component = await mount('Dropdown/ComfortableTriggerDistance');
    await expect(component).toBeVisible();
    await expect(page.getByTestId(DROPDOWN_TRIGGER_TEST_ID)).toBeVisible();
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeVisible();
    const triggerElementBoundingBox = await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).boundingBox();
    const contentElementBoundingBox = await page.getByTestId(DROPDOWN_CONTENT_TEST_ID).boundingBox();
    expect(triggerElementBoundingBox && contentElementBoundingBox).toBeTruthy();
    if (triggerElementBoundingBox && contentElementBoundingBox) {
        expect(contentElementBoundingBox.y).toBe(triggerElementBoundingBox.y + triggerElementBoundingBox.height + 12);
    }
});

test('should render with spacious trigger distance', async ({ mount, page }) => {
    const component = await mount('Dropdown/SpaciousTriggerDistance');
    await expect(component).toBeVisible();
    await expect(page.getByTestId(DROPDOWN_TRIGGER_TEST_ID)).toBeVisible();
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeVisible();
    const triggerElementBoundingBox = await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).boundingBox();
    const contentElementBoundingBox = await page.getByTestId(DROPDOWN_CONTENT_TEST_ID).boundingBox();
    expect(triggerElementBoundingBox && contentElementBoundingBox).toBeTruthy();
    if (triggerElementBoundingBox && contentElementBoundingBox) {
        expect(contentElementBoundingBox.y).toBe(triggerElementBoundingBox.y + triggerElementBoundingBox.height + 16);
    }
});

test('should call onSelect by keyboard', async ({ mount, page }) => {
    const onSelect = sinon.spy();
    const component = await mount<typeof CallOnSelectByKeyboard>('Dropdown/CallOnSelectByKeyboard', { onSelect });
    await expect(component).toBeVisible();
    await expect(page.getByTestId(DROPDOWN_TRIGGER_TEST_ID)).toBeVisible();
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeVisible();
    await page.keyboard.press('Enter');
    expect(onSelect.calledOnce).toBe(true);
});

test('should call onSelect by click', async ({ mount, page }) => {
    const onSelect = sinon.spy();
    const component = await mount<typeof CallOnSelectByClick>('Dropdown/CallOnSelectByClick', { onSelect });
    await expect(component).toBeVisible();
    await expect(page.getByTestId(DROPDOWN_TRIGGER_TEST_ID)).toBeVisible();
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeVisible();
    await page.getByTestId(DROPDOWN_ITEM_TEST_ID).click();
    expect(onSelect.calledOnce).toBe(true);
});

test('should call open and close callbacks', async ({ mount, page }) => {
    const onOpen = sinon.spy();
    const onClose = sinon.spy();
    const component = await mount<typeof CallOpenAndCloseCallbacks>('Dropdown/CallOpenAndCloseCallbacks', {
        onOpenChange: (isOpen) => {
            if (isOpen) {
                onOpen();
            } else {
                onClose();
            }
        },
    });
    await expect(component).toBeVisible();
    await expect(page.getByTestId(DROPDOWN_TRIGGER_TEST_ID)).toBeVisible();
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    sinon.assert.calledOnce(onOpen);
    await page.keyboard.press('Enter');
    sinon.assert.calledOnce(onClose);
});

test('should open submenu by keyboard', async ({ mount, page }) => {
    const onSelect = sinon.spy();
    const component = await mount<typeof OpenSubmenuByKeyboard>('Dropdown/OpenSubmenuByKeyboard', { onSelect });
    await expect(component).toBeVisible();
    await expect(page.getByTestId(DROPDOWN_TRIGGER_TEST_ID)).toBeVisible();
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeVisible();
    const menu = page.getByTestId(DROPDOWN_CONTENT_TEST_ID);
    const items = menu.getByRole('menuitem');
    await expect(menu.locator('[data-highlighted]')).toHaveCount(1);
    await page.locator(':focus').press('ArrowDown');
    await expect(items.nth(1)).toHaveAttribute('data-highlighted', '');
    await page.locator(':focus').press('ArrowDown');
    await expect(items.nth(2)).toHaveAttribute('data-highlighted', '');
    await page.locator(':focus').press('ArrowDown');
    await expect(page.getByTestId(DROPDOWN_SUB_TRIGGER_TEST_ID)).toHaveAttribute('data-highlighted', '');
    await page.locator(':focus').press('ArrowRight');
    await expect(page.getByTestId(DROPDOWN_SUB_CONTENT_TEST_ID)).toBeVisible();
    await page.locator(':focus').press('ArrowDown');
    await expect(page.getByTestId(DROPDOWN_ITEM_TEST_ID)).toHaveAttribute('data-highlighted', '');
    await page.keyboard.press('Enter');
    expect(onSelect.calledOnce).toBe(true);
});

test('should open submenu by mouse', async ({ mount, page, browserName }) => {
    test.skip(
        browserName === 'firefox',
        'Firefox does not properly trigger Radix UI submenu hover events with Playwright',
    );
    const onSelect = sinon.spy();
    const component = await mount<typeof OpenSubmenuByKeyboard>('Dropdown/OpenSubmenuByKeyboard', { onSelect });
    await expect(component).toBeVisible();
    await expect(page.getByTestId(DROPDOWN_TRIGGER_TEST_ID)).toBeVisible();
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).click();
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeVisible();
    await page.getByTestId(DROPDOWN_SUB_TRIGGER_TEST_ID).hover();
    await expect(page.getByTestId(DROPDOWN_SUB_TRIGGER_TEST_ID)).toHaveCSS(
        'background-color',
        await resolveToken(page, '--color-surface-hover'),
    );
    await expect(page.getByTestId(DROPDOWN_SUB_CONTENT_TEST_ID)).toBeVisible();
    await page.getByTestId(DROPDOWN_ITEM_TEST_ID).hover();
    await expect(page.getByTestId(DROPDOWN_SUB_TRIGGER_TEST_ID)).toHaveCSS(
        'background-color',
        await resolveToken(page, '--color-container-secondary-default'),
    );
    await expect(page.getByTestId(DROPDOWN_ITEM_TEST_ID)).toHaveCSS(
        'background-color',
        await resolveToken(page, '--color-surface-hover'),
    );
    await page.getByTestId(DROPDOWN_ITEM_TEST_ID).click();
    expect(onSelect.calledOnce).toBe(true);
});

test('should have max height equal to available space', async ({ mount, page }) => {
    const component = await mount('Dropdown/HaveMaxHeightEqualToAvailableSpace');
    await page.setViewportSize({ width: 800, height: 300 });
    const windowHeight = page.viewportSize()?.height ?? 0;

    await expect(component).toBeVisible();
    await expect(page.getByTestId(DROPDOWN_TRIGGER_TEST_ID)).toBeVisible();
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).click();

    const dialog = page.getByTestId(DROPDOWN_CONTENT_TEST_ID);
    await expect(dialog).toBeVisible();

    const boundingBox = await dialog.boundingBox();
    const expectedMaxHeight = windowHeight - (boundingBox?.y ?? 0) - MAX_HEIGHT_MARGIN;
    const actualMaxHeight = await dialog.evaluate((node) => Number.parseFloat(window.getComputedStyle(node).maxHeight));
    expect(actualMaxHeight).toBe(expectedMaxHeight);
});

test('should render the dropdown content to the right side of the trigger', async ({ mount, page }) => {
    await mount('Dropdown/DropdownContentToTheRightSide');

    const dropdownContentElement = page.getByTestId(DROPDOWN_CONTENT_TEST_ID);
    const boundingBox = await dropdownContentElement.boundingBox();
    const triggerElement = page.getByTestId(DROPDOWN_TRIGGER_TEST_ID);
    const triggerBoundingBox = await triggerElement.boundingBox();

    expect(boundingBox?.x).toBeGreaterThan(triggerBoundingBox?.x ?? -1);
    expect(boundingBox?.y).toBe(triggerBoundingBox?.y ?? -1);
});

test('should render <a> as the dropdown item', async ({ mount, page }) => {
    await mount('Dropdown/DropdownItem');

    const dropdownContentElement = page.getByTestId(DROPDOWN_CONTENT_TEST_ID);
    await expect(dropdownContentElement.getByRole('menuitem').first()).toHaveAttribute('href', 'https://frontify.com');
});

test('should not focus trigger on close', async ({ mount, page }) => {
    await mount('Dropdown/NotFocusTriggerOnClose');

    const dropdownContentElement = page.getByTestId(DROPDOWN_CONTENT_TEST_ID);
    const triggerElement = page.getByTestId(DROPDOWN_TRIGGER_TEST_ID);
    await triggerElement.focus();
    await page.keyboard.press('Enter');
    await expect(dropdownContentElement).toBeVisible();
    await dropdownContentElement.getByRole('menuitem').first().focus();
    await page.mouse.click(0, 0);
    await expect(triggerElement).not.toBeFocused();
});

test('should render group with heading', async ({ mount, page }) => {
    const component = await mount('Dropdown/GroupWithHeading');
    await expect(component).toBeVisible();
    await expect(page.getByTestId(DROPDOWN_TRIGGER_TEST_ID)).toBeVisible();
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeVisible();
    const groupHeading = page.getByTestId(DROPDOWN_GROUP_TEST_ID).getByText('hello world');
    await expect(groupHeading).toBeVisible();
    await expect(page.getByRole('group', { name: 'hello world' })).toBeVisible();
});

test('should not render group if it has no children', async ({ mount, page }) => {
    const component = await mount('Dropdown/NotRenderGroupIfItHasNoChildren');
    await expect(component).toBeVisible();
    await expect(page.getByTestId(DROPDOWN_TRIGGER_TEST_ID)).toBeVisible();
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeVisible();
    const groupHeading = page.getByTestId(DROPDOWN_GROUP_TEST_ID).getByText('hello world');
    await expect(groupHeading).not.toBeVisible();
});

test('should close when clicking outside', async ({ mount, page }) => {
    const component = await mount('Dropdown/CloseWhenClickingOutside');

    await expect(component).toBeVisible();
    await expect(page.getByTestId(DROPDOWN_TRIGGER_TEST_ID)).toBeVisible();

    // Open the dropdown
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');

    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeVisible();

    // Click outside the dropdown
    await page.locator('body').click();
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).not.toBeVisible();
});

test('should render children in the DOM when `forceMount` is true', async ({ mount, page }) => {
    const component = await mount('Dropdown/ChildrenInTheDOMWhenForceMount');

    await expect(component).toBeVisible();
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeAttached();
});

test('should open when clicked and `forceMount` is true', async ({ mount, page }) => {
    const component = await mount('Dropdown/ChildrenInTheDOMWhenForceMount');

    await expect(component).toBeVisible();
    await expect(page.getByTestId(DROPDOWN_TRIGGER_TEST_ID)).toBeVisible();

    // Open the dropdown
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');

    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeVisible();

    // Click outside the dropdown
    await page.mouse.click(0, 0);
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).not.toBeVisible();
});

test('should close the first dropdown when opening the second one with forceMount', async ({ mount, page }) => {
    const component = await mount('Dropdown/CloseTheFirstDropdownWhenOpeningTheSecond');

    await expect(component).toBeVisible();
    const trigger1 = page.getByTestId('dropdown-trigger-1');
    const trigger2 = page.getByTestId('dropdown-trigger-2');
    const content1 = page.getByTestId('dropdown-content-1');
    const content2 = page.getByTestId('dropdown-content-2');

    await expect(content1).toBeAttached();
    await expect(content2).toBeAttached();
    await expect(content1).not.toBeVisible();
    await expect(content2).not.toBeVisible();

    await trigger1.click();
    await expect(content1).toBeVisible();
    await expect(content2).not.toBeVisible();

    await trigger2.click();
    await expect(content1).not.toBeVisible();
    await expect(content2).toBeVisible();
});

test('should open dropdown when clicking on icon inside trigger with forceMount', async ({ mount, page }) => {
    const component = await mount('Dropdown/OpenDropdownWhenClickingOnIconInsideTrigger');

    await expect(component).toBeVisible();
    const trigger = page.getByTestId(DROPDOWN_TRIGGER_TEST_ID);
    const icon = page.getByTestId(DROPDOWN_ICON_TEST_ID);
    const content = page.getByTestId(DROPDOWN_CONTENT_TEST_ID);

    await expect(trigger).toBeVisible();
    await expect(icon).toBeVisible();
    await expect(content).toBeAttached();
    await expect(content).not.toBeVisible();

    await icon.click();
    await expect(content).toBeVisible();

    await icon.click();
    await expect(content).not.toBeVisible();
});

test('should call onCloseAutoFocus when the dropdown closes', async ({ mount, page }) => {
    const onCloseAutoFocus = sinon.spy();
    const component = await mount<typeof CallOnCloseAutoFocusWhenTheDropdown>(
        'Dropdown/CallOnCloseAutoFocusWhenTheDropdown',
        { onCloseAutoFocus },
    );

    await expect(component).toBeVisible();
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).click();
    const content = page.getByTestId(DROPDOWN_CONTENT_TEST_ID);
    await expect(content).toBeVisible();

    expect(onCloseAutoFocus.callCount).toBe(0);
    await page.keyboard.press('Escape');
    await expect(content).not.toBeVisible();
    await expect.poll(() => onCloseAutoFocus.callCount).toBe(1);
});

test('should call onEscapeKeyDown when escape is pressed', async ({ mount, page }) => {
    const onEscapeKeyDown = sinon.spy();
    const component = await mount<typeof CallOnEscapeKeyDownWhenEscape>('Dropdown/CallOnEscapeKeyDownWhenEscape', {
        onEscapeKeyDown,
    });

    await expect(component).toBeVisible();
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).click();
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeVisible();

    expect(onEscapeKeyDown.callCount).toBe(0);
    await page.keyboard.press('Escape');
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).not.toBeVisible();
    expect(onEscapeKeyDown.callCount).toBe(1);
});

test('should render Dropdown.Shortcut as a kbd element inside the item', async ({ mount, page }) => {
    const component = await mount('Dropdown/DropdownShortcutAsAKbdElementInside');

    await expect(component).toBeVisible();
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).click();
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeVisible();

    const shortcut = page.getByTestId(DROPDOWN_SHORTCUT_TEST_ID);
    await expect(shortcut).toBeVisible();
    await expect(shortcut).toHaveText('K + E');
    await expect(shortcut).toHaveJSProperty('tagName', 'KBD');
    await expect(shortcut).toHaveAttribute('aria-hidden', 'true');
    await expect(page.getByTestId(DROPDOWN_ITEM_TEST_ID).getByTestId(DROPDOWN_SHORTCUT_TEST_ID)).toBeVisible();
    await expect(page.getByTestId(DROPDOWN_ITEM_TEST_ID)).toHaveAccessibleName('Edit');
});

test('should forward aria-keyshortcuts to the underlying menuitem', async ({ mount, page }) => {
    const component = await mount('Dropdown/ForwardAriaKeyshortcutsToTheUnderlyingMenuitem');

    await expect(component).toBeVisible();
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).click();
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeVisible();

    await expect(page.getByTestId(DROPDOWN_ITEM_TEST_ID)).toHaveAttribute('aria-keyshortcuts', 'Meta+E');
});

test('should keep the shortcut adjacent to a right slot', async ({ mount, page }) => {
    const component = await mount('Dropdown/KeepTheShortcutAdjacentToARightSlot');

    await expect(component).toBeVisible();
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).click();
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeVisible();

    await expect(page.getByTestId('dropdown-right-slot')).toBeVisible();
    await expect(page.getByTestId(DROPDOWN_SHORTCUT_TEST_ID)).toHaveCSS('margin-inline-start', '0px');
});
