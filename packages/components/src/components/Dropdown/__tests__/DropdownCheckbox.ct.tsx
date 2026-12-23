/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import * as sinon from 'sinon';

import { Button } from '#/components/Button/Button';
import { ThemeProvider } from '#/components/ThemeProvider/ThemeProvider';

import { Dropdown } from '../Dropdown';

import { DropdownCheckboxFixture } from './DropdownCheckboxFixture';

const DROPDOWN_TRIGGER_TEST_ID = 'fondue-dropdown-trigger';
const DROPDOWN_CONTENT_TEST_ID = 'fondue-dropdown-content';
const CHECK_MARK_MAX_EDGE_DISTANCE = 16;

const renderOpenCheckboxMenu = (checked: boolean) => (
    <Dropdown.Root open>
        <Dropdown.Trigger>
            <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
        </Dropdown.Trigger>
        <Dropdown.Content>
            <Dropdown.CheckboxItem checked={checked} onCheckedChange={() => {}}>
                Item 1
            </Dropdown.CheckboxItem>
        </Dropdown.Content>
    </Dropdown.Root>
);

test('should give checkbox items the menuitemcheckbox role with aria-checked set by state', async ({ mount, page }) => {
    await mount(
        <DropdownCheckboxFixture initialChecked onCheckedChange={sinon.spy()} onDisabledCheckedChange={sinon.spy()} />,
    );
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeVisible();
    await expect(page.getByRole('menuitemcheckbox')).toHaveCount(3);
    await expect(page.getByRole('menuitemcheckbox', { name: 'Item 1', exact: true })).toHaveAttribute(
        'aria-checked',
        'true',
    );
    await expect(page.getByRole('menuitemcheckbox', { name: 'Item 2', exact: true })).toHaveAttribute(
        'aria-checked',
        'false',
    );
});

test('should show the check mark only while the item is checked', async ({ mount, page }) => {
    await mount(
        <DropdownCheckboxFixture initialChecked onCheckedChange={sinon.spy()} onDisabledCheckedChange={sinon.spy()} />,
    );
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    const itemOne = page.getByRole('menuitemcheckbox', { name: 'Item 1', exact: true });
    const itemTwo = page.getByRole('menuitemcheckbox', { name: 'Item 2', exact: true });
    await expect(itemOne.locator('svg')).toBeVisible();
    await expect(itemTwo.locator('svg')).toHaveCount(0);
    await itemOne.click();
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeHidden();
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await expect(itemOne).toHaveAttribute('aria-checked', 'false');
    await expect(itemOne.locator('svg')).toHaveCount(0);
});

test('should call onCheckedChange with false and close the menu when a checked item is clicked', async ({
    mount,
    page,
}) => {
    const onCheckedChange = sinon.spy();
    await mount(
        <DropdownCheckboxFixture
            initialChecked
            onCheckedChange={onCheckedChange}
            onDisabledCheckedChange={sinon.spy()}
        />,
    );
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await page.getByRole('menuitemcheckbox', { name: 'Item 1', exact: true }).click();
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeHidden();
    await expect.poll(() => onCheckedChange.calledOnceWithExactly(false)).toBe(true);
});

test('should call onCheckedChange with true and close the menu when an unchecked item is clicked', async ({
    mount,
    page,
}) => {
    const onCheckedChange = sinon.spy();
    await mount(
        <DropdownCheckboxFixture
            initialChecked={false}
            onCheckedChange={onCheckedChange}
            onDisabledCheckedChange={sinon.spy()}
        />,
    );
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await page.getByRole('menuitemcheckbox', { name: 'Item 1', exact: true }).click();
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeHidden();
    await expect.poll(() => onCheckedChange.calledOnceWithExactly(true)).toBe(true);
});

test('should toggle the focused item with Enter', async ({ mount, page }) => {
    const onCheckedChange = sinon.spy();
    await mount(
        <DropdownCheckboxFixture
            initialChecked
            onCheckedChange={onCheckedChange}
            onDisabledCheckedChange={sinon.spy()}
        />,
    );
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitemcheckbox', { name: 'Item 1', exact: true })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeHidden();
    await expect.poll(() => onCheckedChange.calledOnceWithExactly(false)).toBe(true);
});

test('should toggle the focused item with Space', async ({ mount, page }) => {
    const onCheckedChange = sinon.spy();
    await mount(
        <DropdownCheckboxFixture
            initialChecked={false}
            onCheckedChange={onCheckedChange}
            onDisabledCheckedChange={sinon.spy()}
        />,
    );
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitemcheckbox', { name: 'Item 1', exact: true })).toBeFocused();
    await page.keyboard.press('Space');
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeHidden();
    await expect.poll(() => onCheckedChange.calledOnceWithExactly(true)).toBe(true);
});

test('should mark a disabled checkbox item with aria-disabled', async ({ mount, page }) => {
    await mount(
        <DropdownCheckboxFixture initialChecked onCheckedChange={sinon.spy()} onDisabledCheckedChange={sinon.spy()} />,
    );
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitemcheckbox', { name: 'Item 3', exact: true })).toHaveAttribute(
        'aria-disabled',
        'true',
    );
});

test('should not toggle a disabled checkbox item by pointer', async ({ mount, page }) => {
    const onDisabledCheckedChange = sinon.spy();
    await mount(
        <DropdownCheckboxFixture
            initialChecked
            onCheckedChange={sinon.spy()}
            onDisabledCheckedChange={onDisabledCheckedChange}
        />,
    );
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    // click() waits for aria-disabled items to become enabled, so the pointer is driven by hand
    const disabledItem = page.getByRole('menuitemcheckbox', { name: 'Item 3', exact: true });
    await disabledItem.hover();
    await page.mouse.down();
    await page.mouse.up();
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeVisible();
    await expect(disabledItem).toHaveAttribute('aria-checked', 'false');
    expect(onDisabledCheckedChange.called).toBe(false);
});

