/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';
import * as sinon from 'sinon';

import {
    type NotSubmitFormWhenClickingTooltipTrigger,
    type SubmitFormWhenClickingTooltipTrigger,
    type TriggerCallbackOnOpenStateChange,
} from './Tooltip.ct.fixtures';

const TOOLTIP_TRIGGER_TEST_ID = 'fondue-tooltip-trigger';
const TOOLTIP_CONTENT_TEST_ID = 'fondue-tooltip-content';

const BUTTON_TEST_ID = 'fondue-button';

test('should render without error', async ({ mount }) => {
    const component = await mount('Tooltip/Default');
    await expect(component).toBeVisible();
});

test('should appear on hover', async ({ mount, page }) => {
    const component = await mount('Tooltip/AppearOnHover');
    const tooltipContent = page.getByTestId(TOOLTIP_CONTENT_TEST_ID);
    await expect(component).toBeVisible();
    await component.getByTestId(TOOLTIP_TRIGGER_TEST_ID).hover();
    await expect(tooltipContent).toBeVisible();
});

test('should have correct padding spacious', async ({ mount, page }) => {
    const component = await mount('Tooltip/HaveCorrectPaddingSpacious');
    const tooltipContent = page.getByTestId(TOOLTIP_CONTENT_TEST_ID);
    await expect(component).toBeVisible();
    await component.getByTestId(TOOLTIP_TRIGGER_TEST_ID).hover();
    await expect(tooltipContent).toBeVisible();
    await expect(tooltipContent).toHaveCSS('padding', '8px 12px');
});

test('should have correct padding compact', async ({ mount, page }) => {
    const component = await mount('Tooltip/HaveCorrectPaddingCompact');
    const tooltipContent = page.getByTestId(TOOLTIP_CONTENT_TEST_ID);
    await expect(component).toBeVisible();
    await component.getByTestId(TOOLTIP_TRIGGER_TEST_ID).hover();
    await expect(tooltipContent).toBeVisible();
    await expect(tooltipContent).toHaveCSS('padding', '4px 8px');
});

test('should have correct max width', async ({ mount, page }) => {
    const component = await mount('Tooltip/AppearOnHover');
    const tooltipContent = page.getByTestId(TOOLTIP_CONTENT_TEST_ID);
    await expect(component).toBeVisible();
    await component.getByTestId(TOOLTIP_TRIGGER_TEST_ID).hover();
    await expect(tooltipContent).toBeVisible();
    await expect(tooltipContent).toHaveCSS('max-width', '192px');
});

test('should have custom max width', async ({ mount, page }) => {
    const component = await mount('Tooltip/HaveCustomMaxWidth');
    const tooltipContent = page.getByTestId(TOOLTIP_CONTENT_TEST_ID);
    await expect(component).toBeVisible();
    await component.getByTestId(TOOLTIP_TRIGGER_TEST_ID).hover();
    await expect(tooltipContent).toBeVisible();
    await expect(tooltipContent).toHaveCSS('max-width', '400px');
});

test('should show on correct default side top', async ({ mount, page }) => {
    const component = await mount('Tooltip/ShowOnCorrectDefaultSideTop');
    const tooltipContent = page.getByTestId(TOOLTIP_CONTENT_TEST_ID);
    await expect(component).toBeVisible();
    const tooltipTrigger = page.getByTestId(TOOLTIP_TRIGGER_TEST_ID);
    await tooltipTrigger.hover();
    await expect(tooltipContent).toBeVisible();
    const tooltipTriggerRect = await tooltipTrigger.boundingBox();
    const tooltipContentRect = await tooltipContent.boundingBox();
    if (tooltipContentRect && tooltipTriggerRect) {
        expect(tooltipContentRect.y + tooltipContentRect.height).toBeLessThan(tooltipTriggerRect.y);
    } else {
        throw new Error('Bounding boxes are undefined');
    }
});

