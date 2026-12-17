/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';
import sinon from 'sinon';

import {
    type ApplySizeDataAttributes,
    type HandleControlledComponentBehavior,
    type PreventFormSubmissionIfSwitchIsRequired,
    type ToggleSwitchState,
    type UpdateValueWhenUserFocusesAndPressesEnter,
} from './Switch.ct.fixtures';

const SWITCH_TEST_ID = 'switch';

test('should toggle switch state', async ({ mount }) => {
    const onChange = sinon.spy();
    const wrapper = await mount<typeof ToggleSwitchState>('Switch/ToggleSwitchState', { onChange });
    const component = wrapper.getByTestId(SWITCH_TEST_ID);

    await expect(component).toHaveAttribute('aria-checked', 'false');
    await component.click();

    sinon.assert.calledOnceWithExactly(onChange, true);
    await expect(component).toHaveAttribute('aria-checked', 'true');
});

test('should handle controlled component behavior', async ({ mount }) => {
    let checked = false;
    const onChange = sinon.spy((newChecked: boolean) => {
        checked = newChecked;
    });

    const wrapper = await mount<typeof HandleControlledComponentBehavior>('Switch/HandleControlledComponentBehavior', {
        checked,
        onChange,
    });
    const component = wrapper.getByTestId(SWITCH_TEST_ID);

    expect(await component.getAttribute('aria-checked')).toBe('false');

    await component.click();
    sinon.assert.calledOnceWithExactly(onChange, true);
});

test('should apply size data attributes', async ({ mount }) => {
    const wrapper = await mount<typeof ApplySizeDataAttributes>('Switch/ApplySizeDataAttributes');
    const component = wrapper.getByTestId(SWITCH_TEST_ID);
    await expect(component).toHaveAttribute('data-size', 'medium');

    await wrapper.update({ step: 1 });
    await expect(component).toHaveAttribute('data-size', 'large');

    await wrapper.update({ step: 2 });
    await expect(component).toHaveAttribute('data-size', 'small');
});

test('should update value when user focuses and presses enter', async ({ mount }) => {
    const onChange = sinon.spy();
    const wrapper = await mount<typeof UpdateValueWhenUserFocusesAndPressesEnter>(
        'Switch/UpdateValueWhenUserFocusesAndPressesEnter',
        { onChange },
    );
    const component = wrapper.getByTestId(SWITCH_TEST_ID);

    await component.focus();

    await component.press('Enter');
    expect(await component.getAttribute('aria-checked')).toBe('true');
    sinon.assert.calledWithExactly(onChange, true);

    await component.press('Enter');
    expect(await component.getAttribute('aria-checked')).toBe('false');
    sinon.assert.calledWithExactly(onChange, false);
});

test('should respect the disabled state', async ({ mount }) => {
    const wrapper = await mount('Switch/RespectTheDisabledState');
    const component = wrapper.getByTestId(SWITCH_TEST_ID);
    await expect(component).toHaveAttribute('disabled');
});

test('should prevent form submission if switch is required and not toggled', async ({ mount }) => {
    const onSubmit = sinon.spy();

    const component = await mount<typeof PreventFormSubmissionIfSwitchIsRequired>(
        'Switch/PreventFormSubmissionIfSwitchIsRequired',
        { onSubmit },
    );

    await component.getByTestId('submit-button').click();
    sinon.assert.notCalled(onSubmit);

    await component.getByTestId('consent-switch').click();
    await component.getByTestId('submit-button').click();
    sinon.assert.calledOnce(onSubmit);
});
