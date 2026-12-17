/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';
import sinon from 'sinon';

import { FOCUS_BORDER_CSS, FOCUS_OUTLINE_CSS } from '#/helpers/constants';

import {
    type CallOnCloseAutoFocusWhenTheFlyout,
    type CallOnEscapeKeyDownWhenEscape,
    type CallOnInteractOutsideAndCloseWhenClicking,
    type PreventFlyoutCloseWhenOnEscapeKeyDown,
    type TriggerCallbackOnOpenAndClose,
} from './Flyout.ct.fixtures';

const FLYOUT_TRIGGER_TEST_ID = 'fondue-flyout-trigger';
const FLYOUT_CONTENT_TEST_ID = 'fondue-flyout-content';
const FLYOUT_TRIGGER_TEXT = 'Flyout Trigger';
const FLYOUT_BODY_TEST_ID = 'fondue-flyout-body';
const FLYOUT_BODY_TEXT = 'Flyout Body';
const FLYOUT_HEADER_TEST_ID = 'fondue-flyout-header';
const FLYOUT_HEADER_TEXT = 'Flyout Header';
const FLYOUT_FOOTER_TEST_ID = 'fondue-flyout-footer';
const FLYOUT_FOOTER_TEXT = 'Flyout Footer';
const FLYOUT_ARIA_LABEL = 'Flyout Label';
const OUTSIDE_CLICK_POSITION = 5;
const BLOCKED_COUNT_TEST_ID = 'blocked-count';
const TEXT_INPUT_TEST_ID_1 = 'fondue-text-input-1';
const TEXT_INPUT_TEST_ID_2 = 'fondue-text-input-2';
const TEXT_INPUT_TEST_ID_3 = 'fondue-text-input-3';

test('should render trigger', async ({ mount, page }) => {
    const component = await mount('Flyout/Trigger');
    const tooltipTrigger = page.getByTestId(FLYOUT_TRIGGER_TEST_ID);
    const flyoutContent = page.getByTestId(FLYOUT_CONTENT_TEST_ID);
    await expect(component).toBeVisible();
    await expect(tooltipTrigger).toBeVisible();
    await expect(component).toContainText(FLYOUT_TRIGGER_TEXT);
    await expect(flyoutContent).not.toBeVisible();
});

test('should render content on click', async ({ mount, page }) => {
    const component = await mount('Flyout/Trigger');
    const tooltipTrigger = page.getByTestId(FLYOUT_TRIGGER_TEST_ID);
    const flyoutContent = page.getByTestId(FLYOUT_CONTENT_TEST_ID);
    await expect(component).toBeVisible();
    await expect(tooltipTrigger).toBeVisible();
    await expect(component).toContainText(FLYOUT_TRIGGER_TEXT);
    await expect(flyoutContent).not.toBeVisible();
    await tooltipTrigger.click();
    await expect(flyoutContent).toBeVisible();
});

test('should close on click outside', async ({ mount, page }) => {
    await mount('Flyout/Trigger');
    const tooltipTrigger = page.getByTestId(FLYOUT_TRIGGER_TEST_ID);
    const flyoutContent = page.getByTestId(FLYOUT_CONTENT_TEST_ID);
    await tooltipTrigger.click();
    await expect(flyoutContent).toBeVisible();
    await page.click('body');
    await expect(flyoutContent).not.toBeVisible();
});

test('should close on cross button click', async ({ mount, page }) => {
    await mount('Flyout/Trigger');
    const tooltipTrigger = page.getByTestId(FLYOUT_TRIGGER_TEST_ID);
    const flyoutContent = page.getByTestId(FLYOUT_CONTENT_TEST_ID);
    await tooltipTrigger.click();
    await expect(flyoutContent).toBeVisible();
    await page.getByTestId('fondue-flyout-header-close').click();
    await expect(flyoutContent).not.toBeVisible();
});

test('should not render close button when prop is not passed', async ({ mount, page }) => {
    await mount('Flyout/NotRenderCloseButtonWhenProp');
    const flyoutContent = page.getByTestId(FLYOUT_CONTENT_TEST_ID);
    await expect(flyoutContent).toBeVisible();
    await expect(page.getByTestId('fondue-flyout-header-close')).not.toBeVisible();
});

