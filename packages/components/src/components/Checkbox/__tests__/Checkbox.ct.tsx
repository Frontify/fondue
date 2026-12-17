/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';
import sinon from 'sinon';

import { type EmitsTheChangeEvent, type EmitsTheFocusAndBlurEvents } from './Checkbox.ct.fixtures';

const CHECKBOX_ICON_CHECKED_TEST_ID = 'icon-checked';
const CHECKBOX_ICON_INDETERMINATE_TEST_ID = 'icon-indeterminate';

test('render with the checked icon', async ({ mount }) => {
    const wrapper = await mount('Checkbox/CheckedIcon');
    const component = wrapper.getByTestId('checkbox-root');

    await expect(component).toBeVisible();
    await expect(component.getByTestId(CHECKBOX_ICON_CHECKED_TEST_ID)).toBeVisible();
});

test('render with the indeterminate icon', async ({ mount }) => {
    const wrapper = await mount('Checkbox/IndeterminateIcon');
    const component = wrapper.getByTestId('checkbox-root');

    await expect(component).toBeVisible();
    await expect(component.getByTestId(CHECKBOX_ICON_INDETERMINATE_TEST_ID)).toBeVisible();
});

test('render without any icon if unchecked', async ({ mount }) => {
    const wrapper = await mount('Checkbox/WithoutAnyIconIfUnchecked');
    const component = wrapper.getByTestId('checkbox-root');

    await expect(component).toBeVisible();
    await expect(component.getByTestId(CHECKBOX_ICON_CHECKED_TEST_ID)).not.toBeVisible();
    await expect(component.getByTestId(CHECKBOX_ICON_INDETERMINATE_TEST_ID)).not.toBeVisible();
});

test('emits the change event', async ({ mount }) => {
    const onChange = sinon.spy();
    const wrapper = await mount<typeof EmitsTheChangeEvent>('Checkbox/EmitsTheChangeEvent', { onChange });
    const component = wrapper.getByTestId('checkbox-root');

    await component.click();
    expect(onChange.called).toBe(true);
});

test('emits the focus and blur events', async ({ mount }) => {
    const onFocus = sinon.spy();
    const onBlur = sinon.spy();
    const wrapper = await mount<typeof EmitsTheFocusAndBlurEvents>('Checkbox/EmitsTheFocusAndBlurEvents', {
        onFocus,
        onBlur,
    });
    const component = wrapper.getByTestId('checkbox-root');

    await component.focus();
    expect(onFocus.called).toBe(true);

    await component.blur();
    expect(onBlur.called).toBe(true);
});

test('loop through the checkbox state (without indeterminate)', async ({ mount }) => {
    const wrapper = await mount('Checkbox/WithoutAnyIconIfUnchecked');
    const component = wrapper.getByTestId('checkbox-root');

    await component.click();
    await expect(component.getByTestId(CHECKBOX_ICON_CHECKED_TEST_ID)).toBeVisible();

    await component.click();
    await expect(component.getByTestId(CHECKBOX_ICON_CHECKED_TEST_ID)).not.toBeVisible();
});

test('loop through the checkbox state (with indeterminate)', async ({ mount }) => {
    const wrapper = await mount('Checkbox/IndeterminateIcon');
    const component = wrapper.getByTestId('checkbox-root');

    await expect(component.getByTestId(CHECKBOX_ICON_INDETERMINATE_TEST_ID)).toBeVisible();
    await expect(component.getByTestId(CHECKBOX_ICON_CHECKED_TEST_ID)).not.toBeVisible();

    await component.click();
    await expect(component.getByTestId(CHECKBOX_ICON_INDETERMINATE_TEST_ID)).not.toBeVisible();
    await expect(component.getByTestId(CHECKBOX_ICON_CHECKED_TEST_ID)).toBeVisible();

    await component.click();
    await expect(component.getByTestId(CHECKBOX_ICON_INDETERMINATE_TEST_ID)).not.toBeVisible();
    await expect(component.getByTestId(CHECKBOX_ICON_CHECKED_TEST_ID)).not.toBeVisible();

    await component.click();
    await expect(component.getByTestId(CHECKBOX_ICON_INDETERMINATE_TEST_ID)).not.toBeVisible();
    await expect(component.getByTestId(CHECKBOX_ICON_CHECKED_TEST_ID)).toBeVisible();
});

test('loop through the checkbox state with keyboard', async ({ mount }) => {
    const wrapper = await mount('Checkbox/WithoutAnyIconIfUnchecked');
    const component = wrapper.getByTestId('checkbox-root');

    await component.focus();
    await component.press('Space');
    await expect(component.getByTestId(CHECKBOX_ICON_CHECKED_TEST_ID)).toBeVisible();

    await component.press('Space');
    await expect(component.getByTestId(CHECKBOX_ICON_CHECKED_TEST_ID)).not.toBeVisible();
});

test('render with error status', async ({ mount }) => {
    const wrapper = await mount('Checkbox/ErrorStatus');
    const component = wrapper.getByTestId('checkbox-root');

    await expect(component).toBeVisible();
    await expect(component).toHaveAttribute('data-status', 'error');
    await expect(component).toHaveAttribute('aria-invalid', 'true');
});

test('render with error status has error border color', async ({ mount }) => {
    const wrapper = await mount('Checkbox/ErrorStatus');
    const component = wrapper.getByTestId('checkbox-root');

    await expect(component).toHaveCSS('border-color', 'rgb(222, 36, 23)');
});
