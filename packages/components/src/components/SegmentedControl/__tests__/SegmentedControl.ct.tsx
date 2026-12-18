/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import sinon from 'sinon';

import { resolveToken } from '#/testutils/resolveToken';

import { SegmentedControl } from '../SegmentedControl';

const SEGMENTED_CONTROL_TEST_ID = 'test-segmented-controls';

test('should render with default value', async ({ mount }) => {
    const component = await mount(
        <SegmentedControl.Root data-test-id={SEGMENTED_CONTROL_TEST_ID} defaultValue="second">
            <SegmentedControl.Item value="first">First</SegmentedControl.Item>
            <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
            <SegmentedControl.Item value="third">Third</SegmentedControl.Item>
        </SegmentedControl.Root>,
    );

    await expect(component.getByRole('radio').locator('nth=1')).toHaveAttribute('aria-checked', 'true');
});

test('defaults to the medium size', async ({ mount }) => {
    const component = await mount(
        <SegmentedControl.Root data-test-id={SEGMENTED_CONTROL_TEST_ID} defaultValue="first" aria-label="Size">
            <SegmentedControl.Item value="first">First</SegmentedControl.Item>
            <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
        </SegmentedControl.Root>,
    );
    const root = component.getByTestId(SEGMENTED_CONTROL_TEST_ID);

    await expect(root).toHaveAttribute('data-size', 'medium');
    await expect(root).toHaveCSS('height', '36px');
});

test('small size is 24px with 12px text and 8px padding', async ({ mount }) => {
    const component = await mount(
        <SegmentedControl.Root
            data-test-id={SEGMENTED_CONTROL_TEST_ID}
            defaultValue="first"
            size="small"
            aria-label="Size"
        >
            <SegmentedControl.Item value="first">First</SegmentedControl.Item>
            <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
        </SegmentedControl.Root>,
    );
    const root = component.getByTestId(SEGMENTED_CONTROL_TEST_ID);
    const label = component.getByRole('radio', { name: 'Second' }).locator('span').nth(1);

    await expect(root).toHaveAttribute('data-size', 'small');
    await expect(root).toHaveCSS('height', '24px');
    await expect(label).toHaveCSS('font-size', '12px');
    await expect(label).toHaveCSS('padding-inline-start', '8px');
    await expect(label.locator('span').nth(1)).toHaveCSS('gap', '4px');
});

test('should render with custom value', async ({ mount }) => {
    const component = await mount(
        <SegmentedControl.Root data-test-id={SEGMENTED_CONTROL_TEST_ID} defaultValue="first" value="second">
            <SegmentedControl.Item value="first">First</SegmentedControl.Item>
            <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
            <SegmentedControl.Item value="third">Third</SegmentedControl.Item>
        </SegmentedControl.Root>,
    );

    await expect(component.getByRole('radio').locator('nth=1')).toHaveAttribute('aria-checked', 'true');
});

test('should render with `disabled` state', async ({ mount }) => {
    const component = await mount(
        <SegmentedControl.Root data-test-id={SEGMENTED_CONTROL_TEST_ID} defaultValue="first" disabled>
            <SegmentedControl.Item value="first">First</SegmentedControl.Item>
            <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
            <SegmentedControl.Item value="third">Third</SegmentedControl.Item>
        </SegmentedControl.Root>,
    );

    await expect(component.getByRole('radio').locator('nth=0')).toBeDisabled();
    await expect(component.getByRole('radio').locator('nth=1')).toBeDisabled();
    await expect(component.getByRole('radio').locator('nth=2')).toBeDisabled();
});

test('should call `onValueChange` callback', async ({ mount }) => {
    const onValueChange = sinon.spy();

    const component = await mount(
        <SegmentedControl.Root
            data-test-id={SEGMENTED_CONTROL_TEST_ID}
            defaultValue="first"
            onValueChange={onValueChange}
        >
            <SegmentedControl.Item value="first">First</SegmentedControl.Item>
            <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
            <SegmentedControl.Item value="third">Third</SegmentedControl.Item>
        </SegmentedControl.Root>,
    );

    await component.getByRole('radio').locator('nth=1').click();

    expect(onValueChange.calledWith('second')).toBe(true);
});

test('should not call `onValueChange` callback when `disabled`', async ({ mount }) => {
    const onValueChange = sinon.spy();

    const component = await mount(
        <SegmentedControl.Root
            data-test-id={SEGMENTED_CONTROL_TEST_ID}
            defaultValue="first"
            onValueChange={onValueChange}
            disabled
        >
            <SegmentedControl.Item value="first">First</SegmentedControl.Item>
            <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
            <SegmentedControl.Item value="third">Third</SegmentedControl.Item>
        </SegmentedControl.Root>,
    );

    await component.getByRole('radio').locator('nth=1').click({ force: true }); // `force: true` as the radio button is disabled

    expect(onValueChange.called).toBe(false);
});