test('should render only flyout header', async ({ mount, page }) => {
    await mount('Flyout/OnlyFlyoutHeader');
    const flyoutContent = page.getByTestId(FLYOUT_CONTENT_TEST_ID);
    await expect(flyoutContent.getByTestId(FLYOUT_HEADER_TEST_ID)).toBeVisible();
    await expect(flyoutContent).toContainText(FLYOUT_HEADER_TEXT);
    await expect(flyoutContent.getByTestId(FLYOUT_BODY_TEST_ID)).not.toBeVisible();
    await expect(flyoutContent).not.toContainText(FLYOUT_BODY_TEXT);
    await expect(flyoutContent.getByTestId(FLYOUT_FOOTER_TEST_ID)).not.toBeVisible();
    await expect(flyoutContent).not.toContainText(FLYOUT_FOOTER_TEXT);
});

test('should render only flyout body', async ({ mount, page }) => {
    await mount('Flyout/OnlyFlyoutBody');
    const flyoutContent = page.getByTestId(FLYOUT_CONTENT_TEST_ID);
    await expect(flyoutContent.getByTestId(FLYOUT_HEADER_TEST_ID)).not.toBeVisible();
    await expect(flyoutContent).not.toContainText(FLYOUT_HEADER_TEXT);
    await expect(flyoutContent.getByTestId(FLYOUT_BODY_TEST_ID)).toBeVisible();
    await expect(flyoutContent).toContainText(FLYOUT_BODY_TEXT);
    await expect(flyoutContent.getByTestId(FLYOUT_FOOTER_TEST_ID)).not.toBeVisible();
    await expect(flyoutContent).not.toContainText(FLYOUT_FOOTER_TEXT);
});

test('should render only flyout footer', async ({ mount, page }) => {
    await mount('Flyout/OnlyFlyoutFooter');
    const flyoutContent = page.getByTestId(FLYOUT_CONTENT_TEST_ID);
    await expect(flyoutContent.getByTestId(FLYOUT_HEADER_TEST_ID)).not.toBeVisible();
    await expect(flyoutContent).not.toContainText(FLYOUT_HEADER_TEXT);
    await expect(flyoutContent.getByTestId(FLYOUT_BODY_TEST_ID)).not.toBeVisible();
    await expect(flyoutContent).not.toContainText(FLYOUT_BODY_TEXT);
    await expect(flyoutContent.getByTestId(FLYOUT_FOOTER_TEST_ID)).toBeVisible();
    await expect(flyoutContent).toContainText(FLYOUT_FOOTER_TEXT);
});

test('should render full flyout layout', async ({ mount, page }) => {
    await mount('Flyout/NotRenderCloseButtonWhenProp');
    const flyoutContent = page.getByTestId(FLYOUT_CONTENT_TEST_ID);
    await expect(flyoutContent.getByTestId(FLYOUT_HEADER_TEST_ID)).toBeVisible();
    await expect(flyoutContent).toContainText(FLYOUT_HEADER_TEXT);
    await expect(flyoutContent.getByTestId(FLYOUT_BODY_TEST_ID)).toBeVisible();
    await expect(flyoutContent).toContainText(FLYOUT_BODY_TEXT);
    await expect(flyoutContent.getByTestId(FLYOUT_FOOTER_TEST_ID)).toBeVisible();
    await expect(flyoutContent).toContainText(FLYOUT_FOOTER_TEXT);
});

test('should render custom content', async ({ mount, page }) => {
    await mount('Flyout/CustomContent');
    const flyoutContent = page.getByTestId(FLYOUT_CONTENT_TEST_ID);
    await expect(flyoutContent).toContainText(FLYOUT_BODY_TEXT);
    await expect(flyoutContent.getByTestId('custom-content')).toBeVisible();
    await expect(flyoutContent.getByTestId('custom-content')).toHaveClass('tw-bg-[red]');
});