test('should not move focus to a disabled checkbox item with the arrow keys', async ({ mount, page }) => {
    await mount(
        <DropdownCheckboxFixture initialChecked onCheckedChange={sinon.spy()} onDisabledCheckedChange={sinon.spy()} />,
    );
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    const itemTwo = page.getByRole('menuitemcheckbox', { name: 'Item 2', exact: true });
    const disabledItem = page.getByRole('menuitemcheckbox', { name: 'Item 3', exact: true });
    await page.keyboard.press('ArrowDown');
    await expect(itemTwo).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(itemTwo).toBeFocused();
    await expect(disabledItem).not.toBeFocused();
});

test('should show the focus ring on items focused from the keyboard', async ({ mount, page }) => {
    await mount(
        <DropdownCheckboxFixture initialChecked onCheckedChange={sinon.spy()} onDisabledCheckedChange={sinon.spy()} />,
    );
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    const itemOne = page.getByRole('menuitemcheckbox', { name: 'Item 1', exact: true });
    const itemTwo = page.getByRole('menuitemcheckbox', { name: 'Item 2', exact: true });
    await expect(itemOne).toBeFocused();
    await expect(itemOne).toHaveAttribute('data-show-focus-ring', 'true');
    await expect(itemOne).not.toHaveCSS('box-shadow', 'none');
    await page.keyboard.press('ArrowDown');
    await expect(itemTwo).toBeFocused();
    await expect(itemTwo).toHaveAttribute('data-show-focus-ring', 'true');
    await expect(itemTwo).not.toHaveCSS('box-shadow', 'none');
});

test('should leave the focus ring off for an item under the pointer', async ({ mount, page }) => {
    await mount(
        <DropdownCheckboxFixture initialChecked onCheckedChange={sinon.spy()} onDisabledCheckedChange={sinon.spy()} />,
    );
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    const itemTwo = page.getByRole('menuitemcheckbox', { name: 'Item 2', exact: true });
    await itemTwo.hover();
    await expect(itemTwo).toBeFocused();
    await expect(itemTwo).toHaveAttribute('data-show-focus-ring', 'false');
    await expect(itemTwo).toHaveCSS('box-shadow', 'none');
});

test('should follow a checked value changed from outside the component', async ({ mount, page }) => {
    const component = await mount(renderOpenCheckboxMenu(true));
    const itemOne = page.getByRole('menuitemcheckbox', { name: 'Item 1', exact: true });
    await expect(itemOne).toHaveAttribute('aria-checked', 'true');
    await expect(itemOne.locator('svg')).toBeVisible();
    await component.update(renderOpenCheckboxMenu(false));
    await expect(itemOne).toHaveAttribute('aria-checked', 'false');
    await expect(itemOne.locator('svg')).toHaveCount(0);
});

test('should work alone in the content without a group', async ({ mount, page }) => {
    const onCheckedChange = sinon.spy();
    await mount(
        <Dropdown.Root>
            <Dropdown.Trigger>
                <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
            </Dropdown.Trigger>
            <Dropdown.Content>
                <Dropdown.CheckboxItem checked onCheckedChange={onCheckedChange}>
                    Item 1
                </Dropdown.CheckboxItem>
            </Dropdown.Content>
        </Dropdown.Root>,
    );
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    const itemOne = page.getByRole('menuitemcheckbox', { name: 'Item 1', exact: true });
    await expect(itemOne).toHaveAttribute('aria-checked', 'true');
    await itemOne.click();
    await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeHidden();
    await expect.poll(() => onCheckedChange.calledOnceWithExactly(false)).toBe(true);
});

test('should name the checkbox group with its heading', async ({ mount, page }) => {
    await mount(
        <DropdownCheckboxFixture initialChecked onCheckedChange={sinon.spy()} onDisabledCheckedChange={sinon.spy()} />,
    );
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('group', { name: 'Group heading', exact: true })).toBeVisible();
});

test('should place the check mark at the inline end of the label in left-to-right', async ({ mount, page }) => {
    await mount(
        <ThemeProvider dir="ltr">
            <Dropdown.Root>
                <Dropdown.Trigger>
                    <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
                </Dropdown.Trigger>
                <Dropdown.Content>
                    <Dropdown.CheckboxItem checked onCheckedChange={() => {}}>
                        Item 1
                    </Dropdown.CheckboxItem>
                </Dropdown.Content>
            </Dropdown.Root>
        </ThemeProvider>,
    );
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    const itemOne = page.getByRole('menuitemcheckbox', { name: 'Item 1', exact: true });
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

test('should place the check mark at the inline end of the label in right-to-left', async ({ mount, page }) => {
    await mount(
        <ThemeProvider dir="rtl">
            <Dropdown.Root>
                <Dropdown.Trigger>
                    <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
                </Dropdown.Trigger>
                <Dropdown.Content>
                    <Dropdown.CheckboxItem checked onCheckedChange={() => {}}>
                        Item 1
                    </Dropdown.CheckboxItem>
                </Dropdown.Content>
            </Dropdown.Root>
        </ThemeProvider>,
    );
    await page.getByTestId(DROPDOWN_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    const itemOne = page.getByRole('menuitemcheckbox', { name: 'Item 1', exact: true });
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
