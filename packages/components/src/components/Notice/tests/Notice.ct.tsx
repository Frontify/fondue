/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';

import {
    type ActionButtonWhenProvided,
    type ApplyCustomClassName,
    type ApplyCustomTestId,
    type CustomAriaLabelAndVerifyAccessibility,
    type IconActionAndDismissButtonTogether,
    type LongContentCorrectly,
    type TriggerOnDismissWhenDismissButtonIsClicked,
    type UseCustomAriaLabelForDismissButton,
} from './Notice.ct.fixtures';

const NOTICE_TEXT = 'Test notice message';

test('should render basic notice with text', async ({ mount }) => {
    const component = await mount('Notice/BasicNoticeWithText');
    await expect(component).toContainText(NOTICE_TEXT);
});

test('should have proper accessibility attributes', async ({ mount }) => {
    const component = await mount('Notice/HaveProperAccessibilityAttributes');
    const notice = component.getByTestId('notice-root');
    await expect(notice).toHaveAttribute('role', 'status');
    await expect(notice).toHaveAttribute('aria-live', 'polite');
    await expect(notice).toHaveAttribute('data-component', 'notice');
});

test('should announce assertively when role is alert', async ({ mount }) => {
    const component = await mount('Notice/AnnounceAssertivelyWhenRoleIsAlert');
    const notice = component.getByTestId('notice-root');
    await expect(notice).toHaveAttribute('role', 'alert');
    await expect(notice).toHaveAttribute('aria-live', 'assertive');
});

test('should apply default variant', async ({ mount }) => {
    const component = await mount('Notice/HaveProperAccessibilityAttributes');
    const notice = component.getByTestId('notice-root');
    await expect(notice).toHaveAttribute('data-variant', 'default');
});

test('should apply highlight variant', async ({ mount }) => {
    const component = await mount('Notice/ApplyHighlightVariant');
    const notice = component.getByTestId('notice-root');
    await expect(notice).toHaveAttribute('data-variant', 'highlight');
});

test('should apply positive variant', async ({ mount }) => {
    const component = await mount('Notice/ApplyPositiveVariant');
    const notice = component.getByTestId('notice-root');
    await expect(notice).toHaveAttribute('data-variant', 'positive');
});

test('should apply danger variant', async ({ mount }) => {
    const component = await mount('Notice/ApplyDangerVariant');
    const notice = component.getByTestId('notice-root');
    await expect(notice).toHaveAttribute('data-variant', 'danger');
});

test('should apply warning variant', async ({ mount }) => {
    const component = await mount('Notice/ApplyWarningVariant');
    const notice = component.getByTestId('notice-root');
    await expect(notice).toHaveAttribute('data-variant', 'warning');
});

test('should apply default emphasis', async ({ mount }) => {
    const component = await mount('Notice/HaveProperAccessibilityAttributes');
    const notice = component.getByTestId('notice-root');
    await expect(notice).toHaveAttribute('data-emphasis', 'default');
});

test('should apply strong emphasis', async ({ mount }) => {
    const component = await mount('Notice/ApplyStrongEmphasis');
    const notice = component.getByTestId('notice-root');
    await expect(notice).toHaveAttribute('data-emphasis', 'strong');
});

test('should apply weak emphasis', async ({ mount }) => {
    const component = await mount('Notice/ApplyWeakEmphasis');
    const notice = component.getByTestId('notice-root');
    await expect(notice).toHaveAttribute('data-emphasis', 'weak');
});

test('should apply medium size by default', async ({ mount }) => {
    const component = await mount('Notice/HaveProperAccessibilityAttributes');
    const notice = component.getByTestId('notice-root');
    await expect(notice).toHaveAttribute('data-size', 'medium');
});

test('should apply large size', async ({ mount }) => {
    const component = await mount('Notice/ApplyLargeSize');
    const notice = component.getByTestId('notice-root');
    await expect(notice).toHaveAttribute('data-size', 'large');
});

test('should apply center alignContent by default', async ({ mount }) => {
    const component = await mount('Notice/HaveProperAccessibilityAttributes');
    const notice = component.getByTestId('notice-root');
    await expect(notice).toHaveAttribute('data-align-content', 'center');
});

test('should apply top alignContent', async ({ mount }) => {
    const component = await mount('Notice/ApplyTopAlignContent');
    const notice = component.getByTestId('notice-root');
    await expect(notice).toHaveAttribute('data-align-content', 'top');
});

test('should render icon when provided', async ({ mount }) => {
    const component = await mount('Notice/IconWhenProvided');
    await expect(component.locator('svg')).toBeVisible();
    await expect(component).toContainText(NOTICE_TEXT);
});

test('should render icon with different variants', async ({ mount }) => {
    const component = await mount('Notice/IconWithDifferentVariants');
    await expect(component.locator('svg')).toBeVisible();
});

test('should render action button when provided', async ({ mount }) => {
    const actionText = 'Undo';
    const component = await mount<typeof ActionButtonWhenProvided>('Notice/ActionButtonWhenProvided', { actionText });
    await expect(component).toContainText(actionText);
});

test('should not render dismiss button when onDismiss is not provided', async ({ mount }) => {
    const component = await mount('Notice/BasicNoticeWithText');
    await expect(component.locator('button')).not.toBeVisible();
});

test('should render dismiss button when onDismiss is provided', async ({ mount }) => {
    const component = await mount('Notice/DismissButtonWhenOnDismissIsProvided');
    await expect(component.locator('button[aria-label="Dismiss notice"]')).toBeVisible();
});