test('should navigate with keyboard', async ({ mount }) => {
    const component = await mount(
        <SegmentedControl.Root data-test-id={SEGMENTED_CONTROL_TEST_ID} defaultValue="first">
            <SegmentedControl.Item value="first">First</SegmentedControl.Item>
            <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
            <SegmentedControl.Item value="third">Third</SegmentedControl.Item>
        </SegmentedControl.Root>,
    );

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
    const component = await mount(
        <div style={{ width: '550px' }}>
            <SegmentedControl.Root data-test-id={SEGMENTED_CONTROL_TEST_ID} defaultValue="second" hugWidth={false}>
                <SegmentedControl.Item value="first">First</SegmentedControl.Item>
                <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
                <SegmentedControl.Item value="third">Third</SegmentedControl.Item>
            </SegmentedControl.Root>
        </div>,
    );

    const boundingBox = await component.getByTestId(SEGMENTED_CONTROL_TEST_ID).boundingBox();
    expect(boundingBox?.width).toBe(550);
});

test('should name the group with `aria-label`', async ({ mount }) => {
    const component = await mount(
        <SegmentedControl.Root
            data-test-id={SEGMENTED_CONTROL_TEST_ID}
            defaultValue="first"
            aria-label="Text alignment"
        >
            <SegmentedControl.Item value="first">First</SegmentedControl.Item>
            <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
        </SegmentedControl.Root>,
    );

    await expect(component.getByRole('radiogroup')).toHaveAccessibleName('Text alignment');
});

test('should name the group with `aria-labelledby`', async ({ mount }) => {
    const component = await mount(
        <div>
            <span id="alignment-label">Text alignment</span>

            <SegmentedControl.Root
                data-test-id={SEGMENTED_CONTROL_TEST_ID}
                defaultValue="first"
                aria-labelledby="alignment-label"
            >
                <SegmentedControl.Item value="first">First</SegmentedControl.Item>
                <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
            </SegmentedControl.Root>
        </div>,
    );

    await expect(component.getByRole('radiogroup')).toHaveAccessibleName('Text alignment');
});

test('should describe the group with `aria-describedby`', async ({ mount }) => {
    const component = await mount(
        <div>
            <SegmentedControl.Root
                data-test-id={SEGMENTED_CONTROL_TEST_ID}
                defaultValue="first"
                aria-label="Text alignment"
                aria-describedby="alignment-hint"
            >
                <SegmentedControl.Item value="first">First</SegmentedControl.Item>
                <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
            </SegmentedControl.Root>

            <span id="alignment-hint">Applies to the whole paragraph</span>
        </div>,
    );

    await expect(component.getByRole('radiogroup')).toHaveAccessibleDescription('Applies to the whole paragraph');
});

test('should forward `id` to the group', async ({ mount }) => {
    const component = await mount(
        <SegmentedControl.Root
            data-test-id={SEGMENTED_CONTROL_TEST_ID}
            defaultValue="first"
            id="alignment-control"
            aria-label="Text alignment"
        >
            <SegmentedControl.Item value="first">First</SegmentedControl.Item>
            <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
        </SegmentedControl.Root>,
    );

    await expect(component.getByTestId(SEGMENTED_CONTROL_TEST_ID)).toHaveAttribute('id', 'alignment-control');
});

test('should work with enum values', async ({ mount }) => {
    // Define an enum for testing generic type functionality
    const enum TabOptions {
        First = 'first',
        Second = 'second',
        Third = 'third',
    }

    const onValueChange = sinon.spy();

    const component = await mount(
        <SegmentedControl.Root<TabOptions>
            data-test-id={SEGMENTED_CONTROL_TEST_ID}
            defaultValue={TabOptions.First}
            onValueChange={onValueChange}
        >
            <SegmentedControl.Item value={TabOptions.First}>First</SegmentedControl.Item>
            <SegmentedControl.Item value={TabOptions.Second}>Second</SegmentedControl.Item>
            <SegmentedControl.Item value={TabOptions.Third}>Third</SegmentedControl.Item>
        </SegmentedControl.Root>,
    );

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

test('should name each item by its content once', async ({ mount }) => {
    const component = await mount(
        <SegmentedControl.Root data-test-id={SEGMENTED_CONTROL_TEST_ID} defaultValue="first" aria-label="View">
            <SegmentedControl.Item value="first">First</SegmentedControl.Item>
            <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
        </SegmentedControl.Root>,
    );

    await expect(component.getByRole('radio').nth(0)).toHaveAccessibleName('First');
    await expect(component.getByRole('radio').nth(1)).toHaveAccessibleName('Second');
});

test('keeps 16px item padding on a narrow viewport', async ({ mount, page }) => {
    await page.setViewportSize({ width: 400, height: 800 });
    const component = await mount(
        <SegmentedControl.Root data-test-id={SEGMENTED_CONTROL_TEST_ID} defaultValue="first">
            <SegmentedControl.Item value="first">First</SegmentedControl.Item>
            <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
        </SegmentedControl.Root>,
    );
    const label = component.getByRole('radio', { name: 'Second' }).locator('span').nth(1);

    await expect(label).toHaveCSS('padding-inline-start', '16px');
});

test('inactive item uses the secondary color', async ({ mount }) => {
    const component = await mount(
        <SegmentedControl.Root data-test-id={SEGMENTED_CONTROL_TEST_ID} defaultValue="first">
            <SegmentedControl.Item value="first">First</SegmentedControl.Item>
            <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
        </SegmentedControl.Root>,
    );
    const label = component.getByRole('radio', { name: 'Second' }).locator('span[aria-hidden="true"]');

    await expect(label).toHaveCSS('color', await resolveToken(label, '--color-secondary-default'));
});
