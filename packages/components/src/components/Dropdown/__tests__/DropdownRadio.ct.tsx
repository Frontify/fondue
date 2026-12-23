/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import * as sinon from 'sinon';

import { Button } from '#/components/Button/Button';
import { ThemeProvider } from '#/components/ThemeProvider/ThemeProvider';
import { Tooltip } from '#/components/Tooltip/Tooltip';

import { Dropdown } from '../Dropdown';

import { DropdownRadioFixture } from './DropdownRadioFixture';

const DROPDOWN_TRIGGER_TEST_ID = 'fondue-dropdown-trigger';
const DROPDOWN_CONTENT_TEST_ID = 'fondue-dropdown-content';
const CHECK_MARK_MAX_EDGE_DISTANCE = 16;

const renderOpenRadioMenu = (value: string) => (
    <Dropdown.Root open>
        <Dropdown.Trigger>
            <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
        </Dropdown.Trigger>
        <Dropdown.Content>
            <Dropdown.RadioGroup value={value} onValueChange={() => {}}>
                <Dropdown.RadioItem value="one">Item 1</Dropdown.RadioItem>
                <Dropdown.RadioItem value="two">Item 2</Dropdown.RadioItem>
            </Dropdown.RadioGroup>
        </Dropdown.Content>
    </Dropdown.Root>
);

test('should mark only the item matching the value as aria-checked', async ({ mount, page }) => {
    await mount(<DropdownRadioFixture onValueChange={sinon.spy()} />);
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeVisible();
    await expect(page.getByRole('menuitemradio')).toHaveCount(3);
    await expect(page.getByRole('menuitemradio', { name: 'Item 1', exact: true })).toHaveAttribute(
        'aria-checked',
        'true',
    );
    await expect(page.getByRole('menuitemradio', { name: 'Item 3', exact: true })).toHaveAttribute(
        'aria-checked',
        'false',
    );
});

test('should show the check mark only on the checked item and move it after selection', async ({ mount, page }) => {
    await mount(<DropdownRadioFixture onValueChange={sinon.spy()} />);
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    const itemOne = page.getByRole('menuitemradio', { name: 'Item 1', exact: true });
    const itemThree = page.getByRole('menuitemradio', { name: 'Item 3', exact: true });
    await expect(itemOne.locator('svg')).toBeVisible();
    await expect(itemThree.locator('svg')).toHaveCount(0);
    await itemThree.click();
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeHidden();
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await expect(itemThree.locator('svg')).toBeVisible();
    await expect(itemOne.locator('svg')).toHaveCount(0);
});

test('should follow a value changed from outside the component', async ({ mount, page }) => {
    const component = await mount(renderOpenRadioMenu('one'));
    const itemOne = page.getByRole('menuitemradio', { name: 'Item 1', exact: true });
    const itemTwo = page.getByRole('menuitemradio', { name: 'Item 2', exact: true });
    await expect(itemOne).toHaveAttribute('aria-checked', 'true');
    await expect(itemOne.locator('svg')).toBeVisible();
    await component.update(renderOpenRadioMenu('two'));
    await expect(itemTwo).toHaveAttribute('aria-checked', 'true');
    await expect(itemTwo.locator('svg')).toBeVisible();
    await expect(itemOne).toHaveAttribute('aria-checked', 'false');
    await expect(itemOne.locator('svg')).toHaveCount(0);
});

test('should call onValueChange with the clicked value and close the menu', async ({ mount, page }) => {
    const onValueChange = sinon.spy();
    await mount(<DropdownRadioFixture onValueChange={onValueChange} />);
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await page.getByRole('menuitemradio', { name: 'Item 3', exact: true }).click();
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeHidden();
    await expect.poll(() => onValueChange.calledOnceWithExactly('three')).toBe(true);
});

test('should open the menu with Enter and move focus with the arrow keys, skipping a disabled item', async ({
    mount,
    page,
}) => {
    await mount(<DropdownRadioFixture onValueChange={sinon.spy()} />);
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitemradio', { name: 'Item 1', exact: true })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitemradio', { name: 'Item 3', exact: true })).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(page.getByRole('menuitemradio', { name: 'Item 1', exact: true })).toBeFocused();
});

test('should select the focused item with Enter', async ({ mount, page }) => {
    const onValueChange = sinon.spy();
    await mount(<DropdownRadioFixture onValueChange={onValueChange} />);
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitemradio', { name: 'Item 1', exact: true })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitemradio', { name: 'Item 3', exact: true })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeHidden();
    await expect.poll(() => onValueChange.calledOnceWithExactly('three')).toBe(true);
});

test('should select the focused item with Space', async ({ mount, page }) => {
    const onValueChange = sinon.spy();
    await mount(<DropdownRadioFixture onValueChange={onValueChange} />);
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitemradio', { name: 'Item 1', exact: true })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitemradio', { name: 'Item 3', exact: true })).toBeFocused();
    await page.keyboard.press('Space');
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeHidden();
    await expect.poll(() => onValueChange.calledOnceWithExactly('three')).toBe(true);
});

