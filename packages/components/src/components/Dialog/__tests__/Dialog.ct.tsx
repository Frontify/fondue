/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';
import sinon from 'sinon';

import { FOCUS_BORDER_CSS, FOCUS_OUTLINE_CSS } from '#/helpers/constants';

import {
    type CallEventHandlerOnOpenAndClose,
    type CallOnEscapeKeyDownWhenEscape,
    type CloseInnerDialogBeforeOuterDialogWhenEscape,
    type ForwardOnEscapeKeyDownWhenDismissable,
    type PreventDialogCloseWhenOnEscapeKeyDown,
} from './Dialog.ct.fixtures';

const DIALOG_TRIGGER_TEXT = 'Click Me';
const DIALOG_TRIGGER_TEST_ID = 'fondue-dialog-trigger';

const DIALOG_HEADER_TEST_ID = 'fondue-dialog-header';
const DIALOG_HEADER_CLOSE_TEST_ID = 'fondue-dialog-header-close';
const DIALOG_BODY_TEXT = 'Dialog Body';
const DIALOG_BODY_TEST_ID = 'fondue-dialog-body';

const DIALOG_FOOTER_TEST_ID = 'fondue-dialog-footer';
const DIALOG_CONTENT_TEST_ID = 'fondue-dialog-content';
const DIALOG_SIDE_CONTENT_TEST_ID = 'fondue-dialog-side-content';
const TEXT_INPUT_TEST_ID_1 = 'fondue-text-input-1';
const TEXT_INPUT_TEST_ID_2 = 'fondue-text-input-2';
const TEXT_INPUT_TEST_ID_3 = 'fondue-text-input-3';

test('should render without error', async ({ mount }) => {
    const component = await mount('Dialog/Default');
    await expect(component).toBeVisible();
    await expect(component).toContainText(DIALOG_TRIGGER_TEXT);
});

test('should render no padding', async ({ mount, page }) => {
    await mount('Dialog/NoPadding');
    const dialogContent = page.getByTestId(DIALOG_CONTENT_TEST_ID);
    await expect(dialogContent.getByTestId(DIALOG_HEADER_TEST_ID)).toHaveCSS('padding', '0px');
    await expect(dialogContent.getByTestId(DIALOG_BODY_TEST_ID)).toHaveCSS('padding', '0px');
    await expect(dialogContent.getByTestId(DIALOG_FOOTER_TEST_ID)).toHaveCSS('padding', '0px');
});

test('should render tight padding', async ({ mount, page }) => {
    await mount('Dialog/TightPadding');
    const dialogContent = page.getByTestId(DIALOG_CONTENT_TEST_ID);
    await expect(dialogContent.getByTestId(DIALOG_HEADER_TEST_ID)).toHaveCSS('padding', '8px');
    await expect(dialogContent.getByTestId(DIALOG_BODY_TEST_ID)).toHaveCSS('padding', '8px');
    await expect(dialogContent.getByTestId(DIALOG_FOOTER_TEST_ID)).toHaveCSS('padding', '8px');
});

test('should render compact padding', async ({ mount, page }) => {
    await mount('Dialog/CompactPadding');
    const dialogContent = page.getByTestId(DIALOG_CONTENT_TEST_ID);
    await expect(dialogContent.getByTestId(DIALOG_HEADER_TEST_ID)).toHaveCSS('padding', '16px');
    await expect(dialogContent.getByTestId(DIALOG_BODY_TEST_ID)).toHaveCSS('padding', '8px 16px');
    await expect(dialogContent.getByTestId(DIALOG_FOOTER_TEST_ID)).toHaveCSS('padding', '16px');
});

test('should render comfortable padding', async ({ mount, page }) => {
    await mount('Dialog/ComfortablePadding');
    const dialogContent = page.getByTestId(DIALOG_CONTENT_TEST_ID);
    await expect(dialogContent.getByTestId(DIALOG_HEADER_TEST_ID)).toHaveCSS('padding', '24px');
    await expect(dialogContent.getByTestId(DIALOG_BODY_TEST_ID)).toHaveCSS('padding', '16px 24px');
    await expect(dialogContent.getByTestId(DIALOG_FOOTER_TEST_ID)).toHaveCSS('padding', '24px');
});

