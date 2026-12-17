/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';

test('should render without error', async ({ mount }) => {
    const component = await mount('Divider/Default');
    await expect(component).toBeVisible();
});

test('should render with data-test-id', async ({ mount }) => {
    const wrapper = await mount('Divider/DataTestId');
    const component = wrapper.getByTestId('test-id');
    await expect(component).toBeVisible();
});

test('should render with custom classname', async ({ mount }) => {
    const wrapper = await mount('Divider/CustomClassname');
    const component = wrapper.getByTestId('divider-root');
    await expect(component).toHaveClass(/tw-h-96/);
});

test('should render with style solid', async ({ mount }) => {
    const wrapper = await mount('Divider/StyleSolid');
    const component = wrapper.getByTestId('divider-root');
    await expect(component).toHaveAttribute('data-variant', 'solid');
});

test('should render with style dashed', async ({ mount }) => {
    const wrapper = await mount('Divider/StyleDashed');
    const component = wrapper.getByTestId('divider-root');
    await expect(component).toHaveAttribute('data-variant', 'dashed');
});

test('should render with style noline', async ({ mount }) => {
    const wrapper = await mount('Divider/StyleNoline');
    const component = wrapper.getByTestId('divider-root');
    await expect(component).toHaveAttribute('data-variant', 'noline');
});

test('should render with color weak', async ({ mount }) => {
    const wrapper = await mount('Divider/ColorWeak');
    const component = wrapper.getByTestId('divider-root');
    await expect(component).toHaveAttribute('data-color', 'weak');
});

test('should render with color default', async ({ mount }) => {
    const wrapper = await mount('Divider/ColorDefault');
    const component = wrapper.getByTestId('divider-root');
    await expect(component).toHaveAttribute('data-color', 'default');
});

test('should render with color strong', async ({ mount }) => {
    const wrapper = await mount('Divider/ColorStrong');
    const component = wrapper.getByTestId('divider-root');
    await expect(component).toHaveAttribute('data-color', 'strong');
});

test('should render with direction vertical', async ({ mount }) => {
    const wrapper = await mount('Divider/DirectionVertical');
    const component = wrapper.getByTestId('divider-root');
    await expect(component).toHaveAttribute('data-orientation', 'vertical');
});

test('should render with padding none horizontal', async ({ mount }) => {
    const wrapper = await mount('Divider/PaddingNoneHorizontal');
    const component = wrapper.getByTestId('divider-root');
    await expect(component).toHaveAttribute('data-padding', 'none');
});

test('should render with padding none vertical', async ({ mount }) => {
    const wrapper = await mount('Divider/PaddingNoneVertical');
    const component = wrapper.getByTestId('divider-root');
    await expect(component).toHaveAttribute('data-padding', 'none');
});

test('should render with padding small horizontal', async ({ mount }) => {
    const wrapper = await mount('Divider/PaddingSmallHorizontal');
    const component = wrapper.getByTestId('divider-root');
    await expect(component).toHaveAttribute('data-padding', 'small');
});

test('should render with padding small vertical', async ({ mount }) => {
    const wrapper = await mount('Divider/PaddingSmallVertical');
    const component = wrapper.getByTestId('divider-root');
    await expect(component).toHaveAttribute('data-padding', 'small');
});

test('should render with padding medium horizontal', async ({ mount }) => {
    const wrapper = await mount('Divider/PaddingMediumHorizontal');
    const component = wrapper.getByTestId('divider-root');
    await expect(component).toHaveAttribute('data-padding', 'medium');
});

test('should render with padding medium vertical', async ({ mount }) => {
    const wrapper = await mount('Divider/PaddingMediumVertical');
    const component = wrapper.getByTestId('divider-root');
    await expect(component).toHaveAttribute('data-padding', 'medium');
});

test('should render with padding large horizontal', async ({ mount }) => {
    const wrapper = await mount('Divider/PaddingLargeHorizontal');
    const component = wrapper.getByTestId('divider-root');
    await expect(component).toHaveAttribute('data-padding', 'large');
});

test('should render with padding large vertical', async ({ mount }) => {
    const wrapper = await mount('Divider/PaddingLargeVertical');
    const component = wrapper.getByTestId('divider-root');
    await expect(component).toHaveAttribute('data-padding', 'large');
});

test('should expose a vertical divider as vertical to assistive technology', async ({ mount }) => {
    const wrapper = await mount('Divider/DirectionVertical');
    const component = wrapper.getByTestId('divider-root');
    await expect(component).toHaveAttribute('role', 'separator');
    await expect(component).toHaveAttribute('aria-orientation', 'vertical');
});

test('should not set aria-orientation on a horizontal divider', async ({ mount }) => {
    const wrapper = await mount('Divider/NotSetAriaOrientationOnAHorizontalDivider');
    const component = wrapper.getByTestId('divider-root');
    await expect(component).toHaveAttribute('role', 'separator');
    await expect(component).not.toHaveAttribute('aria-orientation');
});

test('should render a vertical divider 1px wide without a CSS reset', async ({ mount }) => {
    const wrapper = await mount('Divider/PaddingNoneVertical');
    const component = wrapper.getByTestId('divider-root');
    const widths = await component.evaluate((element) => {
        const style = getComputedStyle(element);
        return [style.borderTopWidth, style.borderRightWidth, style.borderBottomWidth, style.borderLeftWidth];
    });
    const box = await component.boundingBox();

    expect(widths.filter((width) => width !== '0px')).toHaveLength(1);
    expect(box?.width).toBe(1);
});

test('should render a horizontal divider 1px high without a CSS reset', async ({ mount }) => {
    const wrapper = await mount('Divider/PaddingNoneHorizontal');
    const component = wrapper.getByTestId('divider-root');
    const box = await component.boundingBox();

    expect(box?.height).toBe(1);
});