test('should render compact padding by default', async ({ mount, page }) => {
    await mount('Flyout/NotRenderCloseButtonWhenProp');
    const flyoutContent = page.getByTestId(FLYOUT_CONTENT_TEST_ID);
    await expect(flyoutContent.getByTestId(FLYOUT_HEADER_TEST_ID)).toHaveCSS('padding', '16px');
    await expect(flyoutContent.getByTestId(FLYOUT_BODY_TEST_ID)).toHaveCSS('padding', '8px 16px');
    await expect(flyoutContent.getByTestId(FLYOUT_FOOTER_TEST_ID)).toHaveCSS('padding', '16px');
});

test('should render no padding', async ({ mount, page }) => {
    await mount('Flyout/NoPadding');
    const flyoutContent = page.getByTestId(FLYOUT_CONTENT_TEST_ID);
    await expect(flyoutContent.getByTestId(FLYOUT_HEADER_TEST_ID)).toHaveCSS('padding', '0px');
    await expect(flyoutContent.getByTestId(FLYOUT_BODY_TEST_ID)).toHaveCSS('padding', '0px');
    await expect(flyoutContent.getByTestId(FLYOUT_FOOTER_TEST_ID)).toHaveCSS('padding', '0px');
});

test('should render tight padding', async ({ mount, page }) => {
    await mount('Flyout/TightPadding');
    const flyoutContent = page.getByTestId(FLYOUT_CONTENT_TEST_ID);
    await expect(flyoutContent.getByTestId(FLYOUT_HEADER_TEST_ID)).toHaveCSS('padding', '8px');
    await expect(flyoutContent.getByTestId(FLYOUT_BODY_TEST_ID)).toHaveCSS('padding', '8px');
    await expect(flyoutContent.getByTestId(FLYOUT_FOOTER_TEST_ID)).toHaveCSS('padding', '8px');
});

test('should render compact padding', async ({ mount, page }) => {
    await mount('Flyout/CompactPadding');
    const flyoutContent = page.getByTestId(FLYOUT_CONTENT_TEST_ID);
    await expect(flyoutContent.getByTestId(FLYOUT_HEADER_TEST_ID)).toHaveCSS('padding', '16px');
    await expect(flyoutContent.getByTestId(FLYOUT_BODY_TEST_ID)).toHaveCSS('padding', '8px 16px');
    await expect(flyoutContent.getByTestId(FLYOUT_FOOTER_TEST_ID)).toHaveCSS('padding', '16px');
});

test('should render comfortable padding', async ({ mount, page }) => {
    await mount('Flyout/ComfortablePadding');
    const flyoutContent = page.getByTestId(FLYOUT_CONTENT_TEST_ID);
    await expect(flyoutContent.getByTestId(FLYOUT_HEADER_TEST_ID)).toHaveCSS('padding', '24px');
    await expect(flyoutContent.getByTestId(FLYOUT_BODY_TEST_ID)).toHaveCSS('padding', '16px 24px');
    await expect(flyoutContent.getByTestId(FLYOUT_FOOTER_TEST_ID)).toHaveCSS('padding', '24px');
});

test('should render spacious padding', async ({ mount, page }) => {
    await mount('Flyout/SpaciousPadding');
    const flyoutContent = page.getByTestId(FLYOUT_CONTENT_TEST_ID);
    await expect(flyoutContent.getByTestId(FLYOUT_HEADER_TEST_ID)).toHaveCSS('padding', '40px');
    await expect(flyoutContent.getByTestId(FLYOUT_BODY_TEST_ID)).toHaveCSS('padding', '24px 40px');
    await expect(flyoutContent.getByTestId(FLYOUT_FOOTER_TEST_ID)).toHaveCSS('padding', '40px');
});

test('should render open', async ({ mount, page }) => {
    await mount('Flyout/SpaciousPadding');
    const flyoutContent = page.getByTestId(FLYOUT_CONTENT_TEST_ID);
    await expect(flyoutContent).toBeVisible();
});