test('should render spacious padding', async ({ mount, page }) => {
    await mount('Dialog/SpaciousPadding');
    const dialogContent = page.getByTestId(DIALOG_CONTENT_TEST_ID);
    await expect(dialogContent.getByTestId(DIALOG_HEADER_TEST_ID)).toHaveCSS('padding', '40px');
    await expect(dialogContent.getByTestId(DIALOG_BODY_TEST_ID)).toHaveCSS('padding', '24px 40px');
    await expect(dialogContent.getByTestId(DIALOG_FOOTER_TEST_ID)).toHaveCSS('padding', '40px');
});

test('should render trigger element', async ({ mount, page }) => {
    await mount('Dialog/TriggerElement');
    const triggerElement = page.getByTestId(DIALOG_TRIGGER_TEST_ID);
    await expect(triggerElement).toBeVisible();
    await expect(triggerElement).toContainText(DIALOG_TRIGGER_TEXT);
});

test('should open on trigger click', async ({ mount, page }) => {
    await mount('Dialog/TriggerElement');
    const triggerElement = page.getByTestId(DIALOG_TRIGGER_TEST_ID);
    const contentElement = page.getByTestId(DIALOG_CONTENT_TEST_ID);
    await expect(triggerElement).toBeVisible();
    await expect(contentElement).not.toBeVisible();
    await triggerElement.click();
    await expect(contentElement).toBeVisible();
});

test('should close on close button click', async ({ mount, page }) => {
    await mount('Dialog/TriggerElement');
    const triggerElement = page.getByTestId(DIALOG_TRIGGER_TEST_ID);
    const contentElement = page.getByTestId(DIALOG_CONTENT_TEST_ID);
    const closeElement = page.getByTestId(DIALOG_HEADER_CLOSE_TEST_ID);
    await expect(triggerElement).toBeVisible();
    await expect(contentElement).not.toBeVisible();
    await triggerElement.click();
    await expect(contentElement).toBeVisible();
    await closeElement.click();
    await expect(contentElement).not.toBeVisible();
});

test('should open show open from prop', async ({ mount, page }) => {
    await mount('Dialog/OpenShowOpenFromProp');
    const triggerElement = page.getByTestId(DIALOG_TRIGGER_TEST_ID);
    const contentElement = page.getByTestId(DIALOG_CONTENT_TEST_ID);
    await expect(triggerElement).toBeVisible();
    await expect(contentElement).toBeVisible();
});

test('should call event handler on open and close', async ({ mount, page }) => {
    const onOpenChange = sinon.spy();
    await mount<typeof CallEventHandlerOnOpenAndClose>('Dialog/CallEventHandlerOnOpenAndClose', { onOpenChange });
    const triggerElement = page.getByTestId(DIALOG_TRIGGER_TEST_ID);
    const closeElement = page.getByTestId(DIALOG_HEADER_CLOSE_TEST_ID);
    expect(onOpenChange.callCount).toBe(0);
    await triggerElement.click();
    expect(onOpenChange.callCount).toBe(1);
    await closeElement.click();
    expect(onOpenChange.callCount).toBe(2);
});

