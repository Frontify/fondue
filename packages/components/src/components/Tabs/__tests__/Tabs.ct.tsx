/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';

import { resolveToken } from '#/testutils/resolveToken';

import { Tabs } from '../Tabs';

import { ControlledTabs } from './ControlledTabs';

const TABS_ROOT_TEST_ID = 'test-tabs-root';
const FIRST_TAB_TRIGGER_TEST_ID = 'test-first-tab-trigger';
const FIRST_TAB_CONTENT_TEST_ID = 'test-first-tab-content';
const SECOND_TAB_TRIGGER_TEST_ID = 'test-second-tab-trigger';
const SECOND_TAB_CONTENT_TEST_ID = 'test-second-tab-content';
const THIRD_TAB_TRIGGER_TEST_ID = 'test-third-tab-trigger';
const THIRD_TAB_CONTENT_TEST_ID = 'test-third-tab-content';
const ACTIVE_TAB_INDICATOR_TEST_ID = 'active-tab-indicator';

const DROPDOWN_TRIGGER_TEST_ID = 'overflow-items-dropdown-trigger';
const DROPDOWN_CONTENT_TEST_ID = 'overflow-items-dropdown-content';

test('should render with first tab active', async ({ mount }) => {
    const wrapper = await mount(
        <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
            <Tabs.Tab value="first">
                <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
            </Tabs.Tab>
            <Tabs.Tab value="second">
                <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>Second Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
            </Tabs.Tab>
        </Tabs.Root>,
    );
    const component = wrapper.getByTestId(TABS_ROOT_TEST_ID);

    await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toBeVisible();
    await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).toBeVisible();
    await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).toBeVisible();
    await expect(component.getByTestId(SECOND_TAB_CONTENT_TEST_ID)).not.toBeVisible();
    await expect(component.getByTestId(ACTIVE_TAB_INDICATOR_TEST_ID)).toBeVisible();
});

test('should rerender when the trigger content changes', async ({ mount }) => {
    const wrapper = await mount(
        <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
            <Tabs.Tab value="first">
                <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
            </Tabs.Tab>
            <Tabs.Tab value="second">
                <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>Second Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
            </Tabs.Tab>
        </Tabs.Root>,
    );
    const component = wrapper.getByTestId(TABS_ROOT_TEST_ID);
    const firstTrigger = component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID);
    await expect(firstTrigger).toContainText('First Tab');
    await expect(firstTrigger).not.toContainText('Swapped Tab');

    await wrapper.update(
        <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
            <Tabs.Tab value="first">
                <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>Swapped Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
            </Tabs.Tab>
            <Tabs.Tab value="second">
                <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>Second Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
            </Tabs.Tab>
        </Tabs.Root>,
    );
    await expect(firstTrigger).not.toContainText('First Tab');
    await expect(firstTrigger).toContainText('Swapped Tab');
});

test('should render with default tab active', async ({ mount }) => {
    const wrapper = await mount(
        <Tabs.Root data-test-id={TABS_ROOT_TEST_ID} defaultActiveTab="second">
            <Tabs.Tab value="first">
                <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
            </Tabs.Tab>
            <Tabs.Tab value="second">
                <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>Second Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
            </Tabs.Tab>
        </Tabs.Root>,
    );
    const component = wrapper.getByTestId(TABS_ROOT_TEST_ID);

    await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toBeVisible();
    await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).toBeVisible();
    await expect(component.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).not.toBeVisible();
    await expect(component.getByTestId(SECOND_TAB_CONTENT_TEST_ID)).toBeVisible();
});