test('should trigger callback on open and close', async ({ mount, page }) => {
    const onOpenChange = sinon.spy();

    const component = await mount<typeof TriggerCallbackOnOpenAndClose>('Flyout/TriggerCallbackOnOpenAndClose', {
        onOpenChange,
    });
    const tooltipTrigger = page.getByTestId(FLYOUT_TRIGGER_TEST_ID);
    await expect(component).toBeVisible();
    await expect(tooltipTrigger).toBeVisible();
    await tooltipTrigger.click();
    expect(onOpenChange.calledWith(true)).toBe(true);
    await page.click('body');
    expect(onOpenChange.calledWith(false)).toBe(true);
});

test('should render focus visible input on enter press', async ({ mount, page }) => {
    const component = await mount('Flyout/FocusVisibleInputOnEnterPress');
    const tooltipTrigger = page.getByTestId(FLYOUT_TRIGGER_TEST_ID);
    const textInput1 = page.getByTestId(TEXT_INPUT_TEST_ID_1);
    const textInput2 = page.getByTestId(TEXT_INPUT_TEST_ID_2);
    const textInput3 = page.getByTestId(TEXT_INPUT_TEST_ID_3);
    await expect(component).toBeVisible();
    await expect(tooltipTrigger).toBeVisible();
    await tooltipTrigger.focus();
    await page.keyboard.press('Enter');
    await expect(textInput1).toHaveCSS(...FOCUS_OUTLINE_CSS);
    await expect(textInput1).not.toHaveCSS(...FOCUS_BORDER_CSS);
    await page.keyboard.press('Tab');
    await expect(textInput2).toHaveCSS(...FOCUS_OUTLINE_CSS);
    await expect(textInput2).not.toHaveCSS(...FOCUS_BORDER_CSS);
    await textInput3.click();
    await expect(textInput3).not.toHaveCSS(...FOCUS_OUTLINE_CSS);
    await expect(textInput3).toHaveCSS(...FOCUS_BORDER_CSS);
});

test('should not render focus visible input on click', async ({ mount, page }) => {
    const component = await mount('Flyout/FocusVisibleInputOnEnterPress');
    const tooltipTrigger = page.getByTestId(FLYOUT_TRIGGER_TEST_ID);
    const textInput1 = page.getByTestId(TEXT_INPUT_TEST_ID_1);
    const textInput2 = page.getByTestId(TEXT_INPUT_TEST_ID_2);
    const textInput3 = page.getByTestId(TEXT_INPUT_TEST_ID_3);
    await expect(component).toBeVisible();
    await expect(tooltipTrigger).toBeVisible();
    await tooltipTrigger.focus();
    await tooltipTrigger.click();
    await expect(textInput1).not.toHaveCSS(...FOCUS_OUTLINE_CSS);
    await expect(textInput1).toHaveCSS(...FOCUS_BORDER_CSS);
    await textInput2.click();
    await expect(textInput2).not.toHaveCSS(...FOCUS_OUTLINE_CSS);
    await expect(textInput2).toHaveCSS(...FOCUS_BORDER_CSS);
    await page.keyboard.press('Tab');
    await expect(textInput3).toHaveCSS(...FOCUS_OUTLINE_CSS);
    await expect(textInput3).not.toHaveCSS(...FOCUS_BORDER_CSS);
});

test('should render with spacious trigger offset', async ({ mount, page }) => {
    const component = await mount('Flyout/SpaciousTriggerOffset');
    await expect(component).toBeVisible();
    await expect(page.getByTestId(FLYOUT_TRIGGER_TEST_ID)).toBeVisible();
    await expect(page.getByTestId(FLYOUT_CONTENT_TEST_ID)).toBeVisible();
    const triggerElementBoundingBox = await page.getByTestId(FLYOUT_TRIGGER_TEST_ID).boundingBox();
    const contentElementBoundingBox = await page.getByTestId(FLYOUT_CONTENT_TEST_ID).boundingBox();
    expect(triggerElementBoundingBox && contentElementBoundingBox).toBeTruthy();
    if (triggerElementBoundingBox && contentElementBoundingBox) {
        expect(contentElementBoundingBox.y).toBe(triggerElementBoundingBox.y + triggerElementBoundingBox.height + 16);
    }
});