test('should render the header close button as a single tab stop', async ({ mount, page }) => {
    await mount('Dialog/HeaderCloseButtonAsASingleTabStop');
    await page.getByTestId(DIALOG_TRIGGER_TEST_ID).click();
    const closeElement = page.getByTestId(DIALOG_HEADER_CLOSE_TEST_ID);
    await expect(closeElement).toBeVisible();
    await expect(closeElement.locator('button')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Close' })).toHaveCount(1);
});

test('should show layout elements', async ({ mount, page }) => {
    await mount('Dialog/OpenShowOpenFromProp');
    const sideContentElement = page.getByTestId(DIALOG_SIDE_CONTENT_TEST_ID);
    const headerElement = page.getByTestId(DIALOG_HEADER_TEST_ID);
    const bodyElement = page.getByTestId(DIALOG_BODY_TEST_ID);
    const footerElement = page.getByTestId(DIALOG_FOOTER_TEST_ID);
    await expect(sideContentElement).toBeVisible();
    await expect(headerElement).toBeVisible();
    await expect(bodyElement).toBeVisible();
    await expect(footerElement).toBeVisible();
});

test('should render focus visible input on enter press', async ({ mount, page }) => {
    const component = await mount('Dialog/FocusVisibleInputOnEnterPress');
    const dialogTrigger = page.getByTestId(DIALOG_TRIGGER_TEST_ID);
    const textInput1 = page.getByTestId(TEXT_INPUT_TEST_ID_1);
    const textInput2 = page.getByTestId(TEXT_INPUT_TEST_ID_2);
    const textInput3 = page.getByTestId(TEXT_INPUT_TEST_ID_3);
    await expect(component).toBeVisible();
    await expect(dialogTrigger).toBeVisible();
    await dialogTrigger.focus();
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
    const component = await mount('Dialog/FocusVisibleInputOnEnterPress');
    const dialogTrigger = page.getByTestId(DIALOG_TRIGGER_TEST_ID);
    const textInput1 = page.getByTestId(TEXT_INPUT_TEST_ID_1);
    const textInput2 = page.getByTestId(TEXT_INPUT_TEST_ID_2);
    const textInput3 = page.getByTestId(TEXT_INPUT_TEST_ID_3);
    await expect(component).toBeVisible();
    await expect(dialogTrigger).toBeVisible();
    await dialogTrigger.focus();
    await dialogTrigger.click();
    await expect(textInput1).not.toHaveCSS(...FOCUS_OUTLINE_CSS);
    await expect(textInput1).toHaveCSS(...FOCUS_BORDER_CSS);
    await textInput2.click();
    await expect(textInput2).not.toHaveCSS(...FOCUS_OUTLINE_CSS);
    await expect(textInput2).toHaveCSS(...FOCUS_BORDER_CSS);
    await page.keyboard.press('Tab');
    await expect(textInput3).toHaveCSS(...FOCUS_OUTLINE_CSS);
    await expect(textInput3).not.toHaveCSS(...FOCUS_BORDER_CSS);
});

test('should render borders on footer and header by default', async ({ mount, page }) => {
    await mount('Dialog/BordersOnFooterAndHeaderByDefault');
    const headerElement = page.getByTestId(DIALOG_HEADER_TEST_ID);
    const footerElement = page.getByTestId(DIALOG_FOOTER_TEST_ID);
    const headerBorderWidth = await headerElement.evaluate(
        (element) => getComputedStyle(element, '::after').borderTopWidth,
    );
    const footerBorderWidth = await footerElement.evaluate(
        (element) => getComputedStyle(element, '::before').borderTopWidth,
    );
    expect(headerBorderWidth).toBe('1px');
    expect(footerBorderWidth).toBe('1px');
});

test('should not render borders when showBorder is false', async ({ mount, page }) => {
    await mount('Dialog/NotRenderBordersWhenShowBorderIsFalse');
    const headerElement = page.getByTestId(DIALOG_HEADER_TEST_ID);
    const footerElement = page.getByTestId(DIALOG_FOOTER_TEST_ID);
    await expect(headerElement).not.toHaveCSS('border-bottom-width', '1px');
    await expect(footerElement).not.toHaveCSS('border-top-width', '1px');
});

test('should have its content to expand to max width set by user', async ({ mount, page }) => {
    await mount('Dialog/HaveItsContentToExpandToMaxWidth');

    const contentElement = page.getByTestId(DIALOG_CONTENT_TEST_ID);
    await expect(contentElement).toHaveCSS('max-width', '810px');
    await expect(contentElement).toHaveCSS('width', '810px');
});

test('should render fit size by default', async ({ mount, page }) => {
    await mount('Dialog/FitSizeByDefault');
    const contentElement = page.getByTestId(DIALOG_CONTENT_TEST_ID);
    await expect(contentElement).toHaveAttribute('data-dialog-size', 'fit');
});

test('should render fullscreen size', async ({ mount, page }) => {
    await mount('Dialog/FullscreenSize');
    const contentElement = page.getByTestId(DIALOG_CONTENT_TEST_ID);
    await expect(contentElement).toHaveAttribute('data-dialog-size', 'fullscreen');

    // Fullscreen expands the dialog to the viewport minus a 2rem (32px) inset.
    const viewport = page.viewportSize();
    expect(viewport).not.toBeNull();
    if (viewport) {
        await expect(contentElement).toHaveCSS('width', `${viewport.width - 32}px`);
        await expect(contentElement).toHaveCSS('height', `${viewport.height - 32}px`);
    }
});

test('should focus first input in body when dialog opens', async ({ mount, page }) => {
    const component = await mount('Dialog/FocusFirstInputInBodyWhenDialogOpens');

    const dialogTrigger = page.getByTestId(DIALOG_TRIGGER_TEST_ID);

    await expect(component).toBeVisible();
    await expect(dialogTrigger).toBeVisible();

    await dialogTrigger.focus();
    await page.keyboard.press('Enter');

    const textInput1 = page.getByTestId(TEXT_INPUT_TEST_ID_1);

    await expect(textInput1).toBeFocused();
});

test('should not focus the tooltip trigger when dialog opens', async ({ mount, page }) => {
    const component = await mount('Dialog/NotFocusTheTooltipTriggerWhenDialogOpens');

    const dialogTrigger = page.getByTestId(DIALOG_TRIGGER_TEST_ID);

    await expect(component).toBeVisible();

    await dialogTrigger.focus();
    await page.keyboard.press('Enter');

    await expect(page.getByTestId('tooltip-trigger')).not.toBeFocused();
    await expect(page.getByTestId(TEXT_INPUT_TEST_ID_1)).toBeFocused();
});

test('should focus first button in footer when body has no focusable elements', async ({ mount, page }) => {
    const component = await mount('Dialog/FocusFirstButtonInFooterWhenBody');

    const dialogTrigger = page.getByTestId(DIALOG_TRIGGER_TEST_ID);

    await expect(component).toBeVisible();
    await expect(dialogTrigger).toBeVisible();

    await dialogTrigger.focus();
    await page.keyboard.press('Enter');

    const firstFooterButton = page.getByTestId('footer-button-1');
    await expect(firstFooterButton).toBeFocused();
});

test('should call onEscapeKeyDown when escape is pressed', async ({ mount, page }) => {
    const onEscapeKeyDown = sinon.spy();
    await mount<typeof CallOnEscapeKeyDownWhenEscape>('Dialog/CallOnEscapeKeyDownWhenEscape', { onEscapeKeyDown });

    const contentElement = page.getByTestId(DIALOG_CONTENT_TEST_ID);
    await expect(contentElement).toBeVisible();
    expect(onEscapeKeyDown.callCount).toBe(0);
    await page.keyboard.press('Escape');
    expect(onEscapeKeyDown.callCount).toBe(1);
});

test('should prevent dialog close when onEscapeKeyDown calls preventDefault', async ({ mount, page }) => {
    const onEscapeKeyDown = sinon.spy();
    await mount<typeof PreventDialogCloseWhenOnEscapeKeyDown>('Dialog/PreventDialogCloseWhenOnEscapeKeyDown', {
        onEscapeKeyDown,
    });

    const contentElement = page.getByTestId(DIALOG_CONTENT_TEST_ID);
    await expect(contentElement).toBeVisible();
    expect(onEscapeKeyDown.callCount).toBe(0);
    await page.keyboard.press('Escape');
    expect(onEscapeKeyDown.callCount).toBe(1);
    // Dialog should still be visible because we prevented the default behavior
    await expect(contentElement).toBeVisible();
});

test('should close nested dropdown before dialog when escape is pressed', async ({ mount, page }) => {
    await mount('Dialog/CloseNestedDropdownBeforeDialogWhenEscape');

    // Open the dialog
    const dialogTrigger = page.getByTestId('dialog-trigger');
    await dialogTrigger.click();

    const dialogContent = page.getByTestId(DIALOG_CONTENT_TEST_ID);
    await expect(dialogContent).toBeVisible();

    // Open the nested dropdown
    const dropdownTrigger = page.getByTestId('nested-dropdown-trigger');
    await dropdownTrigger.click();
    const dropdownContent = page.getByTestId('nested-dropdown-content');
    await expect(dropdownContent).toBeVisible();

    // First escape should close the dropdown
    await page.keyboard.press('Escape');
    await expect(dropdownContent).not.toBeVisible();
    await expect(dialogContent).toBeVisible();

    // Second escape should close the dialog
    await page.keyboard.press('Escape');
    await expect(dialogContent).not.toBeVisible();
});

test('should not close on escape when dismissable is false', async ({ mount, page }) => {
    await mount('Dialog/NotCloseOnEscapeWhenDismissableIsFalse');

    const contentElement = page.getByTestId(DIALOG_CONTENT_TEST_ID);
    await expect(contentElement).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(contentElement).toBeVisible();
});

test('should not close on underlay click when dismissable is false', async ({ mount, page }) => {
    await mount('Dialog/NotCloseOnUnderlayClickWhenDismissable');

    const contentElement = page.getByTestId(DIALOG_CONTENT_TEST_ID);
    await expect(contentElement).toBeVisible();

    // Click the underlay (outside the dialog content)
    await page.mouse.click(10, 10);
    await expect(contentElement).toBeVisible();
});

test('should still close via Dialog.Close when dismissable is false', async ({ mount, page }) => {
    await mount('Dialog/StillCloseViaDialogCloseWhenDismissable');

    const triggerElement = page.getByTestId(DIALOG_TRIGGER_TEST_ID);
    const contentElement = page.getByTestId(DIALOG_CONTENT_TEST_ID);
    const closeElement = page.getByTestId(DIALOG_HEADER_CLOSE_TEST_ID);

    await triggerElement.click();
    await expect(contentElement).toBeVisible();

    await closeElement.click();
    await expect(contentElement).not.toBeVisible();
});

test('should forward onEscapeKeyDown when dismissable is false', async ({ mount, page }) => {
    const onEscapeKeyDown = sinon.spy();
    await mount<typeof ForwardOnEscapeKeyDownWhenDismissable>('Dialog/ForwardOnEscapeKeyDownWhenDismissable', {
        onEscapeKeyDown,
    });

    const contentElement = page.getByTestId(DIALOG_CONTENT_TEST_ID);
    await expect(contentElement).toBeVisible();
    expect(onEscapeKeyDown.callCount).toBe(0);
    await page.keyboard.press('Escape');
    expect(onEscapeKeyDown.callCount).toBe(1);
    await expect(contentElement).toBeVisible();
});

test('should close inner dialog before outer dialog when escape is pressed in nested dialogs', async ({
    mount,
    page,
}) => {
    const outerOnEscapeKeyDown = sinon.spy();
    const innerOnEscapeKeyDown = sinon.spy();

    await mount<typeof CloseInnerDialogBeforeOuterDialogWhenEscape>(
        'Dialog/CloseInnerDialogBeforeOuterDialogWhenEscape',
        { outerOnEscapeKeyDown, innerOnEscapeKeyDown },
    );

    // Open the outer dialog
    const outerTrigger = page.getByTestId('outer-dialog-trigger');
    await outerTrigger.click();

    const outerDialogContent = page.getByTestId('outer-dialog-content');
    await expect(outerDialogContent).toBeVisible();

    // Open the inner dialog
    const innerTrigger = page.getByTestId('inner-dialog-trigger');
    await innerTrigger.click();

    const innerDialogContent = page.getByTestId('inner-dialog-content');
    await expect(innerDialogContent).toBeVisible();

    // Both dialogs should be visible
    await expect(outerDialogContent).toBeVisible();
    await expect(innerDialogContent).toBeVisible();

    // First escape should close the inner dialog
    await innerDialogContent.press('Escape');
    await expect(innerDialogContent).not.toBeVisible();
    await expect(outerDialogContent).toBeVisible();
    await expect.poll(() => innerOnEscapeKeyDown.callCount).toBe(1);
    expect(outerOnEscapeKeyDown.callCount).toBe(0);

    // Second escape should close the outer dialog
    await outerDialogContent.press('Escape');
    await expect(outerDialogContent).not.toBeVisible();
    await expect.poll(() => outerOnEscapeKeyDown.callCount).toBe(1);
});

test('should portal into document.body by default', async ({ mount, page }) => {
    await mount('Dialog/PortalIntoDocumentBodyByDefault');

    await expect(page.getByTestId(DIALOG_CONTENT_TEST_ID)).toBeVisible();
    await expect(page.locator('#root').getByTestId(DIALOG_CONTENT_TEST_ID)).toHaveCount(0);
});

test('should render inside the given container', async ({ mount, page }) => {
    await mount('Dialog/InsideTheGivenContainer');

    const dialogContent = page.getByTestId('custom-container').getByTestId(DIALOG_CONTENT_TEST_ID);
    await expect(dialogContent).toBeVisible();
    await expect(dialogContent).toContainText(DIALOG_BODY_TEXT);
});
