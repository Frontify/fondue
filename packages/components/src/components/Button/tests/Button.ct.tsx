/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';

const BUTTON_TEXT = 'Frontify';

test('should render without error', async ({ mount }) => {
    const wrapper = await mount('Button/Default');
    const component = wrapper.getByTestId('button-root');
    await expect(component).toContainText(BUTTON_TEXT);
});

test('should render in positive medium and with only text.', async ({ mount }) => {
    const wrapper = await mount('Button/InPositiveMediumAndWithOnlyText');
    const component = wrapper.getByTestId('button-root');
    await expect(component).toBeVisible();
    await expect(component).toContainText(BUTTON_TEXT);
});

test('should react on Click', async ({ mount }) => {
    const wrapper = await mount('Button/InPositiveMediumAndWithOnlyText');
    const component = wrapper.getByTestId('button-root');
    await expect(component).toBeVisible();
    await expect(component).toContainText(BUTTON_TEXT);
});

test('should render in positive medium and with only icon.', async ({ mount }) => {
    const wrapper = await mount('Button/InPositiveMediumAndWithOnlyIcon');
    const component = wrapper.getByTestId('button-root');
    await expect(component).toBeVisible();
    await expect(component.locator('data-test-id=fondue-icon-icon')).toBeVisible();
});

test('should render in positive medium and with only only an icon and fully rounded.', async ({ mount }) => {
    const wrapper = await mount('Button/InPositiveMedium');
    const component = wrapper.getByTestId('button-root');
    await expect(component).toBeVisible();
    await expect(component).toHaveAttribute('data-rounding', 'full');
    await expect(component.locator('data-test-id=fondue-icon-icon')).toBeVisible();
});

test('should render in positive medium with an icon and text.', async ({ mount }) => {
    const wrapper = await mount('Button/InPositiveMediumWithAnIconAndText');
    const component = wrapper.getByTestId('button-root');
    await expect(component).toBeVisible();
    await expect(component).toHaveText(BUTTON_TEXT);
    await expect(component.locator('data-test-id=fondue-icon-icon')).toBeVisible();
});

test('should render lang on the button element', async ({ mount }) => {
    const wrapper = await mount('Button/LangOnTheButtonElement');
    await expect(wrapper.getByTestId('button-root')).toHaveAttribute('lang', 'fr-CH');
});
