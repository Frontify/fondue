/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';

import { type TriggerOnDismissWhenCloseClicked } from './Badge.ct.fixtures';

const BADGE_TEXT = 'Frontify';

test('should render basic badge with text', async ({ mount }) => {
    const component = await mount('Badge/BasicBadgeWithText');
    await expect(component).toContainText(BADGE_TEXT);
});

test('should render as button when clickable', async ({ mount }) => {
    const wrapper = await mount('Badge/ButtonWhenClickable');
    const component = wrapper.getByTestId('badge-root');
    await expect(component).toHaveRole('button');
});

test('should render status indicator when provided', async ({ mount }) => {
    const wrapper = await mount('Badge/StatusIndicatorWhenProvided');
    const component = wrapper.getByTestId('badge-root');
    await expect(component.getByTestId('badge-status')).toBeVisible();
});

test('should render dismiss button when dismissable', async ({ mount }) => {
    const wrapper = await mount('Badge/DismissButtonWhenDismissable');
    const component = wrapper.getByTestId('badge-root');
    await expect(component.locator('button[aria-label^="Dismiss"]')).toBeVisible();
});

test('should apply variant styles', async ({ mount }) => {
    const wrapper = await mount('Badge/ApplyVariantStyles');
    const component = wrapper.getByTestId('badge-root');
    await expect(component).toHaveAttribute('data-variant', 'warning');
});

test('should apply size styles', async ({ mount }) => {
    const wrapper = await mount('Badge/ApplySizeStyles');
    const component = wrapper.getByTestId('badge-root');
    await expect(component).toHaveAttribute('data-size', 'small');
});

test('should apply emphasis styles', async ({ mount }) => {
    const wrapper = await mount('Badge/ApplyEmphasisStyles');
    const component = wrapper.getByTestId('badge-root');
    await expect(component).toHaveAttribute('data-emphasis', 'weak');
});

test('should handle disabled state', async ({ mount }) => {
    const wrapper = await mount('Badge/HandleDisabledState');
    const component = wrapper.getByTestId('badge-root');
    await expect(component).toHaveAttribute('data-disabled', 'true');
});

test('should render icon with text', async ({ mount }) => {
    const component = await mount('Badge/IconWithText');
    await expect(component.locator('svg')).toBeVisible();
    await expect(component).toContainText(BADGE_TEXT);
});

test('should trigger onDismiss when close clicked', async ({ mount }) => {
    let dismissed = false;
    const component = await mount<typeof TriggerOnDismissWhenCloseClicked>('Badge/TriggerOnDismissWhenCloseClicked', {
        onDismiss: () => {
            dismissed = true;
        },
    });
    await component.locator('button[aria-label^="Dismiss"]').click();
    expect(dismissed).toBe(true);
});

test('should render correct cross icon size', async ({ mount }) => {
    const component = await mount('Badge/CorrectCrossIconSize');
    const icon = await component.locator('svg').getAttribute('width');
    expect(icon).toBe('12');
});

test('should keep regular font weight when wrapped in a bold ancestor', async ({ mount }) => {
    const wrapper = await mount('Badge/KeepRegularFontWeightWhenWrapped');
    const component = wrapper.getByTestId('badge-root');
    const fontWeight = await component.evaluate((element) => getComputedStyle(element).fontWeight);
    expect(fontWeight).toBe('400');
});

test('should render lang on the badge element', async ({ mount }) => {
    const wrapper = await mount('Badge/LangOnTheBadgeElement');
    await expect(wrapper.getByTestId('badge-root')).toHaveAttribute('lang', 'fr-CH');
});