test('should render indicator under active tab', async ({ mount, page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const wrapper = await mount(
        <Tabs.Root data-test-id={TABS_ROOT_TEST_ID} defaultActiveTab="second">
            <Tabs.Tab value="first">
                <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
            </Tabs.Tab>
            <Tabs.Tab value="second">
                <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>Second Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
            </Tabs.Tab>
        </Tabs.Root>,
    );
    const component = wrapper.getByTestId(TABS_ROOT_TEST_ID);

    await expect(component.getByTestId(SECOND_TAB_CONTENT_TEST_ID)).toBeVisible();
    await expect(component.getByTestId(SECOND_TAB_CONTENT_TEST_ID)).toHaveAttribute('data-state', 'active');
    const indicator = component.getByTestId(ACTIVE_TAB_INDICATOR_TEST_ID);
    await expect(indicator).toBeVisible();

    // Get the positions
    const trigger = component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID);
    const triggerBox = await trigger.boundingBox();
    const indicatorBox = await indicator.boundingBox();

    // Ensure we have valid measurements
    expect(triggerBox).toBeTruthy();
    expect(indicatorBox).toBeTruthy();

    if (triggerBox && indicatorBox) {
        // Compare the center positions rather than exact x coordinates
        const triggerCenter = triggerBox.x + triggerBox.width / 2;
        const indicatorCenter = indicatorBox.x + indicatorBox.width / 2;

        // Allow for small differences in position because of scaling (1px margin of error)
        const tolerance = 1;
        const difference = Math.abs(triggerCenter - indicatorCenter);

        expect(difference).toBeLessThanOrEqual(tolerance);
    }
});

test('should allow switching tabs with mouse', async ({ mount }) => {
    const wrapper = await mount(
        <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
            <Tabs.Tab value="first">
                <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
            </Tabs.Tab>
            <Tabs.Tab value="second">
                <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>Second Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
            </Tabs.Tab>
        </Tabs.Root>,
    );
    const component = wrapper.getByTestId(TABS_ROOT_TEST_ID);

    await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toBeVisible();
    await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).toBeVisible();
    await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).toBeVisible();
    await expect(component.getByTestId(SECOND_TAB_CONTENT_TEST_ID)).not.toBeVisible();

    await component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID).click();

    await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).not.toBeVisible();
    await expect(component.getByTestId(SECOND_TAB_CONTENT_TEST_ID)).toBeVisible();
});

test('should allow switching tabs with keyboard', async ({ mount }) => {
    const wrapper = await mount(
        <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
            <Tabs.Tab value="first">
                <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
            </Tabs.Tab>
            <Tabs.Tab value="second">
                <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>Second Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
            </Tabs.Tab>
        </Tabs.Root>,
    );
    const component = wrapper.getByTestId(TABS_ROOT_TEST_ID);

    await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toBeVisible();
    await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).toBeVisible();
    await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).toBeVisible();
    await expect(component.getByTestId(SECOND_TAB_CONTENT_TEST_ID)).not.toBeVisible();

    await component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID).focus();
    await component.press('ArrowRight');

    await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).not.toBeVisible();
    await expect(component.getByTestId(SECOND_TAB_CONTENT_TEST_ID)).toBeVisible();
});

test('should not allow disabled tab to be selected', async ({ mount }) => {
    const wrapper = await mount(
        <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
            <Tabs.Tab value="first">
                <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
            </Tabs.Tab>
            <Tabs.Tab value="second" disabled>
                <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>Second Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
            </Tabs.Tab>
            <Tabs.Tab value="third">
                <Tabs.Trigger data-test-id={THIRD_TAB_TRIGGER_TEST_ID}>Third Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={THIRD_TAB_CONTENT_TEST_ID}>Third Content</Tabs.Content>
            </Tabs.Tab>
        </Tabs.Root>,
    );
    const component = wrapper.getByTestId(TABS_ROOT_TEST_ID);

    await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toBeVisible();
    await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).toBeVisible();
    await expect(component.getByTestId(THIRD_TAB_TRIGGER_TEST_ID)).toBeVisible();
    await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(THIRD_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).toBeVisible();
    await expect(component.getByTestId(SECOND_TAB_CONTENT_TEST_ID)).not.toBeVisible();
    await expect(component.getByTestId(THIRD_TAB_CONTENT_TEST_ID)).not.toBeVisible();

    await component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID).focus();
    await component.press('ArrowRight');

    await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(THIRD_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).not.toBeVisible();
    await expect(component.getByTestId(SECOND_TAB_CONTENT_TEST_ID)).not.toBeVisible();
    await expect(component.getByTestId(THIRD_TAB_CONTENT_TEST_ID)).toBeVisible();
});

