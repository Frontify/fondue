/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';
import * as sinon from 'sinon';

import {
    type CallOnClearWhenTheClearButton,
    type CallOnClickWhenTheButtonIsClicked,
    type NotTriggerOnClickWhenTheInput,
} from './DatePickerInput.ct.fixtures';

const INPUT_TEST_ID = 'test-date-picker-input';

test.describe('DatePickerInput', () => {
    test('should render without error', async ({ mount }) => {
        const component = await mount('DatePickerInput/Default');
        await expect(component).toBeVisible();
    });

    test('should render with a custom test id', async ({ mount }) => {
        const component = await mount('DatePickerInput/Default');
        await expect(component.getByTestId(INPUT_TEST_ID)).toBeVisible();
    });

    test('should display a single date as formatted text', async ({ mount }) => {
        const component = await mount('DatePickerInput/DisplayASingleDateAsFormattedText');
        await expect(component.getByText('March 15, 2025')).toBeVisible();
    });

    test('should display a date range in the same month', async ({ mount }) => {
        const component = await mount('DatePickerInput/DisplayADateRangeInTheSameMonth');
        await expect(component.getByText('Jan 10–20, 2025')).toBeVisible();
    });

    test('should display a date range spanning different months', async ({ mount }) => {
        const component = await mount('DatePickerInput/DisplayADateRangeSpanningDifferentMonths');
        await expect(component.getByText('Jan 10–Jun 15, 2025')).toBeVisible();
    });

    test('should display a date range spanning different years', async ({ mount }) => {
        const component = await mount('DatePickerInput/DisplayADateRangeSpanningDifferentYears');
        await expect(component.getByText('Dec 20, 2024–Jan 5, 2025')).toBeVisible();
    });

    test('should call onClick when the button is clicked', async ({ mount }) => {
        const onClick = sinon.spy();
        const component = await mount<typeof CallOnClickWhenTheButtonIsClicked>(
            'DatePickerInput/CallOnClickWhenTheButtonIsClicked',
            { onClick },
        );
        await component.locator('button[data-date-input-select]').click();
        expect(onClick.callCount).toBe(1);
    });

    test('should not trigger onClick when the input is disabled', async ({ mount }) => {
        const onClick = sinon.spy();
        const component = await mount<typeof NotTriggerOnClickWhenTheInput>(
            'DatePickerInput/NotTriggerOnClickWhenTheInput',
            { onClick },
        );
        await component.locator('button[data-date-input-select]').click({ force: true });
        expect(onClick.callCount).toBe(0);
    });

    test('should render the clear button when onClear is provided', async ({ mount }) => {
        const component = await mount('DatePickerInput/ClearButtonWhenOnClearIsProvided');
        const buttons = component.locator('button');
        await expect(buttons).toHaveCount(2);
    });

    test('should not render the clear button when onClear is not provided', async ({ mount }) => {
        const component = await mount('DatePickerInput/NotRenderTheClearButtonWhenOnClear');
        const buttons = component.locator('button');
        await expect(buttons).toHaveCount(1);
    });

    test('should call onClear when the clear button is pressed', async ({ mount }) => {
        const onClear = sinon.spy();
        const component = await mount<typeof CallOnClearWhenTheClearButton>(
            'DatePickerInput/CallOnClearWhenTheClearButton',
            { onClear },
        );
        const clearButton = component.locator('button').nth(1);
        await clearButton.click();
        expect(onClear.callCount).toBe(1);
    });

    test('should show the caret in open state when isOpen is true', async ({ mount }) => {
        const component = await mount('DatePickerInput/ShowTheCaretInOpenState');
        await expect(component.locator('[data-state="open"]')).toBeVisible();
    });

    test('should show the caret in closed state when isOpen is false', async ({ mount }) => {
        const component = await mount('DatePickerInput/ShowTheCaretInClosedState');
        await expect(component.locator('[data-state="closed"]')).toBeVisible();
    });

    test('should show placeholder text when no date is selected', async ({ mount }) => {
        const component = await mount('DatePickerInput/Default');
        await expect(component.locator('button[data-date-input-select]')).toBeVisible();
    });

    test('should show a custom placeholder when no date is selected', async ({ mount }) => {
        const component = await mount('DatePickerInput/ShowACustomPlaceholderWhenNoDate');
        await expect(component.getByText('Select start date')).toBeVisible();
    });

    test('should show the selected date instead of the placeholder', async ({ mount }) => {
        const component = await mount('DatePickerInput/ShowTheSelectedDateInsteadOfThePlaceholder');
        await expect(component.getByText('March 15, 2025')).toBeVisible();
        await expect(component.getByText('Select start date')).toBeHidden();
    });
});
