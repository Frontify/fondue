/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import sinon from 'sinon';

import { FOCUS_BORDER_CSS, FOCUS_OUTLINE_CSS } from '#/helpers/constants';

import { TextInput } from '../TextInput';

const TEXT_INPUT_TEXT = 'sample text input';
const TEXT_INPUT_TEST_ID = 'fondue-text-input';
const TEXT_INPUT_LOADER_TEST_ID = 'fondue-text-input-loader';
const TEXT_INPUT_SUCCESS_ICON_TEST_ID = 'fondue-text-input-success-icon';
const TEXT_INPUT_ERROR_ICON_TEST_ID = 'fondue-text-input-error-icon';
const SLOT_TEST_ID = 'slot';
const PRIMARY_COLOR = 'rgb(17, 17, 16)';
const DISABLED_TEXT_COLOR = 'rgb(164, 164, 158)';

test('render with the correct value', async ({ mount }) => {
    const wrapper = await mount(<TextInput value={TEXT_INPUT_TEXT} data-test-id={TEXT_INPUT_TEST_ID} />);
    const component = wrapper.getByTestId(TEXT_INPUT_TEST_ID);
    await expect(component.getByRole('textbox')).toHaveValue(TEXT_INPUT_TEXT);
});
test('render with the correct placeholder', async ({ mount }) => {
    const wrapper = await mount(<TextInput placeholder={TEXT_INPUT_TEXT} data-test-id={TEXT_INPUT_TEST_ID} />);
    const component = wrapper.getByTestId(TEXT_INPUT_TEST_ID);
    await expect(component.getByRole('textbox')).toHaveAttribute('placeholder', TEXT_INPUT_TEXT);
});

test('hide the visual placeholder from assistive technology', async ({ mount }) => {
    const wrapper = await mount(<TextInput placeholder={TEXT_INPUT_TEXT} data-test-id={TEXT_INPUT_TEST_ID} />);
    const component = wrapper.getByTestId(TEXT_INPUT_TEST_ID);
    await expect(component.getByText(TEXT_INPUT_TEXT)).toHaveAttribute('aria-hidden', 'true');
});

test('render the neutral status by default', async ({ mount }) => {
    const wrapper = await mount(<TextInput data-test-id={TEXT_INPUT_TEST_ID} />);
    const component = wrapper.getByTestId(TEXT_INPUT_TEST_ID);

    await expect(component).toHaveAttribute('data-status', 'neutral');
});

test('render the success status', async ({ mount }) => {
    const wrapper = await mount(<TextInput status="success" data-test-id={TEXT_INPUT_TEST_ID} />);
    const component = wrapper.getByTestId(TEXT_INPUT_TEST_ID);

    await expect(component).toHaveAttribute('data-status', 'success');
    await expect(component).toHaveCSS('border', '1px solid rgb(22, 133, 0)');
    await expect(component.getByTestId(TEXT_INPUT_SUCCESS_ICON_TEST_ID)).toBeVisible();
});

test('render the loading status', async ({ mount }) => {
    const wrapper = await mount(<TextInput status="loading" data-test-id={TEXT_INPUT_TEST_ID} />);
    const component = wrapper.getByTestId(TEXT_INPUT_TEST_ID);

    await expect(component).toHaveAttribute('data-status', 'loading');
    await expect(component).toHaveCSS('border', '1px solid rgba(135, 135, 129, 0.5)');
    await expect(component.getByTestId(TEXT_INPUT_LOADER_TEST_ID)).toBeVisible();
});