test('should show on custom side top', async ({ mount, page }) => {
    const component = await mount('Tooltip/ShowOnCustomSideTop');
    const tooltipContent = page.getByTestId(TOOLTIP_CONTENT_TEST_ID);
    await expect(component).toBeVisible();
    const tooltipTrigger = page.getByTestId(TOOLTIP_TRIGGER_TEST_ID);
    await tooltipTrigger.hover();
    await expect(tooltipContent).toBeVisible();
    const tooltipTriggerRect = await tooltipTrigger.boundingBox();
    const tooltipContentRect = await tooltipContent.boundingBox();
    if (tooltipContentRect && tooltipTriggerRect) {
        expect(tooltipContentRect.y + tooltipContentRect.height).toBeLessThan(tooltipTriggerRect.y);
    } else {
        throw new Error('Bounding boxes are undefined');
    }
});

test('should show on custom side bottom', async ({ mount, page }) => {
    const component = await mount('Tooltip/ShowOnCustomSideBottom');
    const tooltipContent = page.getByTestId(TOOLTIP_CONTENT_TEST_ID);
    await expect(component).toBeVisible();
    const tooltipTrigger = page.getByTestId(TOOLTIP_TRIGGER_TEST_ID);
    await tooltipTrigger.hover();
    await expect(tooltipContent).toBeVisible();
    const tooltipTriggerRect = await tooltipTrigger.boundingBox();
    const tooltipContentRect = await tooltipContent.boundingBox();
    if (tooltipContentRect && tooltipTriggerRect) {
        expect(tooltipTriggerRect.y + tooltipTriggerRect.height).toBeLessThan(tooltipContentRect.y);
    } else {
        throw new Error('Bounding boxes are undefined');
    }
});

test('should show on custom side left', async ({ mount, page }) => {
    const component = await mount('Tooltip/ShowOnCustomSideLeft');
    const tooltipContent = page.getByTestId(TOOLTIP_CONTENT_TEST_ID);
    await expect(component).toBeVisible();
    const tooltipTrigger = page.getByTestId(TOOLTIP_TRIGGER_TEST_ID);
    await tooltipTrigger.hover();
    await expect(tooltipContent).toBeVisible();
    const tooltipTriggerRect = await tooltipTrigger.boundingBox();
    const tooltipContentRect = await tooltipContent.boundingBox();
    if (tooltipContentRect && tooltipTriggerRect) {
        expect(tooltipContentRect.x + tooltipContentRect.width).toBeLessThan(tooltipTriggerRect.x);
    } else {
        throw new Error('Bounding boxes are undefined');
    }
});

test('should show on custom side right', async ({ mount, page }) => {
    const component = await mount('Tooltip/ShowOnCustomSideRight');
    const tooltipContent = page.getByTestId(TOOLTIP_CONTENT_TEST_ID);
    await expect(component).toBeVisible();
    const tooltipTrigger = page.getByTestId(TOOLTIP_TRIGGER_TEST_ID);
    await tooltipTrigger.hover();
    await expect(tooltipContent).toBeVisible();
    const tooltipTriggerRect = await tooltipTrigger.boundingBox();
    const tooltipContentRect = await tooltipContent.boundingBox();
    if (tooltipContentRect && tooltipTriggerRect) {
        expect(tooltipTriggerRect.x + tooltipTriggerRect.width).toBeLessThan(tooltipContentRect.x);
    } else {
        throw new Error('Bounding boxes are undefined');
    }
});

test('should detect left collision and show on the right', async ({ mount, page }) => {
    const component = await mount('Tooltip/DetectLeftCollisionAndShowOnTheRight');
    const tooltipContent = page.getByTestId(TOOLTIP_CONTENT_TEST_ID);
    const tooltipTrigger = page.getByTestId(TOOLTIP_TRIGGER_TEST_ID);
    await expect(component).toBeVisible();
    await tooltipTrigger.hover();
    await expect(tooltipContent).toBeVisible();
    const tooltipTriggerRect = await tooltipTrigger.boundingBox();
    const tooltipContentRect = await tooltipContent.boundingBox();
    if (tooltipContentRect && tooltipTriggerRect) {
        expect(tooltipTriggerRect.x + tooltipTriggerRect.width).toBeLessThan(tooltipContentRect.x);
    } else {
        throw new Error('Bounding boxes are undefined');
    }
});

