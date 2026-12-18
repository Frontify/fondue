/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import sinon from 'sinon';

import { resolveToken } from '#/testutils/resolveToken';

import { Textarea } from '../Textarea';

const TEXTAREA_TEXT = 'sample text';
const TEXTAREA_LOADER_TEST_ID = 'fondue-textarea-loader';
const TEXTAREA_TEST_ID = 'fondue-textarea';
test('render with default value', async ({ mount }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} defaultValue={TEXTAREA_TEXT} />);
    const component = wrapper.getByTestId(TEXTAREA_TEST_ID);
    await expect(component.locator('textarea')).toHaveValue(TEXTAREA_TEXT);
});
test('render with controlled value', async ({ mount }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} value={TEXTAREA_TEXT} />);
    const component = wrapper.getByTestId(TEXTAREA_TEST_ID);
    await expect(component.locator('textarea')).toHaveValue(TEXTAREA_TEXT);
});

test('render with placeholder', async ({ mount }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} placeholder={TEXTAREA_TEXT} />);
    const component = wrapper.getByTestId(TEXTAREA_TEST_ID);
    await expect(component.locator('textarea')).toHaveAttribute('placeholder', TEXTAREA_TEXT);
});

test('render decorator when provided', async ({ mount }) => {
    const decorator = <div data-test-id="decorator">@</div>;
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} decorator={decorator} />);
    const component = wrapper.getByTestId(TEXTAREA_TEST_ID);
    await expect(component.getByTestId('decorator')).toBeVisible();
});

test('render loading status', async ({ mount }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} status="loading" />);
    const component = wrapper.getByTestId(TEXTAREA_TEST_ID);
    await expect(component).toHaveAttribute('data-status', 'loading');
    await expect(component.getByTestId(TEXTAREA_LOADER_TEST_ID)).toBeVisible();
});

test('render success status', async ({ mount }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} status="success" />);
    const component = wrapper.getByTestId(TEXTAREA_TEST_ID);
    await expect(component).toHaveAttribute('data-status', 'success');
});

test('render error status', async ({ mount }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} status="error" />);
    const component = wrapper.getByTestId(TEXTAREA_TEST_ID);
    await expect(component).toHaveAttribute('data-status', 'error');
});

test('error status shows the strong border on hover', async ({ mount }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} status="error" />);
    const component = wrapper.getByTestId(TEXTAREA_TEST_ID);

    await component.hover();

    await expect(component).toHaveCSS('border-top-color', await resolveToken(component, '--color-line-strong'));
});

test('render clear button when clearable', async ({ mount }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} clearable value={TEXTAREA_TEXT} />);
    const component = wrapper.getByTestId(TEXTAREA_TEST_ID);
    await expect(component.locator('button:has(svg)')).toBeVisible();
});

test('clear button resets value', async ({ mount }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} clearable value={TEXTAREA_TEXT} />);
    const component = wrapper.getByTestId(TEXTAREA_TEST_ID);
    await component.locator('button:has(svg)').click();
    await expect(component.locator('textarea')).toHaveValue('');
});

test('emits change events', async ({ mount }) => {
    const onChange = sinon.spy();
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} onChange={onChange} />);
    const component = wrapper.getByTestId(TEXTAREA_TEST_ID);

    await component.locator('textarea').pressSequentially(TEXTAREA_TEXT);
    expect(onChange.callCount).toBe(TEXTAREA_TEXT.length);
});

test('emits enter press event', async ({ mount }) => {
    const onEnterPressed = sinon.spy();
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} onEnterPressed={onEnterPressed} />);
    const component = wrapper.getByTestId(TEXTAREA_TEST_ID);

    await component.locator('textarea').press('Enter');
    expect(onEnterPressed.calledOnce).toBe(true);
});

test('render disabled state', async ({ mount }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} disabled />);
    const component = wrapper.getByTestId(TEXTAREA_TEST_ID);
    await expect(component.locator('textarea')).toBeDisabled();
});

test('render read-only state', async ({ mount }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} readOnly />);
    const component = wrapper.getByTestId(TEXTAREA_TEST_ID);
    await expect(component.locator('textarea')).toHaveAttribute('readonly', '');
});

test('autosize functionality', async ({ mount }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} autosize value={TEXTAREA_TEXT} />);
    const component = wrapper.getByTestId(TEXTAREA_TEST_ID);
    await expect(component).toHaveAttribute('data-autosize', 'true');
});

test('autosize does not overflow its container on a long word without spaces', async ({ mount }) => {
    const longWord = 'Helloeveryoneandwelcometomyveryverylongwordthatissolongthatitwillprobablyoverflowthecontainer';
    const wrapper = await mount(
        <div style={{ width: '200px' }}>
            <Textarea data-test-id={`${TEXTAREA_TEST_ID}-long-word`} autosize value={longWord} />
            <Textarea data-test-id={`${TEXTAREA_TEST_ID}-single-line`} autosize value="short" />
        </div>,
    );
    const longWordComponent = wrapper.getByTestId(`${TEXTAREA_TEST_ID}-long-word`);
    const wrappedBox = await longWordComponent.boundingBox();
    const singleLineBox = await wrapper.getByTestId(`${TEXTAREA_TEST_ID}-single-line`).boundingBox();
    expect(wrappedBox?.height ?? 0).toBeGreaterThan(singleLineBox?.height ?? 0);
});