test('should update the disabled state after the initial render', async ({ mount }) => {
    const wrapper = await mount(
        <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
            <Tabs.Tab value="first">
                <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
            </Tabs.Tab>
            <Tabs.Tab value="second">
                <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>Second Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
            </Tabs.Tab>
        </Tabs.Root>,
    );
    const component = wrapper.getByTestId(TABS_ROOT_TEST_ID);

    await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).not.toBeDisabled();

    await wrapper.update(
        <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
            <Tabs.Tab value="first">
                <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
            </Tabs.Tab>
            <Tabs.Tab value="second" disabled>
                <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>Second Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
            </Tabs.Tab>
        </Tabs.Root>,
    );

    await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).toBeDisabled();

    await component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID).click({ force: true });

    await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(SECOND_TAB_CONTENT_TEST_ID)).not.toBeVisible();

    await wrapper.update(
        <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
            <Tabs.Tab value="first">
                <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
            </Tabs.Tab>
            <Tabs.Tab value="second">
                <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>Second Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
            </Tabs.Tab>
        </Tabs.Root>,
    );

    await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).not.toBeDisabled();

    await component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID).click();

    await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(SECOND_TAB_CONTENT_TEST_ID)).toBeVisible();
});

test('should allow looping when switching tabs with keyboard', async ({ mount, page }) => {
    const wrapper = await mount(
        <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
            <Tabs.Tab value="first">
                <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
            </Tabs.Tab>
            <Tabs.Tab value="second">
                <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>Second Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
            </Tabs.Tab>
        </Tabs.Root>,
    );
    const component = wrapper.getByTestId(TABS_ROOT_TEST_ID);

    await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toBeVisible();
    await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).toBeVisible();
    await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).toBeVisible();
    await expect(component.getByTestId(SECOND_TAB_CONTENT_TEST_ID)).not.toBeVisible();
    await expect(component.getByTestId(ACTIVE_TAB_INDICATOR_TEST_ID)).toBeVisible();

    await component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID).focus();
    await component.press('ArrowRight');

    await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).not.toBeVisible();
    await expect(component.getByTestId(SECOND_TAB_CONTENT_TEST_ID)).toBeVisible();

    await page.keyboard.press('ArrowRight');

    await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).toBeVisible();
    await expect(component.getByTestId(SECOND_TAB_CONTENT_TEST_ID)).not.toBeVisible();
});

test('should move indicator on tab change', async ({ mount, page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const wrapper = await mount(
        <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
            <Tabs.Tab value="first">
                <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
            </Tabs.Tab>
            <Tabs.Tab value="second">
                <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>Second Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
            </Tabs.Tab>
        </Tabs.Root>,
    );
    const component = wrapper.getByTestId(TABS_ROOT_TEST_ID);

    await expect(component.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).toBeVisible();
    await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).toBeVisible();
    await expect(component.getByTestId(SECOND_TAB_CONTENT_TEST_ID)).not.toBeVisible();
    await expect(component.getByTestId(ACTIVE_TAB_INDICATOR_TEST_ID)).toBeVisible();

    // Get the positions
    const firstTrigger = component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID);
    const firstTriggerBox = await firstTrigger.boundingBox();
    const secondTrigger = component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID);
    const secondTriggerBox = await secondTrigger.boundingBox();
    let indicatorBox = await component.getByTestId(ACTIVE_TAB_INDICATOR_TEST_ID).boundingBox();

    // Ensure we have valid measurements
    expect(firstTriggerBox).toBeTruthy();
    expect(secondTriggerBox).toBeTruthy();
    expect(indicatorBox).toBeTruthy();

    if (!firstTriggerBox || !secondTriggerBox || !indicatorBox) {
        throw new Error('Bounding boxes are undefined');
    }

    // Compare the center positions rather than exact x coordinates
    const firstTriggerCenter = firstTriggerBox.x + firstTriggerBox.width / 2;
    const secondTriggerCenter = secondTriggerBox.x + secondTriggerBox.width / 2;
    let indicatorCenter = indicatorBox.x + indicatorBox.width / 2;

    // Allow for small differences in position because of scaling (1px margin of error)
    const tolerance = 2;

    expect(Math.abs(firstTriggerCenter - indicatorCenter)).toBeLessThanOrEqual(tolerance);

    await component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID).focus();
    await component.press('ArrowRight');

    await page.waitForTimeout(500);
    indicatorBox = await component.getByTestId(ACTIVE_TAB_INDICATOR_TEST_ID).boundingBox();

    if (!firstTriggerBox || !secondTriggerBox || !indicatorBox) {
        throw new Error('Bounding boxes are undefined');
    }

    indicatorCenter = indicatorBox.x + indicatorBox.width / 2;
    expect(Math.abs(secondTriggerCenter - indicatorCenter)).toBeLessThanOrEqual(tolerance);
});