test('should detect top collision and show on the bottom', async ({ mount, page }) => {
    const component = await mount('Tooltip/DetectTopCollisionAndShowOnTheBottom');
    const tooltipContent = page.getByTestId(TOOLTIP_CONTENT_TEST_ID);
    await expect(component).toBeVisible();
    await component.getByTestId(TOOLTIP_TRIGGER_TEST_ID).hover();
    await expect(tooltipContent).toBeVisible();
    const tooltipTriggerRect = await component.boundingBox();
    const tooltipContentRect = await tooltipContent.boundingBox();
    if (tooltipContentRect && tooltipTriggerRect) {
        expect(tooltipTriggerRect.y + tooltipTriggerRect.height).toBeLessThan(tooltipContentRect.y);
    } else {
        throw new Error('Bounding boxes are undefined');
    }
});

test('should allow for external control of open state', async ({ mount, page }) => {
    const component = await mount('Tooltip/AllowForExternalControlOfOpenState');
    const tooltipContent = page.getByTestId(TOOLTIP_CONTENT_TEST_ID);
    await expect(component).toBeVisible();
    await expect(tooltipContent).toBeVisible();
});

test('should trigger callback on open state change', async ({ mount, page }) => {
    const onOpenChange = sinon.spy();
    const component = await mount<typeof TriggerCallbackOnOpenStateChange>('Tooltip/TriggerCallbackOnOpenStateChange', {
        onOpenChange,
    });
    await expect(component).toBeVisible();
    expect(onOpenChange.callCount).toBe(0);
    await component.getByTestId(TOOLTIP_TRIGGER_TEST_ID).hover();
    await expect(page.getByTestId(TOOLTIP_CONTENT_TEST_ID)).toBeVisible();
    expect(onOpenChange.callCount).toBe(1);
});

test('should not submit form when clicking TooltipTrigger', async ({ mount, page }) => {
    const onSubmit = sinon.spy();
    const component = await mount<typeof NotSubmitFormWhenClickingTooltipTrigger>(
        'Tooltip/NotSubmitFormWhenClickingTooltipTrigger',
        { onSubmit },
    );

    await expect(component).toBeVisible();
    const trigger = page.getByTestId(TOOLTIP_TRIGGER_TEST_ID);
    await trigger.click();
    expect(onSubmit.callCount).toBe(0);
});

test('should submit form when clicking TooltipTrigger with a Button type submit as trigger', async ({
    mount,
    page,
}) => {
    const onSubmit = sinon.spy();
    const component = await mount<typeof SubmitFormWhenClickingTooltipTrigger>(
        'Tooltip/SubmitFormWhenClickingTooltipTrigger',
        { onSubmit },
    );

    await expect(component).toBeVisible();
    const trigger = page.getByTestId(BUTTON_TEST_ID);
    await trigger.click();
    expect(onSubmit.callCount).toBe(1);
});

test('should close when the pointer enters an iframe', async ({ mount, page }) => {
    const component = await mount('Tooltip/CloseWhenThePointerEntersAnIframe');
    const tooltipContent = page.getByTestId(TOOLTIP_CONTENT_TEST_ID);
    await expect(component).toBeVisible();
    await component.getByTestId(TOOLTIP_TRIGGER_TEST_ID).hover();
    await expect(tooltipContent).toBeVisible();

    // Simulate the pointer entering an iframe: the parent document receives a `pointerover`
    // event targeting the iframe element and then stops receiving further pointer events.
    await page.evaluate(() => {
        const iframe = document.createElement('iframe');
        document.body.append(iframe);
        iframe.dispatchEvent(new PointerEvent('pointerover', { bubbles: true }));
    });

    await expect(tooltipContent).toBeHidden();
});

test('should render lang on the tooltip content', async ({ mount, page }) => {
    const component = await mount('Tooltip/LangOnTheTooltipContent');
    await component.getByTestId(TOOLTIP_TRIGGER_TEST_ID).hover();
    await expect(page.getByTestId(TOOLTIP_CONTENT_TEST_ID)).toHaveAttribute('lang', 'fr-CH');
});
