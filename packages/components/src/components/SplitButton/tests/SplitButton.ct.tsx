/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';

import {
    type AllEmphasisOptions,
    type AllSizeOptions,
    type CustomAriaLabel,
    type TriggerOnPressWhenContentClicked,
} from './SplitButton.ct.fixtures';

const SPLIT_BUTTON_TEXT = 'Primary Action';
const ACTION_BUTTON_TEXT = 'Action';
const SPLIT_BUTTON_TEST_ID = 'split-button';

test('should render basic split button with content and action', async ({ mount }) => {
    const wrapper = await mount('SplitButton/BasicSplitButtonWithContentAndAction');
    const component = wrapper.getByTestId(SPLIT_BUTTON_TEST_ID);
    await expect(component).toContainText(SPLIT_BUTTON_TEXT);
    await expect(component.locator('button').first()).toBeVisible();
});

test('should have role="group"', async ({ mount }) => {
    const wrapper = await mount('SplitButton/HaveRoleGroup');
    const component = wrapper.getByTestId(SPLIT_BUTTON_TEST_ID);
    await expect(component).toHaveRole('group');
});

test('should apply size styles', async ({ mount }) => {
    const wrapper = await mount('SplitButton/ApplySizeStyles');
    const component = wrapper.getByTestId(SPLIT_BUTTON_TEST_ID);
    await expect(component).toHaveAttribute('data-size', 'large');
});

test('should apply emphasis styles', async ({ mount }) => {
    const wrapper = await mount('SplitButton/ApplyEmphasisStyles');
    const component = wrapper.getByTestId(SPLIT_BUTTON_TEST_ID);
    await expect(component).toHaveAttribute('data-emphasis', 'weak');
});

test('should handle disabled state', async ({ mount }) => {
    const wrapper = await mount('SplitButton/HandleDisabledState');
    const component = wrapper.getByTestId(SPLIT_BUTTON_TEST_ID);
    await expect(component).toHaveAttribute('data-disabled', 'true');
});

test('should render content button as interactive element', async ({ mount }) => {
    const wrapper = await mount('SplitButton/HaveRoleGroup');
    const component = wrapper.getByTestId(SPLIT_BUTTON_TEST_ID);
    const contentButton = component.getByTestId('split-button-content');
    await expect(contentButton).toBeVisible();
    await expect(contentButton).toHaveRole('button');
});

test('should render action slot with child element', async ({ mount }) => {
    const wrapper = await mount('SplitButton/ActionSlotWithChildElement');
    const component = wrapper.getByTestId(SPLIT_BUTTON_TEST_ID);
    const actionSlot = component.getByTestId('split-button-action');
    await expect(actionSlot).toBeVisible();
    await expect(actionSlot).toContainText(ACTION_BUTTON_TEXT);
});

test('should render icon with text in content', async ({ mount }) => {
    const wrapper = await mount('SplitButton/IconWithTextInContent');
    const component = wrapper.getByTestId(SPLIT_BUTTON_TEST_ID);
    await expect(component.locator('svg').first()).toBeVisible();
    await expect(component).toContainText(SPLIT_BUTTON_TEXT);
});

test('should trigger onPress when content clicked', async ({ mount }) => {
    let pressed = false;
    const wrapper = await mount<typeof TriggerOnPressWhenContentClicked>(
        'SplitButton/TriggerOnPressWhenContentClicked',
        {
            onPress: () => {
                pressed = true;
            },
        },
    );
    const component = wrapper.getByTestId(SPLIT_BUTTON_TEST_ID);
    await component.getByTestId('split-button-content').click();
    expect(pressed).toBe(true);
});

test('should render with custom aria-label', async ({ mount }) => {
    const ariaLabel = 'Custom button group';
    const wrapper = await mount<typeof CustomAriaLabel>('SplitButton/CustomAriaLabel', { ariaLabel });
    const component = wrapper.getByTestId(SPLIT_BUTTON_TEST_ID);
    await expect(component).toHaveAttribute('aria-label', ariaLabel);
});

test('should render all size options', async ({ mount }) => {
    const sizes = ['small', 'medium', 'large'] as const;

    for (const size of sizes) {
        const wrapper = await mount<typeof AllSizeOptions>('SplitButton/AllSizeOptions', { size });
        const component = wrapper.getByTestId(SPLIT_BUTTON_TEST_ID);
        await expect(component).toHaveAttribute('data-size', size);
        await wrapper.unmount();
    }
});

test('should render all emphasis options', async ({ mount }) => {
    const emphases = ['default', 'weak', 'strong'] as const;

    for (const emphasis of emphases) {
        const wrapper = await mount<typeof AllEmphasisOptions>('SplitButton/AllEmphasisOptions', { emphasis });
        const component = wrapper.getByTestId(SPLIT_BUTTON_TEST_ID);
        await expect(component).toHaveAttribute('data-emphasis', emphasis);
        await wrapper.unmount();
    }
});