test('large pills are 32px inside a 48px row', async ({ mount }) => {
    const wrapper = await mount(
        <Tabs.Root variant="pill" size="large">
            <Tabs.Tab value="first">
                <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
            </Tabs.Tab>
        </Tabs.Root>,
    );

    await expect(wrapper.locator('[data-size="large"]')).toHaveCSS('height', '48px');
    await expect(wrapper.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toHaveCSS('height', '32px');
});

const PILL_TRIGGER_HEIGHTS = { default: '28px', large: '32px' } as const;

for (const size of ['default', 'large'] as const) {
    test(`${size} pill trigger is vertically centred in its row`, async ({ mount }) => {
        const wrapper = await mount(
            <Tabs.Root variant="pill" size={size}>
                <Tabs.Tab value="first">
                    <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
                    <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
                </Tabs.Tab>
            </Tabs.Root>,
        );
        const trigger = wrapper.getByTestId(FIRST_TAB_TRIGGER_TEST_ID);
        const triggerBox = await trigger.boundingBox();
        const rowBox = await wrapper.locator(`[data-size="${size}"]`).boundingBox();

        await expect(trigger).toHaveCSS('height', PILL_TRIGGER_HEIGHTS[size]);

        if (!triggerBox || !rowBox) {
            throw new Error('Bounding boxes are undefined');
        }

        const triggerCenter = triggerBox.y + triggerBox.height / 2;
        const rowCenter = rowBox.y + rowBox.height / 2;
        expect(Math.abs(triggerCenter - rowCenter)).toBeLessThanOrEqual(1);
    });
}

test('pill tabs with a divider pad the trigger list by 12px on the sides', async ({ mount }) => {
    const wrapper = await mount(
        <Tabs.Root variant="pill" withDivider>
            <Tabs.Tab value="first">
                <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
            </Tabs.Tab>
        </Tabs.Root>,
    );

    await expect(wrapper.locator('[data-size]')).toHaveCSS('padding', '0px 12px');
});

test('pill trigger text color on hover', async ({ mount }) => {
    const wrapper = await mount(
        <Tabs.Root variant="pill">
            <Tabs.Tab value="first">
                <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
            </Tabs.Tab>
            <Tabs.Tab value="second">
                <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>Second Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
            </Tabs.Tab>
        </Tabs.Root>,
    );
    const inactiveTrigger = wrapper.getByTestId(SECOND_TAB_TRIGGER_TEST_ID);

    await inactiveTrigger.hover();

    await expect(inactiveTrigger).toHaveCSS(
        'color',
        await resolveToken(inactiveTrigger, '--color-container-secondary-on-secondary-container'),
    );
    await expect(inactiveTrigger).toHaveCSS(
        'background-color',
        await resolveToken(inactiveTrigger, '--color-container-secondary-hover'),
    );
});

test('active indicator is 2px tall and square', async ({ mount }) => {
    const wrapper = await mount(
        <Tabs.Root>
            <Tabs.Tab value="first">
                <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
            </Tabs.Tab>
        </Tabs.Root>,
    );
    const indicator = wrapper.getByTestId(ACTIVE_TAB_INDICATOR_TEST_ID);

    await expect(indicator).toHaveCSS('height', '2px');
    await expect(indicator).toHaveCSS('border-top-left-radius', '0px');
    await expect(indicator).toHaveCSS('border-top-right-radius', '0px');
});

test('should render no padding', async ({ mount, page }) => {
    await mount(
        <Tabs.Root padding="none">
            <Tabs.Tab value="first">
                <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
            </Tabs.Tab>
        </Tabs.Root>,
    );
    await expect(page.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).toHaveCSS('padding', '0px');
});

test('should render tight padding', async ({ mount, page }) => {
    await mount(
        <Tabs.Root padding="tight">
            <Tabs.Tab value="first">
                <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
            </Tabs.Tab>
        </Tabs.Root>,
    );

    await expect(page.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).toHaveCSS('padding', '8px');
});

test('should render compact padding', async ({ mount, page }) => {
    await mount(
        <Tabs.Root padding="compact">
            <Tabs.Tab value="first">
                <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
            </Tabs.Tab>
        </Tabs.Root>,
    );
    await expect(page.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).toHaveCSS('padding', '12px');
});

test('should render comfortable padding', async ({ mount, page }) => {
    await mount(
        <Tabs.Root padding="comfortable">
            <Tabs.Tab value="first">
                <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
            </Tabs.Tab>
        </Tabs.Root>,
    );
    await expect(page.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).toHaveCSS('padding', '16px');
});

test('should render spacious padding', async ({ mount, page }) => {
    await mount(
        <Tabs.Root padding="spacious">
            <Tabs.Tab value="first">
                <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
                <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
            </Tabs.Tab>
        </Tabs.Root>,
    );
    await expect(page.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).toHaveCSS('padding', '24px');
});

test.describe('small viewports', () => {
    test.use({ viewport: { width: 400, height: 800 } });

    test('should render overflowing tabs', async ({ mount }) => {
        const wrapper = await mount(
            <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
                <Tabs.Tab value="first">
                    <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab with long test after</Tabs.Trigger>
                    <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
                </Tabs.Tab>
                <Tabs.Tab value="second" disabled>
                    <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>
                        Second Tab with long test after
                    </Tabs.Trigger>
                    <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
                </Tabs.Tab>
                <Tabs.Tab value="third">
                    <Tabs.Trigger data-test-id={THIRD_TAB_TRIGGER_TEST_ID}>Third Tab with long test after</Tabs.Trigger>
                    <Tabs.Content data-test-id={THIRD_TAB_CONTENT_TEST_ID}>Third Content</Tabs.Content>
                </Tabs.Tab>
            </Tabs.Root>,
        );
        const component = wrapper.getByTestId(TABS_ROOT_TEST_ID);

        await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toBeVisible();
        await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).toBeVisible();
        await expect(component.getByTestId(THIRD_TAB_TRIGGER_TEST_ID)).not.toBeInViewport();
        await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');
        await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
        await expect(component.getByTestId(THIRD_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
        await expect(component.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).toBeVisible();
        await expect(component.getByTestId(SECOND_TAB_CONTENT_TEST_ID)).not.toBeVisible();
        await expect(component.getByTestId(THIRD_TAB_CONTENT_TEST_ID)).not.toBeVisible();
    });

    test('should show overflowing tabs on select', async ({ mount, page }) => {
        const wrapper = await mount(
            <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
                <Tabs.Tab value="first">
                    <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab with long test after</Tabs.Trigger>
                    <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
                </Tabs.Tab>
                <Tabs.Tab value="second">
                    <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>
                        Second Tab with long test after
                    </Tabs.Trigger>
                    <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
                </Tabs.Tab>
                <Tabs.Tab value="third">
                    <Tabs.Trigger data-test-id={THIRD_TAB_TRIGGER_TEST_ID}>Third Tab with long test after</Tabs.Trigger>
                    <Tabs.Content data-test-id={THIRD_TAB_CONTENT_TEST_ID}>Third Content</Tabs.Content>
                </Tabs.Tab>
            </Tabs.Root>,
        );
        const component = wrapper.getByTestId(TABS_ROOT_TEST_ID);

        await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toBeInViewport();
        await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).toBeInViewport();
        await expect(component.getByTestId(THIRD_TAB_TRIGGER_TEST_ID)).not.toBeInViewport();
        await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');
        await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
        await expect(component.getByTestId(THIRD_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
        await expect(component.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).toBeVisible();
        await expect(component.getByTestId(SECOND_TAB_CONTENT_TEST_ID)).not.toBeVisible();
        await expect(component.getByTestId(THIRD_TAB_CONTENT_TEST_ID)).not.toBeVisible();

        await component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID).focus();
        await component.press('ArrowRight');
        await page.waitForTimeout(500);
        await component.press('ArrowRight');
        await page.waitForTimeout(500);

        await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).not.toBeInViewport();
        await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).toBeInViewport();
        await expect(component.getByTestId(THIRD_TAB_TRIGGER_TEST_ID)).toBeInViewport();
        await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
        await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
        await expect(component.getByTestId(THIRD_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');
        await expect(component.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).not.toBeVisible();
        await expect(component.getByTestId(SECOND_TAB_CONTENT_TEST_ID)).not.toBeVisible();
        await expect(component.getByTestId(THIRD_TAB_CONTENT_TEST_ID)).toBeVisible();
    });

    test('should render overflowing tabs in dropdown', async ({ mount, page }) => {
        const FIRST_TAB_TRIGGER_TEXT = 'First Tab with long test after';
        const SECOND_TAB_TRIGGER_TEXT = 'Second Tab with long test after';
        const THIRD_TAB_TRIGGER_TEXT = 'Third Tab with long test after';
        const wrapper = await mount(
            <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
                <Tabs.Tab value="first">
                    <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>{FIRST_TAB_TRIGGER_TEXT}</Tabs.Trigger>
                    <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
                </Tabs.Tab>
                <Tabs.Tab value="second" disabled>
                    <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>{SECOND_TAB_TRIGGER_TEXT}</Tabs.Trigger>
                    <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
                </Tabs.Tab>
                <Tabs.Tab value="third">
                    <Tabs.Trigger data-test-id={THIRD_TAB_TRIGGER_TEST_ID}>{THIRD_TAB_TRIGGER_TEXT}</Tabs.Trigger>
                    <Tabs.Content data-test-id={THIRD_TAB_CONTENT_TEST_ID}>Third Content</Tabs.Content>
                </Tabs.Tab>
            </Tabs.Root>,
        );
        const component = wrapper.getByTestId(TABS_ROOT_TEST_ID);

        await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toBeInViewport();
        await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).toBeInViewport();
        await expect(component.getByTestId(THIRD_TAB_TRIGGER_TEST_ID)).not.toBeInViewport();
        await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');
        await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
        await expect(component.getByTestId(THIRD_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
        await expect(component.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).toBeVisible();
        await expect(component.getByTestId(SECOND_TAB_CONTENT_TEST_ID)).not.toBeVisible();
        await expect(component.getByTestId(THIRD_TAB_CONTENT_TEST_ID)).not.toBeVisible();

        await component.getByTestId(DROPDOWN_TRIGGER_TEST_ID).click();
        const dropdownContent = page.getByTestId(DROPDOWN_CONTENT_TEST_ID);
        await expect(dropdownContent).toBeVisible();
        await expect(dropdownContent.getByText(SECOND_TAB_TRIGGER_TEXT)).toBeVisible();
        await expect(dropdownContent.getByText(SECOND_TAB_TRIGGER_TEXT).locator('..')).toBeDisabled();
        await expect(dropdownContent.getByText(THIRD_TAB_TRIGGER_TEXT)).toBeVisible();
    });

    test('should name the overflow button', async ({ mount }) => {
        const wrapper = await mount(
            <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
                <Tabs.Tab value="first">
                    <Tabs.Trigger>First Tab with long test after</Tabs.Trigger>
                    <Tabs.Content>First Content</Tabs.Content>
                </Tabs.Tab>
                <Tabs.Tab value="second">
                    <Tabs.Trigger>Second Tab with long test after</Tabs.Trigger>
                    <Tabs.Content>Second Content</Tabs.Content>
                </Tabs.Tab>
                <Tabs.Tab value="third">
                    <Tabs.Trigger>Third Tab with long test after</Tabs.Trigger>
                    <Tabs.Content>Third Content</Tabs.Content>
                </Tabs.Tab>
            </Tabs.Root>,
        );

        await expect(wrapper.getByRole('button', { name: 'More tabs' })).toBeVisible();
    });

    test('should update overflowing tabs when scrolled', async ({ mount, page }) => {
        const FIRST_TAB_TRIGGER_TEXT = 'First Tab with long test after';
        const SECOND_TAB_TRIGGER_TEXT = 'Second Tab with long test after';
        const THIRD_TAB_TRIGGER_TEXT = 'Third Tab with long test after';
        const wrapper = await mount(
            <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
                <Tabs.Tab value="first">
                    <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>{FIRST_TAB_TRIGGER_TEXT}</Tabs.Trigger>
                    <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
                </Tabs.Tab>
                <Tabs.Tab value="second" disabled>
                    <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>{SECOND_TAB_TRIGGER_TEXT}</Tabs.Trigger>
                    <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
                </Tabs.Tab>
                <Tabs.Tab value="third">
                    <Tabs.Trigger data-test-id={THIRD_TAB_TRIGGER_TEST_ID}>{THIRD_TAB_TRIGGER_TEXT}</Tabs.Trigger>
                    <Tabs.Content data-test-id={THIRD_TAB_CONTENT_TEST_ID}>Third Content</Tabs.Content>
                </Tabs.Tab>
            </Tabs.Root>,
        );
        const component = wrapper.getByTestId(TABS_ROOT_TEST_ID);

        await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toBeInViewport();
        await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).toBeInViewport();
        await expect(component.getByTestId(THIRD_TAB_TRIGGER_TEST_ID)).not.toBeInViewport();
        await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');
        await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
        await expect(component.getByTestId(THIRD_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
        await expect(component.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).toBeVisible();
        await expect(component.getByTestId(SECOND_TAB_CONTENT_TEST_ID)).not.toBeVisible();
        await expect(component.getByTestId(THIRD_TAB_CONTENT_TEST_ID)).not.toBeVisible();

        await component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID).focus();
        await component.press('ArrowRight');
        await page.waitForTimeout(500);
        await component.press('ArrowRight');
        await page.waitForTimeout(500);

        await component.getByTestId(DROPDOWN_TRIGGER_TEST_ID).click();
        const dropdownContent = page.getByTestId(DROPDOWN_CONTENT_TEST_ID);
        await expect(page.getByTestId(DROPDOWN_CONTENT_TEST_ID)).toBeVisible();
        await expect(dropdownContent.getByText(SECOND_TAB_TRIGGER_TEXT)).toBeVisible();
        await expect(dropdownContent.getByText(SECOND_TAB_TRIGGER_TEXT).locator('..')).toBeDisabled();
        await expect(dropdownContent.getByText(THIRD_TAB_TRIGGER_TEXT)).toBeVisible();
    });

    test('should allow selecting tabs in dropdown', async ({ mount, page }) => {
        const FIRST_TAB_TRIGGER_TEXT = 'First Tab with long test after';
        const SECOND_TAB_TRIGGER_TEXT = 'Second Tab with long test after';
        const THIRD_TAB_TRIGGER_TEXT = 'Third Tab with long test after';
        const wrapper = await mount(
            <Tabs.Root data-test-id={TABS_ROOT_TEST_ID}>
                <Tabs.Tab value="first">
                    <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>{FIRST_TAB_TRIGGER_TEXT}</Tabs.Trigger>
                    <Tabs.Content data-test-id={FIRST_TAB_CONTENT_TEST_ID}>First Content</Tabs.Content>
                </Tabs.Tab>
                <Tabs.Tab value="second" disabled>
                    <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>{SECOND_TAB_TRIGGER_TEXT}</Tabs.Trigger>
                    <Tabs.Content data-test-id={SECOND_TAB_CONTENT_TEST_ID}>Second Content</Tabs.Content>
                </Tabs.Tab>
                <Tabs.Tab value="third">
                    <Tabs.Trigger data-test-id={THIRD_TAB_TRIGGER_TEST_ID}>{THIRD_TAB_TRIGGER_TEXT}</Tabs.Trigger>
                    <Tabs.Content data-test-id={THIRD_TAB_CONTENT_TEST_ID}>Third Content</Tabs.Content>
                </Tabs.Tab>
            </Tabs.Root>,
        );
        const component = wrapper.getByTestId(TABS_ROOT_TEST_ID);

        await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toBeInViewport();
        await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).toBeInViewport();
        await expect(component.getByTestId(THIRD_TAB_TRIGGER_TEST_ID)).not.toBeInViewport();
        await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');
        await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
        await expect(component.getByTestId(THIRD_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
        await expect(component.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).toBeVisible();
        await expect(component.getByTestId(SECOND_TAB_CONTENT_TEST_ID)).not.toBeVisible();
        await expect(component.getByTestId(THIRD_TAB_CONTENT_TEST_ID)).not.toBeVisible();

        await component.getByTestId(DROPDOWN_TRIGGER_TEST_ID).click();
        const dropdownContent = page.getByTestId(DROPDOWN_CONTENT_TEST_ID);
        await expect(dropdownContent).toBeVisible();
        await expect(dropdownContent.getByText(SECOND_TAB_TRIGGER_TEXT)).toBeVisible();
        await expect(dropdownContent.getByText(SECOND_TAB_TRIGGER_TEXT).locator('..')).toBeDisabled();
        await expect(dropdownContent.getByText(THIRD_TAB_TRIGGER_TEXT)).toBeVisible();

        await dropdownContent.getByText(THIRD_TAB_TRIGGER_TEXT).click();

        await page.waitForTimeout(500);

        await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).not.toBeInViewport();
        await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).toBeInViewport();
        await expect(component.getByTestId(THIRD_TAB_TRIGGER_TEST_ID)).toBeInViewport();
        await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
        await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).not.toHaveAttribute('data-state', 'active');
        await expect(component.getByTestId(THIRD_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');
        await expect(component.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).not.toBeVisible();
        await expect(component.getByTestId(SECOND_TAB_CONTENT_TEST_ID)).not.toBeVisible();
        await expect(component.getByTestId(THIRD_TAB_CONTENT_TEST_ID)).toBeVisible();
    });
});

test.describe('onActiveTabChange', () => {
    test('should call once per click when controlled', async ({ mount }) => {
        const calls: string[] = [];
        const component = await mount(<ControlledTabs onActiveTabChange={(value) => calls.push(value)} />);

        await component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID).click();
        await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');

        await expect.poll(() => calls).toEqual(['second']);
        // A duplicate is sent in the same event as the first call, so it has arrived by now
        expect(calls).toEqual(['second']);
    });

    test('should call once per click when uncontrolled', async ({ mount }) => {
        const calls: string[] = [];
        const component = await mount(
            <Tabs.Root defaultActiveTab="first" onActiveTabChange={(value) => calls.push(value)}>
                <Tabs.Tab value="first">
                    <Tabs.Trigger data-test-id={FIRST_TAB_TRIGGER_TEST_ID}>First Tab</Tabs.Trigger>
                    <Tabs.Content>First Content</Tabs.Content>
                </Tabs.Tab>
                <Tabs.Tab value="second">
                    <Tabs.Trigger data-test-id={SECOND_TAB_TRIGGER_TEST_ID}>Second Tab</Tabs.Trigger>
                    <Tabs.Content>Second Content</Tabs.Content>
                </Tabs.Tab>
            </Tabs.Root>,
        );

        await component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID).click();
        await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');

        await expect.poll(() => calls).toEqual(['second']);
        expect(calls).toEqual(['second']);
    });

    test('should call once per tab change when using the keyboard', async ({ mount, page }) => {
        const calls: string[] = [];
        const component = await mount(<ControlledTabs onActiveTabChange={(value) => calls.push(value)} />);

        await component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID).focus();
        await page.keyboard.press('ArrowRight');
        await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');
        await page.keyboard.press('ArrowRight');
        await expect(component.getByTestId(THIRD_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');
        await page.keyboard.press('Enter');
        await page.keyboard.press(' ');

        await expect.poll(() => calls).toEqual(['second', 'third']);
        expect(calls).toEqual(['second', 'third']);
    });

    test('should call again when the parent refuses the change', async ({ mount }) => {
        const calls: string[] = [];
        const component = await mount(
            <ControlledTabs ignoreChanges onActiveTabChange={(value) => calls.push(value)} />,
        );

        await component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID).click();
        await expect.poll(() => calls).toEqual(['second']);
        await component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID).click();

        await expect.poll(() => calls).toEqual(['second', 'second']);
        expect(calls).toEqual(['second', 'second']);
    });
});