test('should call onEscapeKeyDown when escape is pressed', async ({ mount, page }) => {
    const onEscapeKeyDown = sinon.spy();
    await mount<typeof CallOnEscapeKeyDownWhenEscape>('Flyout/CallOnEscapeKeyDownWhenEscape', { onEscapeKeyDown });

    const contentElement = page.getByTestId(FLYOUT_CONTENT_TEST_ID);
    await expect(contentElement).toBeVisible();
    expect(onEscapeKeyDown.callCount).toBe(0);
    await page.keyboard.press('Escape');
    expect(onEscapeKeyDown.callCount).toBe(1);
});

test('should prevent flyout close when onEscapeKeyDown calls preventDefault', async ({ mount, page }) => {
    const onEscapeKeyDown = sinon.spy();
    await mount<typeof PreventFlyoutCloseWhenOnEscapeKeyDown>('Flyout/PreventFlyoutCloseWhenOnEscapeKeyDown', {
        onEscapeKeyDown,
    });

    const contentElement = page.getByTestId(FLYOUT_CONTENT_TEST_ID);
    await expect(contentElement).toBeVisible();
    expect(onEscapeKeyDown.callCount).toBe(0);
    await page.keyboard.press('Escape');
    expect(onEscapeKeyDown.callCount).toBe(1);
    // Flyout should still be visible because we prevented the default behavior
    await expect(contentElement).toBeVisible();
});

test('should call onCloseAutoFocus when the flyout closes', async ({ mount, page }) => {
    const onCloseAutoFocus = sinon.spy();
    await mount<typeof CallOnCloseAutoFocusWhenTheFlyout>('Flyout/CallOnCloseAutoFocusWhenTheFlyout', {
        onCloseAutoFocus,
    });

    const flyoutTrigger = page.getByTestId(FLYOUT_TRIGGER_TEST_ID);
    const flyoutContent = page.getByTestId(FLYOUT_CONTENT_TEST_ID);
    await flyoutTrigger.click();
    await expect(flyoutContent).toBeVisible();
    expect(onCloseAutoFocus.callCount).toBe(0);
    await page.keyboard.press('Escape');
    await expect(flyoutContent).not.toBeVisible();
    await expect.poll(() => onCloseAutoFocus.callCount).toBe(1);
    await expect(flyoutTrigger).toBeFocused();
});

test('should allow redirecting focus when onCloseAutoFocus calls preventDefault', async ({ mount, page }) => {
    await mount('Flyout/AllowRedirectingFocusWhenOnCloseAutoFocus');

    const flyoutTrigger = page.getByTestId(FLYOUT_TRIGGER_TEST_ID);
    const flyoutContent = page.getByTestId(FLYOUT_CONTENT_TEST_ID);
    await flyoutTrigger.click();
    await expect(flyoutContent).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(flyoutContent).not.toBeVisible();
    await expect(page.getByTestId('focus-target')).toBeFocused();
    await expect(flyoutTrigger).not.toBeFocused();
});

test('should call onInteractOutside and close when clicking outside the flyout', async ({ mount, page }) => {
    const onInteractOutside = sinon.spy();
    await mount<typeof CallOnInteractOutsideAndCloseWhenClicking>('Flyout/CallOnInteractOutsideAndCloseWhenClicking', {
        onInteractOutside,
    });

    const flyoutContent = page.getByTestId(FLYOUT_CONTENT_TEST_ID);
    await page.getByTestId(FLYOUT_TRIGGER_TEST_ID).click();
    await expect(flyoutContent).toBeVisible();
    expect(onInteractOutside.callCount).toBe(0);
    // Radix arms its outside-press dismissal a task after opening.
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await page.mouse.click(OUTSIDE_CLICK_POSITION, OUTSIDE_CLICK_POSITION);
    await expect(flyoutContent).not.toBeVisible();
    expect(onInteractOutside.callCount).toBeGreaterThan(0);
});