test('should mark a disabled radio item with aria-disabled', async ({ mount, page }) => {
    await mount(<DropdownRadioFixture onValueChange={sinon.spy()} />);
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitemradio', { name: 'Item 2', exact: true })).toHaveAttribute(
        'aria-disabled',
        'true',
    );
});

test('should not select a disabled radio item on click', async ({ mount, page }) => {
    const onValueChange = sinon.spy();
    await mount(<DropdownRadioFixture onValueChange={onValueChange} />);
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    // click() waits for aria-disabled items to become enabled, so the pointer is driven by hand
    const disabledItem = page.getByRole('menuitemradio', { name: 'Item 2', exact: true });
    await disabledItem.hover();
    await page.mouse.down();
    await page.mouse.up();
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeVisible();
    expect(onValueChange.called).toBe(false);
});

test('should name the radio group with its heading', async ({ mount, page }) => {
    await mount(<DropdownRadioFixture onValueChange={sinon.spy()} />);
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('group', { name: 'Group heading', exact: true })).toBeVisible();
});

test('should place the check mark at the inline end of the label in right-to-left', async ({ mount, page }) => {
    await mount(
        <ThemeProvider dir="rtl">
            <Dropdown.Root>
                <Dropdown.Trigger>
                    <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
                </Dropdown.Trigger>
                <Dropdown.Content>
                    <Dropdown.RadioGroup value="one" onValueChange={() => {}}>
                        <Dropdown.RadioItem value="one">Item 1</Dropdown.RadioItem>
                        <Dropdown.RadioItem value="two">Item 2</Dropdown.RadioItem>
                    </Dropdown.RadioGroup>
                </Dropdown.Content>
            </Dropdown.Root>
        </ThemeProvider>,
    );
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    const itemOne = page.getByRole('menuitemradio', { name: 'Item 1', exact: true });
    await expect(itemOne).toBeVisible();
    const itemBox = await itemOne.boundingBox();
    const checkMarkBox = await itemOne.locator('svg').boundingBox();
    const labelBox = await itemOne.getByText('Item 1').boundingBox();
    expect(itemBox && checkMarkBox && labelBox).toBeTruthy();
    if (itemBox && checkMarkBox && labelBox) {
        expect(checkMarkBox.x).toBeLessThan(labelBox.x);
        expect(checkMarkBox.x - itemBox.x).toBeLessThanOrEqual(CHECK_MARK_MAX_EDGE_DISTANCE);
    }
});

test('should place the check mark at the inline end of the label in left-to-right', async ({ mount, page }) => {
    await mount(
        <ThemeProvider dir="ltr">
            <Dropdown.Root>
                <Dropdown.Trigger>
                    <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
                </Dropdown.Trigger>
                <Dropdown.Content>
                    <Dropdown.RadioGroup value="one" onValueChange={() => {}}>
                        <Dropdown.RadioItem value="one">Item 1</Dropdown.RadioItem>
                        <Dropdown.RadioItem value="two">Item 2</Dropdown.RadioItem>
                    </Dropdown.RadioGroup>
                </Dropdown.Content>
            </Dropdown.Root>
        </ThemeProvider>,
    );
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    const itemOne = page.getByRole('menuitemradio', { name: 'Item 1', exact: true });
    await expect(itemOne).toBeVisible();
    const itemBox = await itemOne.boundingBox();
    const checkMarkBox = await itemOne.locator('svg').boundingBox();
    const labelBox = await itemOne.getByText('Item 1').boundingBox();
    expect(itemBox && checkMarkBox && labelBox).toBeTruthy();
    if (itemBox && checkMarkBox && labelBox) {
        expect(checkMarkBox.x).toBeGreaterThan(labelBox.x);
        expect(itemBox.x + itemBox.width - (checkMarkBox.x + checkMarkBox.width)).toBeLessThanOrEqual(
            CHECK_MARK_MAX_EDGE_DISTANCE,
        );
    }
});

test('should keep aria-checked and data-state when Tooltip.Trigger wraps a radio item', async ({ mount, page }) => {
    await mount(
        <Dropdown.Root>
            <Dropdown.Trigger>
                <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
            </Dropdown.Trigger>
            <Dropdown.Content>
                <Dropdown.RadioGroup value="one" onValueChange={() => {}}>
                    <Tooltip.Root>
                        <Tooltip.Trigger asChild>
                            <Dropdown.RadioItem value="one">Item 1</Dropdown.RadioItem>
                        </Tooltip.Trigger>
                        <Tooltip.Content>Item 1 tooltip</Tooltip.Content>
                    </Tooltip.Root>
                    <Dropdown.RadioItem value="two">Item 2</Dropdown.RadioItem>
                </Dropdown.RadioGroup>
            </Dropdown.Content>
        </Dropdown.Root>,
    );
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    const itemOne = page.getByRole('menuitemradio', { name: 'Item 1', exact: true });
    await expect(itemOne).toHaveAttribute('aria-checked', 'true');
    await expect(itemOne).toHaveAttribute('data-state', 'checked');
});