test('render resize handle when resizable', async ({ mount }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} resizable />);
    await expect(wrapper.getByTestId(`${TEXTAREA_TEST_ID}-resize-handle`)).toBeVisible();
});

test('no resize handle when not resizable', async ({ mount }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} />);
    await expect(wrapper.getByTestId(`${TEXTAREA_TEST_ID}-resize-handle`)).toHaveCount(0);
});

test('shows the resize handle when disabled', async ({ mount }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} resizable disabled />);
    await expect(wrapper.getByTestId(`${TEXTAREA_TEST_ID}-resize-handle`)).toBeVisible();
});

test('disabled resize handle does not change the height', async ({ mount, page }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} resizable disabled />);
    const textarea = wrapper.getByTestId(TEXTAREA_TEST_ID).locator('textarea');
    const handle = wrapper.getByTestId(`${TEXTAREA_TEST_ID}-resize-handle`);

    const startBox = await textarea.boundingBox();
    const startHeight = startBox?.height ?? 0;
    const handleBox = await handle.boundingBox();
    if (!handleBox) {
        throw new Error('resize handle not found');
    }

    await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2 + 80, { steps: 5 });
    await page.mouse.up();

    const endBox = await textarea.boundingBox();
    expect(endBox?.height ?? 0).toBe(startHeight);
});

test('resize stops when the textarea becomes disabled mid-drag', async ({ mount, page }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} resizable />);
    const textarea = wrapper.getByTestId(TEXTAREA_TEST_ID).locator('textarea');
    const handle = wrapper.getByTestId(`${TEXTAREA_TEST_ID}-resize-handle`);

    const startBox = await textarea.boundingBox();
    const startHeight = startBox?.height ?? 0;
    const handleBox = await handle.boundingBox();
    if (!handleBox) {
        throw new Error('resize handle not found');
    }
    const handleX = handleBox.x + handleBox.width / 2;
    const handleY = handleBox.y + handleBox.height / 2;

    await page.mouse.move(handleX, handleY);
    await page.mouse.down();
    await page.mouse.move(handleX, handleY + 20, { steps: 5 });
    const draggedBox = await textarea.boundingBox();
    expect(draggedBox?.height ?? 0).toBeGreaterThan(startHeight);

    await wrapper.update(<Textarea data-test-id={TEXTAREA_TEST_ID} resizable disabled />);
    const disabledBox = await textarea.boundingBox();
    const disabledHeight = disabledBox?.height ?? 0;

    await page.mouse.move(handleX, handleY + 60, { steps: 5 });
    await page.mouse.up();

    const endBox = await textarea.boundingBox();
    expect(endBox?.height ?? 0).toBe(disabledHeight);
});

test('disabled resize handle ignores pointer events', async ({ mount }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} resizable disabled />);

    await expect(wrapper.getByTestId(`${TEXTAREA_TEST_ID}-resize-handle`)).toHaveCSS('pointer-events', 'none');
});

test('success status border turns strong on hover', async ({ mount }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} status="success" />);
    const component = wrapper.getByTestId(TEXTAREA_TEST_ID);

    await component.hover();

    await expect(component).toHaveCSS('border-top-color', await resolveToken(component, '--color-line-strong'));
});

test('disabled error textarea keeps its subtle border on hover', async ({ mount }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} status="error" disabled />);
    const component = wrapper.getByTestId(TEXTAREA_TEST_ID);

    await component.hover();

    await expect(component).toHaveCSS('border-top-color', await resolveToken(component, '--color-line-subtle'));
    await expect(component).not.toHaveCSS('border-top-color', await resolveToken(component, '--color-line-strong'));
});

test('dragging the resize handle changes the textarea height', async ({ mount, page }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} resizable />);
    const textarea = wrapper.getByTestId(TEXTAREA_TEST_ID).locator('textarea');
    const handle = wrapper.getByTestId(`${TEXTAREA_TEST_ID}-resize-handle`);

    const startBox = await textarea.boundingBox();
    const startHeight = startBox?.height ?? 0;
    const handleBox = await handle.boundingBox();
    if (!handleBox) {
        throw new Error('resize handle not found');
    }

    await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2 + 80, { steps: 5 });
    await page.mouse.up();

    const endBox = await textarea.boundingBox();
    const endHeight = endBox?.height ?? 0;
    expect(endHeight).toBeGreaterThan(startHeight);
});

test('focus management', async ({ mount }) => {
    const onFocus = sinon.spy();
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} focusOnMount onFocus={onFocus} />);
    const component = wrapper.getByTestId(TEXTAREA_TEST_ID);

    await expect(component.locator('textarea')).toBeFocused();
    expect(onFocus.calledOnce).toBe(true);
});

test('render lang on the textarea element', async ({ mount }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} lang="fr-CH" />);
    const component = wrapper.getByTestId(TEXTAREA_TEST_ID);
    await expect(component.locator('textarea')).toHaveAttribute('lang', 'fr-CH');
});

test('render without lang on the textarea element when not provided', async ({ mount }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} />);
    const component = wrapper.getByTestId(TEXTAREA_TEST_ID);
    await expect(component.locator('textarea')).not.toHaveAttribute('lang');
});