test('render the error status ', async ({ mount }) => {
    const wrapper = await mount(<TextInput status="error" data-test-id={TEXT_INPUT_TEST_ID} />);
    const component = wrapper.getByTestId(TEXT_INPUT_TEST_ID);

    await expect(component).toHaveAttribute('data-status', 'error');
    await expect(component.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
    await expect(component).toHaveCSS('border', '1px solid rgb(222, 36, 23)');
    await expect(component.getByTestId(TEXT_INPUT_ERROR_ICON_TEST_ID)).toBeVisible();
});

for (const [status, iconTestId] of [
    ['success', TEXT_INPUT_SUCCESS_ICON_TEST_ID],
    ['error', TEXT_INPUT_ERROR_ICON_TEST_ID],
] as const) {
    test(`keep the ${status} icon at full size in a narrow input with slots`, async ({ mount }) => {
        const wrapper = await mount(
            <div style={{ width: 170 }}>
                <TextInput status={status} value={TEXT_INPUT_TEXT} data-test-id={TEXT_INPUT_TEST_ID}>
                    <TextInput.Slot name="left">
                        <span style={{ width: 16 }} />
                    </TextInput.Slot>
                    <TextInput.Slot name="right">
                        <span style={{ width: 24 }} />
                    </TextInput.Slot>
                </TextInput>
            </div>,
        );
        const iconBox = await wrapper.getByTestId(iconTestId).boundingBox();

        expect(iconBox?.width).toBe(16);
    });
}

test('emits on change event', async ({ mount }) => {
    const onChange = sinon.spy();
    const wrapper = await mount(<TextInput onChange={onChange} data-test-id={TEXT_INPUT_TEST_ID} />);
    const component = wrapper.getByTestId(TEXT_INPUT_TEST_ID);

    await component.getByRole('textbox').pressSequentially(TEXT_INPUT_TEXT);

    expect(onChange.callCount).toBe(TEXT_INPUT_TEXT.length);
});

test('emits the focus and blur events', async ({ mount }) => {
    const onFocus = sinon.spy();
    const onBlur = sinon.spy();
    const wrapper = await mount(<TextInput onFocus={onFocus} onBlur={onBlur} data-test-id={TEXT_INPUT_TEST_ID} />);
    const component = wrapper.getByTestId(TEXT_INPUT_TEST_ID);

    await component.getByRole('textbox').focus();
    expect(onFocus.called).toBe(true);

    await component.getByRole('textbox').blur();
    expect(onBlur.called).toBe(true);
});

test('render disabled state', async ({ mount }) => {
    const wrapper = await mount(<TextInput disabled data-test-id={TEXT_INPUT_TEST_ID} />);
    const component = wrapper.getByTestId(TEXT_INPUT_TEST_ID);

    await expect(component.getByRole('textbox')).toBeDisabled();
});

test('render read-only state', async ({ mount }) => {
    const wrapper = await mount(<TextInput readOnly data-test-id={TEXT_INPUT_TEST_ID} />);
    const component = wrapper.getByTestId(TEXT_INPUT_TEST_ID);

    await expect(component.getByRole('textbox')).toHaveAttribute('readonly');
});

test('render both slots side', async ({ mount }) => {
    const wrapper = await mount(
        <TextInput.Root>
            <TextInput.Slot name="left">
                <button type="button" data-test-id="left-button-slot">
                    left
                </button>
            </TextInput.Slot>
            <TextInput.Slot name="right">
                <button type="button" data-test-id="right-button-slot">
                    right
                </button>
            </TextInput.Slot>
        </TextInput.Root>,
    );
    const component = wrapper.getByTestId(TEXT_INPUT_TEST_ID);

    await expect(component.getByTestId('left-button-slot')).toBeVisible();
    await expect(component.getByTestId('right-button-slot')).toBeVisible();
});

test('render slot on the right side and apply correct focus order', async ({ mount }) => {
    const wrapper = await mount(
        <TextInput.Root>
            <TextInput.Slot name="right">
                <button type="button" data-test-id="right-button-slot">
                    Focus
                </button>
            </TextInput.Slot>
        </TextInput.Root>,
    );
    const component = wrapper.getByTestId(TEXT_INPUT_TEST_ID);

    // Focus input
    await component.press('Tab');
    // Focus the right slot
    await component.press('Tab');

    await expect(component.getByTestId('right-button-slot')).toBeFocused();
});

test('render focus ring and no border when keyboard focused', async ({ mount, page }) => {
    const wrapper = await mount(<TextInput value={TEXT_INPUT_TEXT} data-test-id={TEXT_INPUT_TEST_ID} />);
    const component = wrapper.getByTestId(TEXT_INPUT_TEST_ID);
    const input = page.getByTestId(TEXT_INPUT_TEST_ID);

    await page.focus('body');

    await expect(input).not.toHaveCSS(...FOCUS_OUTLINE_CSS);
    await expect(input).not.toHaveCSS(...FOCUS_BORDER_CSS);

    await page.keyboard.press('Tab');

    await expect(component.getByRole('textbox')).toBeFocused();

    await expect(input).toHaveCSS(...FOCUS_OUTLINE_CSS);
    await expect(input).not.toHaveCSS(...FOCUS_BORDER_CSS);
});

test('render border and no focus ring when mouse focused', async ({ mount, page }) => {
    const wrapper = await mount(<TextInput value={TEXT_INPUT_TEXT} data-test-id={TEXT_INPUT_TEST_ID} />);
    const component = wrapper.getByTestId(TEXT_INPUT_TEST_ID);
    const input = page.getByTestId(TEXT_INPUT_TEST_ID);

    await page.focus('body');

    await expect(input).not.toHaveCSS(...FOCUS_BORDER_CSS);
    await expect(input).not.toHaveCSS(...FOCUS_OUTLINE_CSS);

    await component.click();

    await expect(component.getByRole('textbox')).toBeFocused();

    await expect(input).toHaveCSS(...FOCUS_BORDER_CSS);
    await expect(input).not.toHaveCSS(...FOCUS_OUTLINE_CSS);
});

test('render lang on the input element', async ({ mount }) => {
    const wrapper = await mount(<TextInput data-test-id={TEXT_INPUT_TEST_ID} lang="fr-CH" />);
    const component = wrapper.getByTestId(TEXT_INPUT_TEST_ID);
    await expect(component.locator('input')).toHaveAttribute('lang', 'fr-CH');
});

test('render without lang on the input element when not provided', async ({ mount }) => {
    const wrapper = await mount(<TextInput data-test-id={TEXT_INPUT_TEST_ID} />);
    const component = wrapper.getByTestId(TEXT_INPUT_TEST_ID);
    await expect(component.locator('input')).not.toHaveAttribute('lang');
});

test('render the text, placeholder and slot of a disabled input in the disabled colour', async ({ mount }) => {
    const wrapper = await mount(
        <TextInput disabled placeholder={TEXT_INPUT_TEXT} data-test-id={TEXT_INPUT_TEST_ID}>
            <TextInput.Slot name="right">
                <span data-test-id={SLOT_TEST_ID}>unit</span>
            </TextInput.Slot>
        </TextInput>,
    );
    const component = wrapper.getByTestId(TEXT_INPUT_TEST_ID);

    await expect(component.getByRole('textbox')).toHaveCSS('color', DISABLED_TEXT_COLOR);
    await expect(component.getByText(TEXT_INPUT_TEXT)).toHaveCSS('color', DISABLED_TEXT_COLOR);
    await expect(component.getByTestId(SLOT_TEST_ID)).toHaveCSS('color', DISABLED_TEXT_COLOR);
});

test('render the text and slot of a read-only input in the primary colour', async ({ mount }) => {
    const wrapper = await mount(
        <TextInput readOnly value={TEXT_INPUT_TEXT} data-test-id={TEXT_INPUT_TEST_ID}>
            <TextInput.Slot name="right">
                <span data-test-id={SLOT_TEST_ID}>unit</span>
            </TextInput.Slot>
        </TextInput>,
    );
    const component = wrapper.getByTestId(TEXT_INPUT_TEST_ID);

    await expect(component.getByRole('textbox')).toHaveCSS('color', PRIMARY_COLOR);
    await expect(component.getByTestId(SLOT_TEST_ID)).toHaveCSS('color', PRIMARY_COLOR);
});

test('render the right slot 8px from the end', async ({ mount }) => {
    const wrapper = await mount(
        <TextInput data-test-id={TEXT_INPUT_TEST_ID}>
            <TextInput.Slot name="right">
                <span data-test-id={SLOT_TEST_ID}>unit</span>
            </TextInput.Slot>
        </TextInput>,
    );

    await expect(wrapper.getByTestId(SLOT_TEST_ID).locator('..')).toHaveCSS('padding-right', '8px');
});

for (const [status, iconTestId] of [
    ['success', TEXT_INPUT_SUCCESS_ICON_TEST_ID],
    ['error', TEXT_INPUT_ERROR_ICON_TEST_ID],
] as const) {
    test(`render the ${status} icon 12px after the text and 8px from the end`, async ({ mount }) => {
        const wrapper = await mount(<TextInput status={status} data-test-id={TEXT_INPUT_TEST_ID} />);
        const icon = wrapper.getByTestId(iconTestId);

        await expect(icon).toHaveCSS('margin-left', '12px');
        await expect(icon).toHaveCSS('margin-right', '8px');
    });
}
