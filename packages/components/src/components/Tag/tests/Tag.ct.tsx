/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';

import { type TriggerOnDismissWhenCloseClicked } from './Tag.ct.fixtures';

const TAG_TEXT = 'Frontify';

test('should render basic tag with text', async ({ mount }) => {
    const component = await mount('Tag/BasicTagWithText');
    await expect(component).toContainText(TAG_TEXT);
});

test('should render as button when clickable', async ({ mount }) => {
    const component = await mount('Tag/ButtonWhenClickable');
    await expect(component.locator('button').first()).toBeVisible();
    await expect(component.locator('button').first()).toHaveClass(/mainContent/);
});

test('should render dismiss button when dismissable', async ({ mount }) => {
    const component = await mount('Tag/DismissButtonWhenDismissable');
    await expect(component.locator('button[aria-label^="Dismiss"]')).toBeVisible();
});

test('should apply variant styles', async ({ mount }) => {
    const wrapper = await mount('Tag/ApplyVariantStyles');
    const component = wrapper.locator('div').first();

    await expect(component).toHaveAttribute('data-variant', 'highlight');
});

test('should apply size styles', async ({ mount }) => {
    const wrapper = await mount('Tag/ApplySizeStyles');
    const component = wrapper.locator('div').first();

    await expect(component).toHaveAttribute('data-size', 'small');
});

test('should apply emphasis styles', async ({ mount }) => {
    const wrapper = await mount('Tag/ApplyEmphasisStyles');
    const component = wrapper.locator('div').first();
    await expect(component).toHaveAttribute('data-emphasis', 'weak');
});

test('should handle disabled state', async ({ mount }) => {
    const wrapper = await mount('Tag/HandleDisabledState');
    const component = wrapper.locator('div').first();
    await expect(component).toHaveAttribute('data-disabled', 'true');
});

test('should render icon with text', async ({ mount }) => {
    const wrapper = await mount('Tag/IconWithText');
    const component = wrapper.locator('div').first();
    await expect(component.locator('svg')).toBeVisible();
    await expect(component).toContainText(TAG_TEXT);
});

test('should trigger onDismiss when close clicked', async ({ mount }) => {
    let dismissed = false;
    const wrapper = await mount<typeof TriggerOnDismissWhenCloseClicked>('Tag/TriggerOnDismissWhenCloseClicked', {
        onDismiss: () => {
            dismissed = true;
        },
    });
    const component = wrapper.locator('div').first();
    await component.locator('button[aria-label^="Dismiss"]').click();
    expect(dismissed).toBe(true);
});

test('should render correct cross icon size', async ({ mount }) => {
    const wrapper = await mount('Tag/DismissButtonWhenDismissable');
    const component = wrapper.locator('div').first();
    const icon = await component.locator('svg').getAttribute('width');
    expect(icon).toBe('16');
});

test('should render lang on the element holding the content', async ({ mount }) => {
    const wrapper = await mount('Tag/LangOnTheElementHoldingTheContent');
    await expect(wrapper.getByTestId('tag-root')).toHaveAttribute('lang', 'fr-CH');
});
