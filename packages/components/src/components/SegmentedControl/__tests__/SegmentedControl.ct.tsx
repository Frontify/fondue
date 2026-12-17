/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';
import sinon from 'sinon';

import {
    type CallOnValueChangeCallback,
    type NotCallOnValueChangeCallbackWhenDisabled,
    type WorkWithEnumValues,
} from './SegmentedControl.ct.fixtures';

const SEGMENTED_CONTROL_TEST_ID = 'test-segmented-controls';

// Define an enum for testing generic type functionality
const enum TabOptions {
    First = 'first',
    Second = 'second',
    Third = 'third',
}

test('should render with default value', async ({ mount }) => {
    const component = await mount('SegmentedControl/DefaultValue');

    await expect(component.getByRole('radio').locator('nth=1')).toHaveAttribute('aria-checked', 'true');
});

test('defaults to the medium size', async ({ mount }) => {
    const component = await mount('SegmentedControl/DefaultsToTheMediumSize');
    const root = component.getByTestId(SEGMENTED_CONTROL_TEST_ID);

    await expect(root).toHaveAttribute('data-size', 'medium');
    await expect(root).toHaveCSS('height', '36px');
});

test('small size is 24px with 12px text and 8px padding', async ({ mount }) => {
    const component = await mount('SegmentedControl/SmallSizeIs24pxWith12pxText');
    const root = component.getByTestId(SEGMENTED_CONTROL_TEST_ID);
    const label = component.getByRole('radio', { name: 'Second' }).locator('span').nth(1);

    await expect(root).toHaveAttribute('data-size', 'small');
    await expect(root).toHaveCSS('height', '24px');
    await expect(label).toHaveCSS('font-size', '12px');
    await expect(label).toHaveCSS('padding-inline-start', '8px');
    await expect(label.locator('span').nth(1)).toHaveCSS('gap', '4px');
});

test('should render with custom value', async ({ mount }) => {
    const component = await mount('SegmentedControl/CustomValue');

    await expect(component.getByRole('radio').locator('nth=1')).toHaveAttribute('aria-checked', 'true');
});

test('should render with `disabled` state', async ({ mount }) => {
    const component = await mount('SegmentedControl/DisabledState');

    await expect(component.getByRole('radio').locator('nth=0')).toBeDisabled();
    await expect(component.getByRole('radio').locator('nth=1')).toBeDisabled();
    await expect(component.getByRole('radio').locator('nth=2')).toBeDisabled();
});

test('should call `onValueChange` callback', async ({ mount }) => {
    const onValueChange = sinon.spy();

    const component = await mount<typeof CallOnValueChangeCallback>('SegmentedControl/CallOnValueChangeCallback', {
        onValueChange,
    });

    await component.getByRole('radio').locator('nth=1').click();

    expect(onValueChange.calledWith('second')).toBe(true);
});

test('should not call `onValueChange` callback when `disabled`', async ({ mount }) => {
    const onValueChange = sinon.spy();

    const component = await mount<typeof NotCallOnValueChangeCallbackWhenDisabled>(
        'SegmentedControl/NotCallOnValueChangeCallbackWhenDisabled',
        { onValueChange },
    );

    await component.getByRole('radio').locator('nth=1').click({ force: true }); // `force: true` as the radio button is disabled

    expect(onValueChange.called).toBe(false);
});

test('should navigate with keyboard', async ({ mount }) => {
    const component = await mount('SegmentedControl/NavigateWithKeyboard');

    await component.getByRole('radio').locator('nth=1').focus();

    await component.getByRole('radio').locator('nth=1').press('ArrowRight');
    await expect(component.getByRole('radio').locator('nth=2')).toBeFocused();

    await component.getByRole('radio').locator('nth=2').press('ArrowLeft');
    await expect(component.getByRole('radio').locator('nth=1')).toBeFocused();

    await component.getByRole('radio').locator('nth=1').press('ArrowDown');
    await expect(component.getByRole('radio').locator('nth=2')).toBeFocused();

    await component.getByRole('radio').locator('nth=2').press('ArrowUp');
    await expect(component.getByRole('radio').locator('nth=1')).toBeFocused();

    await component.getByRole('radio').locator('nth=1').press('Home');
    await expect(component.getByRole('radio').locator('nth=0')).toBeFocused();

    await component.getByRole('radio').locator('nth=0').press('End');
    await expect(component.getByRole('radio').locator('nth=2')).toBeFocused();
});

test('should render full width', async ({ mount }) => {
    const component = await mount('SegmentedControl/FullWidth');

    const boundingBox = await component.getByTestId(SEGMENTED_CONTROL_TEST_ID).boundingBox();
    expect(boundingBox?.width).toBe(550);
});

test('should name the group with `aria-label`', async ({ mount }) => {
    const component = await mount('SegmentedControl/NameTheGroupWithAriaLabel');

    await expect(component.getByRole('radiogroup')).toHaveAccessibleName('Text alignment');
});

test('should name the group with `aria-labelledby`', async ({ mount }) => {
    const component = await mount('SegmentedControl/NameTheGroupWithAriaLabelledby');

    await expect(component.getByRole('radiogroup')).toHaveAccessibleName('Text alignment');
});

test('should describe the group with `aria-describedby`', async ({ mount }) => {
    const component = await mount('SegmentedControl/DescribeTheGroupWithAriaDescribedby');

    await expect(component.getByRole('radiogroup')).toHaveAccessibleDescription('Applies to the whole paragraph');
});

test('should forward `id` to the group', async ({ mount }) => {
    const component = await mount('SegmentedControl/ForwardIdToTheGroup');

    await expect(component.getByTestId(SEGMENTED_CONTROL_TEST_ID)).toHaveAttribute('id', 'alignment-control');
});

test('should work with enum values', async ({ mount }) => {
    const onValueChange = sinon.spy();

    const component = await mount<typeof WorkWithEnumValues>('SegmentedControl/WorkWithEnumValues', { onValueChange });

    // Check initial state
    await expect(component.getByRole('radio').locator('nth=0')).toHaveAttribute('aria-checked', 'true');

    // Click second option
    await component.getByRole('radio').locator('nth=1').click();

    // Verify callback was called with the enum value
    expect(onValueChange.calledOnce).toBe(true);
    expect(onValueChange.firstCall.args[0]).toBe(TabOptions.Second);

    // Check the UI updates correctly
    await expect(component.getByRole('radio').locator('nth=1')).toHaveAttribute('aria-checked', 'true');
});
