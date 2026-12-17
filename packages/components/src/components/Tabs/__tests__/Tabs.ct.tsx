/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';

import {
    type CallAgainWhenTheParentRefusesTheChange,
    type CallOncePerClickWhenControlled,
    type CallOncePerClickWhenUncontrolled,
    type OverflowingTabsInDropdown,
    type RerenderWhenTheTriggerContentChanges,
    type UpdateTheDisabledStateAfterTheInitialRender,
} from './Tabs.ct.fixtures';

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
    const wrapper = await mount('Tabs/FirstTabActive');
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
    const wrapper = await mount<typeof RerenderWhenTheTriggerContentChanges>(
        'Tabs/RerenderWhenTheTriggerContentChanges',
    );
    const component = wrapper.getByTestId(TABS_ROOT_TEST_ID);
    const firstTrigger = component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID);
    await expect(firstTrigger).toContainText('First Tab');
    await expect(firstTrigger).not.toContainText('Swapped Tab');

    await wrapper.update({ isUpdated: true });
    await expect(firstTrigger).not.toContainText('First Tab');
    await expect(firstTrigger).toContainText('Swapped Tab');
});

test('should render with default tab active', async ({ mount }) => {
    const wrapper = await mount('Tabs/DefaultTabActive');
    const component = wrapper.getByTestId(TABS_ROOT_TEST_ID);

    await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toBeVisible();
    await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).toBeVisible();
    await expect(component.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).not.toBeVisible();
    await expect(component.getByTestId(SECOND_TAB_CONTENT_TEST_ID)).toBeVisible();
});

test('should render indicator under active tab', async ({ mount, page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const wrapper = await mount('Tabs/DefaultTabActive');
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
    const wrapper = await mount('Tabs/FirstTabActive');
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
    const wrapper = await mount('Tabs/FirstTabActive');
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
    const wrapper = await mount('Tabs/NotAllowDisabledTabToBeSelected');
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
    const wrapper = await mount<typeof UpdateTheDisabledStateAfterTheInitialRender>(
        'Tabs/UpdateTheDisabledStateAfterTheInitialRender',
    );
    const component = wrapper.getByTestId(TABS_ROOT_TEST_ID);

    await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).not.toBeDisabled();

    await wrapper.update({ isUpdated: true });

    await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).toBeDisabled();

    await component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID).click({ force: true });

    await expect(component.getByTestId(FIRST_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(SECOND_TAB_CONTENT_TEST_ID)).not.toBeVisible();

    await wrapper.update({});

    await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).not.toBeDisabled();

    await component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID).click();

    await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');
    await expect(component.getByTestId(SECOND_TAB_CONTENT_TEST_ID)).toBeVisible();
});

test('should allow looping when switching tabs with keyboard', async ({ mount, page }) => {
    const wrapper = await mount('Tabs/FirstTabActive');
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
    const wrapper = await mount('Tabs/FirstTabActive');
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

test('should render no padding', async ({ mount, page }) => {
    await mount('Tabs/NoPadding');
    await expect(page.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).toHaveCSS('padding', '0px');
});

test('should render tight padding', async ({ mount, page }) => {
    await mount('Tabs/TightPadding');

    await expect(page.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).toHaveCSS('padding', '8px');
});

test('should render compact padding', async ({ mount, page }) => {
    await mount('Tabs/CompactPadding');
    await expect(page.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).toHaveCSS('padding', '12px');
});

test('should render comfortable padding', async ({ mount, page }) => {
    await mount('Tabs/ComfortablePadding');
    await expect(page.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).toHaveCSS('padding', '16px');
});

test('should render spacious padding', async ({ mount, page }) => {
    await mount('Tabs/SpaciousPadding');
    await expect(page.getByTestId(FIRST_TAB_CONTENT_TEST_ID)).toHaveCSS('padding', '24px');
});

test.describe('small viewports', () => {
    test.use({ viewport: { width: 400, height: 800 } });

    test('should render overflowing tabs', async ({ mount }) => {
        const wrapper = await mount('Tabs/OverflowingTabs');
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
        const wrapper = await mount('Tabs/ShowOverflowingTabsOnSelect');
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
        const wrapper = await mount<typeof OverflowingTabsInDropdown>('Tabs/OverflowingTabsInDropdown', {
            firstTabTriggerText: FIRST_TAB_TRIGGER_TEXT,
            secondTabTriggerText: SECOND_TAB_TRIGGER_TEXT,
            thirdTabTriggerText: THIRD_TAB_TRIGGER_TEXT,
        });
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
        const wrapper = await mount('Tabs/NameTheOverflowButton');

        await expect(wrapper.getByRole('button', { name: 'More tabs' })).toBeVisible();
    });

    test('should update overflowing tabs when scrolled', async ({ mount, page }) => {
        const FIRST_TAB_TRIGGER_TEXT = 'First Tab with long test after';
        const SECOND_TAB_TRIGGER_TEXT = 'Second Tab with long test after';
        const THIRD_TAB_TRIGGER_TEXT = 'Third Tab with long test after';
        const wrapper = await mount<typeof OverflowingTabsInDropdown>('Tabs/OverflowingTabsInDropdown', {
            firstTabTriggerText: FIRST_TAB_TRIGGER_TEXT,
            secondTabTriggerText: SECOND_TAB_TRIGGER_TEXT,
            thirdTabTriggerText: THIRD_TAB_TRIGGER_TEXT,
        });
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
        const wrapper = await mount<typeof OverflowingTabsInDropdown>('Tabs/OverflowingTabsInDropdown', {
            firstTabTriggerText: FIRST_TAB_TRIGGER_TEXT,
            secondTabTriggerText: SECOND_TAB_TRIGGER_TEXT,
            thirdTabTriggerText: THIRD_TAB_TRIGGER_TEXT,
        });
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
        const component = await mount<typeof CallOncePerClickWhenControlled>('Tabs/CallOncePerClickWhenControlled', {
            onActiveTabChange: (value) => calls.push(value),
        });

        await component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID).click();
        await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');

        await expect.poll(() => calls).toEqual(['second']);
        // A duplicate is sent in the same event as the first call, so it has arrived by now
        expect(calls).toEqual(['second']);
    });

    test('should call once per click when uncontrolled', async ({ mount }) => {
        const calls: string[] = [];
        const component = await mount<typeof CallOncePerClickWhenUncontrolled>(
            'Tabs/CallOncePerClickWhenUncontrolled',
            {
                onActiveTabChange: (value) => calls.push(value),
            },
        );

        await component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID).click();
        await expect(component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID)).toHaveAttribute('data-state', 'active');

        await expect.poll(() => calls).toEqual(['second']);
        expect(calls).toEqual(['second']);
    });

    test('should call once per tab change when using the keyboard', async ({ mount, page }) => {
        const calls: string[] = [];
        const component = await mount<typeof CallOncePerClickWhenControlled>('Tabs/CallOncePerClickWhenControlled', {
            onActiveTabChange: (value) => calls.push(value),
        });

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
        const component = await mount<typeof CallAgainWhenTheParentRefusesTheChange>(
            'Tabs/CallAgainWhenTheParentRefusesTheChange',
            {
                onActiveTabChange: (value) => calls.push(value),
            },
        );

        await component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID).click();
        await expect.poll(() => calls).toEqual(['second']);
        await component.getByTestId(SECOND_TAB_TRIGGER_TEST_ID).click();

        await expect.poll(() => calls).toEqual(['second', 'second']);
        expect(calls).toEqual(['second', 'second']);
    });
});