test('should keep the flyout open when onInteractOutside calls preventDefault', async ({ mount, page }) => {
    await mount('Flyout/KeepTheFlyoutOpenWhenOnInteractOutside');

    const flyoutContent = page.getByTestId(FLYOUT_CONTENT_TEST_ID);
    await page.getByTestId(FLYOUT_TRIGGER_TEST_ID).click();
    await expect(flyoutContent).toBeVisible();
    // Radix arms its outside-press dismissal a task after opening.
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await page.mouse.click(OUTSIDE_CLICK_POSITION, OUTSIDE_CLICK_POSITION);
    await expect(page.getByTestId(BLOCKED_COUNT_TEST_ID)).not.toHaveText('0');
    await expect(flyoutContent).toBeVisible();
});

test('should set aria-label on the flyout content', async ({ mount, page }) => {
    await mount('Flyout/SetAriaLabelOnTheFlyoutContent');

    await page.getByTestId(FLYOUT_TRIGGER_TEST_ID).click();
    await expect(page.getByTestId(FLYOUT_CONTENT_TEST_ID)).toHaveAttribute('aria-label', FLYOUT_ARIA_LABEL);
});

test('should wrap Shift+Tab from a SegmentedControl item to the last control and keep the flyout open', async ({
    mount,
    page,
}) => {
    await mount('Flyout/WrapShiftTabFromASegmentedControlItem');

    await page.getByTestId(FLYOUT_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('radio', { name: 'M' })).toBeFocused();

    await page.keyboard.press('Shift+Tab');

    await expect(page.getByTestId('flyout-switch')).toBeFocused();
    await expect(page.getByTestId(FLYOUT_CONTENT_TEST_ID)).toBeVisible();
});

test('should wrap Tab from the last control to the SegmentedControl item', async ({ mount, page }) => {
    await mount('Flyout/WrapShiftTabFromASegmentedControlItem');

    await page.getByTestId(FLYOUT_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('radio', { name: 'M' })).toBeFocused();
    await page.getByTestId('flyout-switch').focus();

    await page.keyboard.press('Tab');

    await expect(page.getByRole('radio', { name: 'M' })).toBeFocused();
    await expect(page.getByTestId(FLYOUT_CONTENT_TEST_ID)).toBeVisible();
});

test('should wrap Shift+Tab from a RadioList radio to the last control and keep the flyout open', async ({
    mount,
    page,
}) => {
    await mount('Flyout/WrapShiftTabFromARadioListRadio');

    await page.getByTestId(FLYOUT_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('radio', { name: 'Option A' })).toBeFocused();

    await page.keyboard.press('Shift+Tab');

    await expect(page.getByTestId('flyout-last-button')).toBeFocused();
    await expect(page.getByTestId(FLYOUT_CONTENT_TEST_ID)).toBeVisible();
});

test('should keep Shift+Tab and Tab wrapping between plain buttons', async ({ mount, page }) => {
    await mount('Flyout/KeepShiftTabAndTabWrappingBetweenPlain');

    await page.getByTestId(FLYOUT_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('flyout-button-a')).toBeFocused();
    await page.getByTestId('flyout-button-b').focus();

    await page.keyboard.press('Shift+Tab');
    await expect(page.getByTestId('flyout-button-a')).toBeFocused();

    await page.keyboard.press('Shift+Tab');
    await expect(page.getByTestId('flyout-button-b')).toBeFocused();
    await expect(page.getByTestId(FLYOUT_CONTENT_TEST_ID)).toBeVisible();
});

test('should keep focus on the selected item when a SegmentedControl is the only control', async ({ mount, page }) => {
    await mount('Flyout/KeepFocusOnTheSelectedItem');

    await page.getByTestId(FLYOUT_TRIGGER_TEST_ID).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('radio', { name: 'M' })).toBeFocused();

    await page.keyboard.press('Shift+Tab');

    await expect(page.getByRole('radio', { name: 'M' })).toBeFocused();
    await expect(page.getByTestId(FLYOUT_CONTENT_TEST_ID)).toBeVisible();
});
