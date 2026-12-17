/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';

import {
    type CallHeaderAction,
    type CorrectlyNavigateWithKeyboard,
    type NotTriggerAccordionWhenClickingButtonInSlot,
} from './Accordion.ct.fixtures';

const ACCORDION_ITEM_CONTENT_ID = '[data-test-id="inner-collapsible-wrap"]';
const ACCORDION_ITEM_ID = '[data-test-id=fondue-accordion-item]';
const ACCORDION_ITEM_TRIGGER_ID = '[data-test-id="fondue-accordion-header"]';

test.describe('Accordion Component', () => {
    test('should render 3 items', async ({ mount }) => {
        const component = await mount('Accordion/Story3Items');

        await expect(component.locator(ACCORDION_ITEM_ID)).toHaveCount(3);
    });

    test('should open item 2', async ({ mount }) => {
        const component = await mount('Accordion/Story3Items');

        await expect(component.locator(ACCORDION_ITEM_CONTENT_ID)).not.toBeVisible();
        await component.getByRole('heading', { name: '2' }).click();
        await expect(component.locator(ACCORDION_ITEM_CONTENT_ID)).toBeVisible();
    });

    test('should call header action', async ({ mount }) => {
        let isClicked = false;

        const onClick = () => (isClicked = true);

        const component = await mount<typeof CallHeaderAction>('Accordion/CallHeaderAction', { onClick });

        expect(isClicked).toBe(false);
        await component.locator(ACCORDION_ITEM_ID).nth(2).click();
        expect(isClicked).toBe(true);
    });

    test('should not have any open section by default', async ({ mount }) => {
        const component = await mount('Accordion/Story3Items');

        await expect(component.locator(ACCORDION_ITEM_ID)).toHaveCount(3);
        await expect(component.locator(ACCORDION_ITEM_CONTENT_ID)).toHaveCount(0);
    });

    test('allows multiple sections to be open by default', async ({ mount }) => {
        const component = await mount('Accordion/AllowsMultipleSectionsToBeOpenByDefault');

        await expect(component.locator(ACCORDION_ITEM_ID)).toHaveCount(3);
        await expect(component.locator(ACCORDION_ITEM_CONTENT_ID)).toHaveCount(2);
        await expect(component.locator(ACCORDION_ITEM_ID).nth(0).locator(ACCORDION_ITEM_CONTENT_ID)).not.toBeVisible();
        await expect(component.locator(ACCORDION_ITEM_ID).nth(1).locator(ACCORDION_ITEM_CONTENT_ID)).toBeVisible();
        await expect(component.locator(ACCORDION_ITEM_ID).nth(2).locator(ACCORDION_ITEM_CONTENT_ID)).toBeVisible();
    });

    test('shows dividers when divider prop is set to true', async ({ mount }) => {
        const component = await mount('Accordion/ShowsDividersWhenDividerPropIsSet');

        await expect(component.locator(ACCORDION_ITEM_CONTENT_ID)).toHaveCSS(
            'border-top',
            '1px solid rgba(135, 135, 129, 0.2)',
        );
    });

    test('does not show dividers between items when divider prop is set to false', async ({ mount }) => {
        const component = await mount('Accordion/DoesNotShowDividersBetweenItemsWhenDivider');

        await expect(component.locator(ACCORDION_ITEM_CONTENT_ID)).not.toHaveCSS(
            'border-top',
            '1px solid rgba(135, 135, 129, 0.2)',
        );
    });

    test('shows borders when border prop is set to true', async ({ mount }) => {
        const wrapper = await mount('Accordion/ShowsBordersWhenBorderPropIsSet');
        const component = wrapper.getByTestId('accordion-root');

        await expect(component).toHaveCSS('border-top', '1px solid rgba(135, 135, 129, 0.2)');
        await expect(component).toHaveCSS('border-bottom', '1px solid rgba(135, 135, 129, 0.2)');
    });

    test('does not show borders when border prop is set to false', async ({ mount }) => {
        const wrapper = await mount('Accordion/DoesNotShowBordersWhenBorderProp');
        const component = wrapper.getByTestId('accordion-root');

        await expect(component).not.toHaveCSS('border-top', '1px solid rgba(135, 135, 129, 0.1)');
        await expect(component).not.toHaveCSS('border-bottom', '1px solid rgba(135, 135, 129, 0.2)');
    });

    test('should correctly navigate with keyboard', async ({ mount }) => {
        const TEXT_INPUT_1 = 'text-input-1';
        const TEXT_INPUT_2 = 'text-input-2';
        const TEXT_INPUT_3 = 'text-input-3';

        const component = await mount<typeof CorrectlyNavigateWithKeyboard>('Accordion/CorrectlyNavigateWithKeyboard', {
            textInput1: TEXT_INPUT_1,
            textInput2: TEXT_INPUT_2,
            textInput3: TEXT_INPUT_3,
        });

        const firstTrigger = component.locator(ACCORDION_ITEM_TRIGGER_ID).first();
        await firstTrigger.waitFor({ state: 'visible' });

        // Focus the first trigger directly to test keyboard navigation
        await firstTrigger.focus();
        await expect(firstTrigger).toBeFocused();
        await expect(component.getByTestId(TEXT_INPUT_1)).not.toBeVisible();
        await firstTrigger.press('Enter');
        await expect(component.getByTestId(TEXT_INPUT_1)).toBeVisible();
    });

    test('should render with custom data test ids', async ({ mount }) => {
        const component = await mount('Accordion/CustomDataTestIds');

        await expect(component.locator('[data-test-id="accordion-custom-test-id"]')).toHaveCount(1);
        await expect(component.locator('[data-test-id="accordion-item-custom-test-id-1"]')).toHaveCount(1);
        await expect(component.locator('[data-test-id="accordion-item-custom-test-id-2"]')).toHaveCount(1);
        await expect(component.locator('[data-test-id="accordion-item-custom-test-id-3"]')).toHaveCount(1);
    });

    test('should render Accordion.Slot button on the right side', async ({ mount }) => {
        const component = await mount('Accordion/AccordionSlotButtonOnTheRightSide');

        const header = component.locator(ACCORDION_ITEM_TRIGGER_ID);
        const slotButton = component.getByTestId('slot-button');

        await expect(slotButton).toBeVisible();
        const headerBox = await header.boundingBox();
        const buttonBox = await slotButton.boundingBox();

        expect(headerBox).not.toBeNull();
        expect(buttonBox).not.toBeNull();
        if (headerBox && buttonBox) {
            expect(buttonBox.x).toBeGreaterThan(headerBox.x);
            expect(buttonBox.x + buttonBox.width).toBeLessThanOrEqual(headerBox.x + headerBox.width);
        }
    });

    test('should not trigger accordion when clicking button in slot', async ({ mount }) => {
        let slotButtonClicked = false;
        const onSlotClick = () => (slotButtonClicked = true);

        const component = await mount<typeof NotTriggerAccordionWhenClickingButtonInSlot>(
            'Accordion/NotTriggerAccordionWhenClickingButtonInSlot',
            { onSlotClick },
        );

        const slotButton = component.getByTestId('slot-button');
        const content = component.locator(ACCORDION_ITEM_CONTENT_ID);
        await expect(content).not.toBeVisible();
        await slotButton.click();
        expect(slotButtonClicked).toBe(true);
        await expect(content).not.toBeVisible();
    });

    test('should adjust header padding based on root padding small', async ({ mount }) => {
        const componentSmall = await mount('Accordion/AdjustHeaderPaddingBasedOnRootPaddingSmall');

        await expect(componentSmall.locator(ACCORDION_ITEM_TRIGGER_ID)).toHaveCSS('padding-left', '16px');
        await expect(componentSmall.locator(ACCORDION_ITEM_TRIGGER_ID)).toHaveCSS('padding-right', '16px');
        await expect(componentSmall.locator(ACCORDION_ITEM_TRIGGER_ID)).toHaveCSS('padding-top', '12px');
        await expect(componentSmall.locator(ACCORDION_ITEM_TRIGGER_ID)).toHaveCSS('padding-bottom', '12px');
    });

    test('should adjust header padding based on root padding medium', async ({ mount }) => {
        const componentSmall = await mount('Accordion/AdjustHeaderPaddingBasedOnRootPaddingMedium');

        await expect(componentSmall.locator(ACCORDION_ITEM_TRIGGER_ID)).toHaveCSS('padding-left', '24px');
        await expect(componentSmall.locator(ACCORDION_ITEM_TRIGGER_ID)).toHaveCSS('padding-right', '24px');
        await expect(componentSmall.locator(ACCORDION_ITEM_TRIGGER_ID)).toHaveCSS('padding-top', '16px');
        await expect(componentSmall.locator(ACCORDION_ITEM_TRIGGER_ID)).toHaveCSS('padding-bottom', '16px');
    });

    test('should adjust header padding based on root padding large', async ({ mount }) => {
        const componentSmall = await mount('Accordion/AdjustHeaderPaddingBasedOnRootPaddingLarge');

        await expect(componentSmall.locator(ACCORDION_ITEM_TRIGGER_ID)).toHaveCSS('padding-left', '32px');
        await expect(componentSmall.locator(ACCORDION_ITEM_TRIGGER_ID)).toHaveCSS('padding-right', '32px');
        await expect(componentSmall.locator(ACCORDION_ITEM_TRIGGER_ID)).toHaveCSS('padding-top', '24px');
        await expect(componentSmall.locator(ACCORDION_ITEM_TRIGGER_ID)).toHaveCSS('padding-bottom', '24px');
    });

    test('should adjust header padding based on root padding none', async ({ mount }) => {
        const componentSmall = await mount('Accordion/AdjustHeaderPaddingBasedOnRootPaddingNone');

        await expect(componentSmall.locator(ACCORDION_ITEM_TRIGGER_ID)).toHaveCSS('padding-left', '0px');
        await expect(componentSmall.locator(ACCORDION_ITEM_TRIGGER_ID)).toHaveCSS('padding-right', '0px');
        await expect(componentSmall.locator(ACCORDION_ITEM_TRIGGER_ID)).toHaveCSS('padding-top', '0px');
        await expect(componentSmall.locator(ACCORDION_ITEM_TRIGGER_ID)).toHaveCSS('padding-bottom', '0px');
    });

    test('keeps the pill variant header background when the accordion is also sticky', async ({ mount }) => {
        const component = await mount('Accordion/KeepsThePillVariantHeaderBackground');

        const header = component.getByRole('heading', { name: 'Header Content' });

        await expect(header).toHaveCSS('background-color', 'rgb(248, 248, 245)');
        await expect(header).not.toHaveCSS('background-color', 'rgb(255, 255, 255)');
    });
});