test('should trigger onDismiss when dismiss button is clicked', async ({ mount }) => {
    let dismissed = false;
    const component = await mount<typeof TriggerOnDismissWhenDismissButtonIsClicked>(
        'Notice/TriggerOnDismissWhenDismissButtonIsClicked',
        {
            onDismiss: () => {
                dismissed = true;
            },
        },
    );
    await component.locator('button[aria-label="Dismiss notice"]').click();
    expect(dismissed).toBe(true);
});

test('should use custom aria-label for dismiss button', async ({ mount }) => {
    const customLabel = 'Close this notification';
    const component = await mount<typeof UseCustomAriaLabelForDismissButton>(
        'Notice/UseCustomAriaLabelForDismissButton',
        { customLabel },
    );
    await expect(component.locator(`button[aria-label="${customLabel}"]`)).toBeVisible();
});

test('should render dismiss icon with medium size by default', async ({ mount }) => {
    const component = await mount('Notice/DismissButtonWhenOnDismissIsProvided');
    const icon = await component.locator('button svg').getAttribute('width');
    expect(icon).toBe('16');
});

test('should render dismiss icon with large size when size is large', async ({ mount }) => {
    const component = await mount('Notice/DismissIconWithLargeSizeWhenSize');
    const icon = await component.locator('button svg').getAttribute('width');
    expect(icon).toBe('20');
});

test('should apply custom className', async ({ mount }) => {
    const customClass = 'custom-class';
    const wrapper = await mount<typeof ApplyCustomClassName>('Notice/ApplyCustomClassName', { customClass });
    const notice = wrapper.getByTestId('notice-root');
    await expect(notice).toHaveClass(new RegExp(customClass));
});

test('should apply custom test id', async ({ mount }) => {
    const customTestId = 'custom-notice';
    const wrapper = await mount<typeof ApplyCustomTestId>('Notice/ApplyCustomTestId', { customTestId });
    await expect(wrapper.getByTestId(customTestId)).toBeVisible();
});

test('should render with icon, action, and dismiss button together', async ({ mount }) => {
    const actionText = 'Undo';
    const component = await mount<typeof IconActionAndDismissButtonTogether>(
        'Notice/IconActionAndDismissButtonTogether',
        { actionText },
    );

    await expect(component.locator('svg').first()).toBeVisible();
    await expect(component).toContainText(actionText);
    await expect(component).toContainText(NOTICE_TEXT);
    await expect(component.locator('button[aria-label="Dismiss notice"]')).toBeVisible();
});

test('should render long content correctly', async ({ mount }) => {
    const longContent =
        'This is a very long notice message that should wrap properly and maintain proper spacing between all elements including the icon, text, action button, and dismiss button.';
    const component = await mount<typeof LongContentCorrectly>('Notice/LongContentCorrectly', { longContent });
    await expect(component).toContainText(longContent);
});

test('should render multiple variants in a container', async ({ mount }) => {
    const component = await mount('Notice/MultipleVariantsInAContainer');

    await expect(component.getByTestId('notice-default')).toHaveAttribute('data-variant', 'default');
    await expect(component.getByTestId('notice-highlight')).toHaveAttribute('data-variant', 'highlight');
    await expect(component.getByTestId('notice-positive')).toHaveAttribute('data-variant', 'positive');
    await expect(component.getByTestId('notice-danger')).toHaveAttribute('data-variant', 'danger');
    await expect(component.getByTestId('notice-warning')).toHaveAttribute('data-variant', 'warning');
});

test('should render multiple emphasis levels in a container', async ({ mount }) => {
    const component = await mount('Notice/MultipleEmphasisLevelsInAContainer');

    await expect(component.getByTestId('notice-default')).toHaveAttribute('data-emphasis', 'default');
    await expect(component.getByTestId('notice-strong')).toHaveAttribute('data-emphasis', 'strong');
    await expect(component.getByTestId('notice-weak')).toHaveAttribute('data-emphasis', 'weak');
});

test('should handle multiple notices stacked', async ({ mount }) => {
    const component = await mount('Notice/HandleMultipleNoticesStacked');

    await expect(component.getByTestId('notice-1')).toBeVisible();
    await expect(component.getByTestId('notice-2')).toBeVisible();
    await expect(component.getByTestId('notice-3')).toBeVisible();
});

test('should dismiss button work with keyboard navigation', async ({ mount, page }) => {
    let dismissed = false;
    const component = await mount<typeof TriggerOnDismissWhenDismissButtonIsClicked>(
        'Notice/TriggerOnDismissWhenDismissButtonIsClicked',
        {
            onDismiss: () => {
                dismissed = true;
            },
        },
    );

    const dismissButton = component.locator('button[aria-label="Dismiss notice"]');
    await dismissButton.focus();
    await page.keyboard.press('Enter');
    expect(dismissed).toBe(true);
});

test('should render with custom aria-label and verify accessibility', async ({ mount }) => {
    const customLabel = 'Close important notification';
    const component = await mount<typeof CustomAriaLabelAndVerifyAccessibility>(
        'Notice/CustomAriaLabelAndVerifyAccessibility',
        { customLabel },
    );

    const notice = component.getByTestId('notice-root');
    await expect(notice).toHaveAttribute('role', 'status');
    await expect(notice).toHaveAttribute('aria-live', 'polite');

    const dismissButton = component.locator(`button[aria-label="${customLabel}"]`);
    await expect(dismissButton).toBeVisible();
    await expect(dismissButton).toHaveAttribute('type', 'button');
});

test('should render lang on the content element', async ({ mount }) => {
    const component = await mount('Notice/LangOnTheContentElement');
    await expect(component.locator('[lang="fr-CH"]')).toContainText(NOTICE_TEXT);
});
