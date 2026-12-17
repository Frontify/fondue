/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';
import * as sinon from 'sinon';

import { type CallOnChangeOnEachClickWhenEditing } from './RangeDatePicker.ct.fixtures';

const RANGE_TEST_ID = 'test-range-date-picker';

test.describe('RangeDatePicker', () => {
    test('should render without error', async ({ mount }) => {
        const component = await mount('RangeDatePicker/Default');
        await expect(component).toBeVisible();
    });

    test('should render with a custom test id', async ({ mount }) => {
        const component = await mount('RangeDatePicker/Default');
        await expect(component.getByTestId(RANGE_TEST_ID).first()).toBeVisible();
    });

    test('should render the calendar grid', async ({ mount }) => {
        const component = await mount('RangeDatePicker/CalendarGrid');
        await expect(component.locator('table')).toBeVisible();
    });

    test('should display the month caption for the selected range', async ({ mount }) => {
        const component = await mount('RangeDatePicker/CalendarGrid');
        await expect(component.getByText('March 2025').filter({ visible: true })).toBeVisible();
    });

    test('should highlight range start and end days', async ({ mount }) => {
        const component = await mount('RangeDatePicker/CalendarGrid');
        const rangeStart = component.locator('td[class*="selectedStart"] button div');
        const rangeEnd = component.locator('td[class*="selectedEnd"] button div');
        await expect(rangeStart).toHaveText('5');
        await expect(rangeEnd).toHaveText('15');
    });

    test('should highlight middle days in the range', async ({ mount }) => {
        const component = await mount('RangeDatePicker/CalendarGrid');
        const middleDays = component.locator('td[class*="selectedMiddle"]');
        const count = await middleDays.count();
        expect(count).toBeGreaterThan(0);
    });

    test('should call onChange on each click when editing a range', async ({ mount }) => {
        const onChange = sinon.spy();
        const component = await mount<typeof CallOnChangeOnEachClickWhenEditing>(
            'RangeDatePicker/CallOnChangeOnEachClickWhenEditing',
            { onChange },
        );
        await component.getByRole('button', { name: /March 3rd/ }).click();
        expect(onChange.callCount).toBe(1);
        expect(onChange.lastCall.firstArg).toEqual({
            from: { year: 2025, month: 3, day: 3 },
            to: { year: 2025, month: 3, day: 15 },
        });
        await component.getByRole('button', { name: /March 25th/ }).click();
        expect(onChange.callCount).toBe(2);
        expect(onChange.lastCall.firstArg).toEqual({
            from: { year: 2025, month: 3, day: 3 },
            to: { year: 2025, month: 3, day: 25 },
        });
    });

    test('should navigate to the next month', async ({ mount }) => {
        const component = await mount('RangeDatePicker/CalendarGrid');
        await component.getByRole('button', { name: /next month/i }).click();
        await expect(component.getByText('April 2025').filter({ visible: true })).toBeVisible();
    });

    test('should navigate to the previous month', async ({ mount }) => {
        const component = await mount('RangeDatePicker/CalendarGrid');
        await component.getByRole('button', { name: /previous month/i }).click();
        await expect(component.getByText('February 2025').filter({ visible: true })).toBeVisible();
    });

    test('should navigate to the next year', async ({ mount }) => {
        const component = await mount('RangeDatePicker/CalendarGrid');
        await component.getByRole('button', { name: /next year/i }).click();
        await expect(component.getByText('March 2026').filter({ visible: true })).toBeVisible();
    });

    test('should navigate to the previous year', async ({ mount }) => {
        const component = await mount('RangeDatePicker/CalendarGrid');
        await component.getByRole('button', { name: /previous year/i }).click();
        await expect(component.getByText('March 2024').filter({ visible: true })).toBeVisible();
    });

    test('should render 7 weekday columns', async ({ mount }) => {
        const component = await mount('RangeDatePicker/CalendarGrid');
        const weekdays = component.locator('th');
        await expect(weekdays).toHaveCount(7);
    });

    test('should disable the next-month button at maxMonth', async ({ mount }) => {
        const component = await mount('RangeDatePicker/DisableTheNextMonthButtonAtMaxMonth');
        const nextMonthButton = component.getByRole('button', { name: /next month/i });
        await expect(nextMonthButton).toHaveAttribute('aria-disabled', 'true');
    });

    test('should not navigate past maxMonth when clicking the next-month button', async ({ mount }) => {
        const component = await mount('RangeDatePicker/DisableTheNextMonthButtonAtMaxMonth');
        await component.getByRole('button', { name: /next month/i }).click({ force: true });
        await expect(component.getByText('March 2025').filter({ visible: true })).toBeVisible();
        await expect(component.getByText('April 2025').filter({ visible: true })).toBeHidden();
    });

    test('should remove the next-month button from the tab order at maxMonth', async ({ mount }) => {
        const component = await mount('RangeDatePicker/DisableTheNextMonthButtonAtMaxMonth');
        await expect(component.getByRole('button', { name: /next month/i })).toHaveAttribute('tabindex', '-1');
        await expect(component.getByRole('button', { name: /next year/i })).toHaveAttribute('tabindex', '-1');
    });

    test('should keep the next-month button enabled before maxMonth', async ({ mount }) => {
        const component = await mount('RangeDatePicker/KeepTheNextMonthButtonEnabledBeforeMax');
        const nextMonthButton = component.getByRole('button', { name: /next month/i });
        await expect(nextMonthButton).not.toHaveAttribute('aria-disabled', 'true');
        await expect(nextMonthButton).not.toHaveAttribute('tabindex', '-1');
        await nextMonthButton.click();
        await expect(component.getByText('April 2025').filter({ visible: true })).toBeVisible();
    });

    test('should disable the previous-month button at minMonth', async ({ mount }) => {
        const component = await mount('RangeDatePicker/DisableThePreviousMonthButtonAtMinMonth');
        const previousMonthButton = component.getByRole('button', { name: /previous month/i });
        await expect(previousMonthButton).toHaveAttribute('aria-disabled', 'true');
        await previousMonthButton.click({ force: true });
        await expect(component.getByText('March 2025').filter({ visible: true })).toBeVisible();
        await expect(component.getByText('February 2025').filter({ visible: true })).toBeHidden();
    });
});
