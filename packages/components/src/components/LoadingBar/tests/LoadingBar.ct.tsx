/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';

test('should render with the correct value', async ({ mount }) => {
    const wrapper = await mount('LoadingBar/CorrectValue');
    const component = wrapper.getByTestId('loading-bar-root');

    await expect(component).toHaveAttribute('role', 'progressbar');
    await expect(component).toHaveAttribute('aria-valuenow', '60');
    await expect(component).toHaveAttribute('aria-valuemax', '120');
    await expect(component).toHaveAttribute('aria-valuetext', '50%');
});

test('should render with the correct computed label', async ({ mount }) => {
    const wrapper = await mount('LoadingBar/CorrectComputedLabel');
    const component = wrapper.getByTestId('loading-bar-root');

    await expect(component).toHaveAttribute('aria-label', 'Fondue Loading Bar');

    // oxlint-disable-next-line no-warning-comments -- still unresolved, keep the marker searchable
    // FIXME: Playwright somehow return `undefined` when the component executes `getValueLabel`, bug?
    // await expect(container).toHaveAttribute('aria-valuetext', '60 of 120');
});

test('should render in indeterminate state', async ({ mount }) => {
    const wrapper = await mount('LoadingBar/InIndeterminateState');
    const component = wrapper.getByTestId('loading-bar-root');

    await expect(component).toHaveAttribute('aria-busy', 'true');
    await expect(component).not.toHaveAttribute('aria-valuetext');
});

test('should render progress 0%', async ({ mount }) => {
    const wrapper = await mount('LoadingBar/Progress0');
    const component = wrapper.getByTestId('loading-bar-root');

    await expect(component).toHaveCSS('--loading-bar-proportion', 'calc(0 / 100)');
});

test('should render progress 42%', async ({ mount }) => {
    const wrapper = await mount('LoadingBar/Progress42');
    const component = wrapper.getByTestId('loading-bar-root');

    await expect(component).toHaveCSS('--loading-bar-proportion', 'calc(42 / 100)');
});

test('should render progress 100 as 100%', async ({ mount }) => {
    const wrapper = await mount('LoadingBar/Progress100As100');
    const component = wrapper.getByTestId('loading-bar-root');

    await expect(component).toHaveCSS('--loading-bar-proportion', 'calc(100 / 100)');
});

test('should render progress 70 with 140 max as 50%', async ({ mount }) => {
    const wrapper = await mount('LoadingBar/Progress70With140MaxAs50');
    const component = wrapper.getByTestId('loading-bar-root');

    await expect(component).toHaveCSS('--loading-bar-proportion', 'calc(70 / 140)');
});

test('should render progress 0 with 140 max as 0%', async ({ mount }) => {
    const wrapper = await mount('LoadingBar/Progress0With140MaxAs0');
    const component = wrapper.getByTestId('loading-bar-root');

    await expect(component).toHaveCSS('--loading-bar-proportion', 'calc(0 / 140)');
});

test('should render progress 140 with 140 max as 100%', async ({ mount }) => {
    const wrapper = await mount('LoadingBar/Progress140With140MaxAs100');
    const component = wrapper.getByTestId('loading-bar-root');

    await expect(component).toHaveCSS('--loading-bar-proportion', 'calc(140 / 140)');
});

test('should render intermediate state with max value', async ({ mount }) => {
    const wrapper = await mount('LoadingBar/IntermediateStateWithMaxValue');
    const component = wrapper.getByTestId('loading-bar-root');

    await expect(component).toHaveAttribute('aria-busy', 'true');
    await expect(component).not.toHaveAttribute('aria-valuetext');
});

test('should render with correct data attribute for default variant', async ({ mount }) => {
    const wrapper = await mount('LoadingBar/CorrectDataAttributeForDefaultVariant');
    const component = wrapper.getByTestId('loading-bar');
    await expect(component).toHaveAttribute('data-variant', 'default');
});

test('should render with correct data attribute for positive variant', async ({ mount }) => {
    const wrapper = await mount('LoadingBar/CorrectDataAttributeForPositiveVariant');
    const component = wrapper.getByTestId('loading-bar');
    await expect(component).toHaveAttribute('data-variant', 'positive');
});

test('should render with correct data attribute for negative variant', async ({ mount }) => {
    const wrapper = await mount('LoadingBar/CorrectDataAttributeForNegativeVariant');
    const component = wrapper.getByTestId('loading-bar');
    await expect(component).toHaveAttribute('data-variant', 'negative');
});

test('should render with correct data attribute for small size', async ({ mount }) => {
    const wrapper = await mount('LoadingBar/CorrectDataAttributeForSmallSize');
    const component = wrapper.getByTestId('loading-bar');
    await expect(component).toHaveAttribute('data-size', 'small');
});

test('should render with correct data attribute for medium size', async ({ mount }) => {
    const wrapper = await mount('LoadingBar/CorrectDataAttributeForMediumSize');
    const component = wrapper.getByTestId('loading-bar');
    await expect(component).toHaveAttribute('data-size', 'medium');
});

test('should render with correct data attribute for large size', async ({ mount }) => {
    const wrapper = await mount('LoadingBar/CorrectDataAttributeForLargeSize');
    const component = wrapper.getByTestId('loading-bar');
    await expect(component).toHaveAttribute('data-size', 'large');
});

test('should render with correct data attribute for x-large size', async ({ mount }) => {
    const wrapper = await mount('LoadingBar/CorrectDataAttributeForXLargeSize');
    const component = wrapper.getByTestId('loading-bar');
    await expect(component).toHaveAttribute('data-size', 'x-large');
});

test('should render with correct data attribute for rounded true', async ({ mount }) => {
    const wrapper = await mount('LoadingBar/CorrectDataAttributeForRoundedTrue');
    const component = wrapper.getByTestId('loading-bar');
    await expect(component).toHaveAttribute('data-rounded', 'true');
});

test('should render with correct data attribute for rounded false', async ({ mount }) => {
    const wrapper = await mount('LoadingBar/CorrectDataAttributeForRoundedFalse');
    const component = wrapper.getByTestId('loading-bar');
    await expect(component).toHaveAttribute('data-rounded', 'false');
});
