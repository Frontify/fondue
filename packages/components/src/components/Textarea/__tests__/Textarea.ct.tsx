/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import sinon from 'sinon';

import { Textarea } from '../Textarea';

const TEXTAREA_TEXT = 'sample text';
const TEXTAREA_LOADER_TEST_ID = 'fondue-textarea-loader';
const TEXTAREA_TEST_ID = 'fondue-textarea';
const SLOT_TEST_ID = 'slot';
const SECONDARY_COLOR = 'rgb(103, 103, 99)';
const DISABLED_TEXT_COLOR = 'rgb(164, 164, 158)';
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

test('no resize handle when disabled', async ({ mount }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} resizable disabled />);
    await expect(wrapper.getByTestId(`${TEXTAREA_TEST_ID}-resize-handle`)).toHaveCount(0);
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

const placeholderColor = (textarea: Element) => getComputedStyle(textarea, '::placeholder').color;

test('starts the text 10px below the outer top edge', async ({ mount }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} defaultValue={TEXTAREA_TEXT} />);
    const component = wrapper.getByTestId(TEXTAREA_TEST_ID);
    const textarea = component.locator('textarea');
    const rootBox = await component.boundingBox();
    const textareaBox = await textarea.boundingBox();
    if (rootBox === null || textareaBox === null) {
        throw new Error('the textarea did not render');
    }
    const paddingTop = await textarea.evaluate((element) => Number.parseFloat(getComputedStyle(element).paddingTop));

    expect(textareaBox.y - rootBox.y + paddingTop).toBeCloseTo(10);
    expect(rootBox.height).toBeCloseTo(38);
});

test('render the placeholder of an enabled textarea in the secondary colour', async ({ mount }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} placeholder={TEXTAREA_TEXT} />);
    const textarea = wrapper.getByTestId(TEXTAREA_TEST_ID).locator('textarea');

    expect(await textarea.evaluate(placeholderColor)).toBe(SECONDARY_COLOR);
});

test('render the text, placeholder and slot of a disabled textarea in the disabled colour', async ({ mount }) => {
    const wrapper = await mount(
        <Textarea data-test-id={TEXTAREA_TEST_ID} disabled placeholder={TEXTAREA_TEXT}>
            <Textarea.Slot name="right">
                <span data-test-id={SLOT_TEST_ID}>unit</span>
            </Textarea.Slot>
        </Textarea>,
    );
    const component = wrapper.getByTestId(TEXTAREA_TEST_ID);
    const textarea = component.locator('textarea');

    await expect(textarea).toHaveCSS('color', DISABLED_TEXT_COLOR);
    expect(await textarea.evaluate(placeholderColor)).toBe(DISABLED_TEXT_COLOR);
    await expect(component.getByTestId(SLOT_TEST_ID)).toHaveCSS('color', DISABLED_TEXT_COLOR);
});

for (const status of ['success', 'error'] as const) {
    test(`renders the ${status} icon at 16px in a 24px box, 6px from the outer top and end`, async ({ mount }) => {
        const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} status={status} />);
        const component = wrapper.getByTestId(TEXTAREA_TEST_ID);
        const icon = component.locator('svg');
        const rootBox = await component.boundingBox();
        const iconBox = await icon.boundingBox();
        const itemBox = await icon.locator('..').boundingBox();
        if (rootBox === null || iconBox === null || itemBox === null) {
            throw new Error('the status icon did not render');
        }

        expect(iconBox.width).toBeCloseTo(16);
        expect(itemBox.width).toBeCloseTo(24);
        expect(itemBox.height).toBeCloseTo(24);
        expect(iconBox.x - itemBox.x).toBeCloseTo(4);
        expect(iconBox.y - itemBox.y).toBeCloseTo(4);
        expect(itemBox.y - rootBox.y).toBeCloseTo(6);
        expect(rootBox.x + rootBox.width - (itemBox.x + itemBox.width)).toBeCloseTo(6);
    });
}

test('renders the resize handle at 10px', async ({ mount }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} resizable />);
    const handle = wrapper.getByTestId(`${TEXTAREA_TEST_ID}-resize-handle`);

    await expect(handle).toHaveCSS('width', '10px');
    await expect(handle).toHaveCSS('height', '10px');
});

test('caps an autosize textarea at maxRows lines plus its padding and border', async ({ mount }) => {
    const wrapper = await mount(
        <Textarea data-test-id={TEXTAREA_TEST_ID} autosize maxRows={3} value={'1\n2\n3\n4\n5\n6'} />,
    );
    const rootBox = await wrapper.getByTestId(TEXTAREA_TEST_ID).boundingBox();

    // 3 lines of 18px, 9px padding above and below, 1px border above and below
    expect(rootBox?.height).toBeCloseTo(74);
});

test('starts the content of both slots level with the first text line', async ({ mount }) => {
    const wrapper = await mount(
        <Textarea data-test-id={TEXTAREA_TEST_ID} defaultValue={TEXTAREA_TEXT}>
            <Textarea.Slot name="left">
                <span data-test-id={`${SLOT_TEST_ID}-left`} style={{ display: 'block', height: 16 }} />
            </Textarea.Slot>
            <Textarea.Slot name="right">
                <span data-test-id={`${SLOT_TEST_ID}-right`} style={{ display: 'block', height: 16 }} />
            </Textarea.Slot>
        </Textarea>,
    );
    const component = wrapper.getByTestId(TEXTAREA_TEST_ID);
    const textarea = component.locator('textarea');
    const textareaBox = await textarea.boundingBox();
    const leftBox = await component.getByTestId(`${SLOT_TEST_ID}-left`).boundingBox();
    const rightBox = await component.getByTestId(`${SLOT_TEST_ID}-right`).boundingBox();
    if (textareaBox === null || leftBox === null || rightBox === null) {
        throw new Error('the textarea and its slots did not render');
    }
    const paddingTop = await textarea.evaluate((element) => Number.parseFloat(getComputedStyle(element).paddingTop));

    expect(leftBox.y).toBeCloseTo(textareaBox.y + paddingTop);
    expect(rightBox.y).toBeCloseTo(textareaBox.y + paddingTop);
});

test('starts the decorator level with the first text line', async ({ mount }) => {
    const wrapper = await mount(
        <Textarea
            data-test-id={TEXTAREA_TEST_ID}
            decorator={<span data-test-id="decorator" style={{ display: 'block', height: 16 }} />}
            defaultValue={TEXTAREA_TEXT}
        />,
    );
    const component = wrapper.getByTestId(TEXTAREA_TEST_ID);
    const textarea = component.locator('textarea');
    const textareaBox = await textarea.boundingBox();
    const decoratorBox = await component.getByTestId('decorator').boundingBox();
    if (textareaBox === null || decoratorBox === null) {
        throw new Error('the textarea and its decorator did not render');
    }
    const paddingTop = await textarea.evaluate((element) => Number.parseFloat(getComputedStyle(element).paddingTop));

    expect(decoratorBox.y).toBeCloseTo(textareaBox.y + paddingTop);
});

test('sizes an autosize textarea without maxRows to its lines plus its padding and border', async ({ mount }) => {
    const wrapper = await mount(<Textarea data-test-id={TEXTAREA_TEST_ID} autosize value={'1\n2\n3'} />);
    const rootBox = await wrapper.getByTestId(TEXTAREA_TEST_ID).boundingBox();

    // 3 lines of 18px, 9px padding above and below, 1px border above and below
    expect(rootBox?.height).toBeCloseTo(74);
});
