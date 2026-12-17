/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';

const GRID_TEXT = 'sample grid';

test('should render without error', async ({ mount }) => {
    const wrapper = await mount('Grid/Default');
    const component = wrapper.getByTestId('grid-root');

    await expect(component).toBeVisible();
    await expect(component).toContainText(
        `${GRID_TEXT}1${GRID_TEXT}2${GRID_TEXT}3${GRID_TEXT}4${GRID_TEXT}5${GRID_TEXT}6${GRID_TEXT}7`,
    );
});

test('should render with correct columns counts (number)', async ({ mount }) => {
    const wrapper = await mount('Grid/CorrectColumnsCountsNumber');
    const component = wrapper.getByTestId('grid-root');
    await expect(component).toHaveCSS('grid-template-columns', '416px 416px 416px');
});

test('should render with correct columns counts (string)', async ({ mount }) => {
    const wrapper = await mount('Grid/CorrectColumnsCountsString');

    const component = wrapper.getByTestId('grid-root');
    await expect(component).toHaveCSS('grid-template-columns', '208px 208px 208px 208px 208px 208px');
});

test('should not inherit parent props', async ({ mount }) => {
    const wrapper = await mount('Grid/NotInheritParentProps');
    const component = wrapper.getByTestId('grid-root');

    await expect(component).toHaveCSS('padding', '20px');
    await expect(component).toHaveCSS('margin', '50px');

    const child = component.getByTestId('flex-child');

    await expect(child).not.toHaveCSS('padding', '20px');
    await expect(child).not.toHaveCSS('margin', '50px');
});

test('should render with size tokens', async ({ mount }) => {
    const wrapper = await mount('Grid/SizeTokens');
    const component = wrapper.getByTestId('grid-root');

    await expect(component).toHaveCSS('padding', '36px');
    await expect(component).toHaveCSS('margin', '48px');
    await expect(component).toHaveCSS('gap', '40px 24px');
    await expect(component).toHaveCSS('min-width', '480px');
    await expect(component).toHaveCSS('width', '1024px');
    await expect(component).toHaveCSS('min-height', '72px');
    await expect(component).toHaveCSS('height', '80px');
    await expect(component).toHaveCSS('bottom', '64px');
    await expect(component).toHaveCSS('top', '60px');
    await expect(component).toHaveCSS('right', '56px');
    await expect(component).toHaveCSS('left', '52px');
});

test.describe('Responsiveness (base)', () => {
    test.use({ viewport: { width: 200, height: 200 } });

    test('should render with responsive columns counts', async ({ mount }) => {
        const wrapper = await mount('Grid/ResponsiveComponent');
        const component = wrapper.getByTestId('grid-root');
        await expect(component).toHaveCSS('grid-template-columns', '168px');
    });

    test('should render with correct responsive row counts', async ({ mount }) => {
        const wrapper = await mount('Grid/ResponsiveComponent');
        const component = wrapper.getByTestId('grid-root');
        await expect(component).toHaveCSS('grid-template-rows', '24px 24px 24px 24px 24px 24px');
    });
});

test.describe('Responsiveness (lg)', () => {
    test.use({ viewport: { width: 1600, height: 900 } });

    test('should render with responsive columns counts', async ({ mount }) => {
        const wrapper = await mount('Grid/ResponsiveComponent');
        const component = wrapper.getByTestId('grid-root');
        await expect(component).toHaveCSS('grid-template-columns', '784px 784px');
    });

    test('should render with correct responsive row counts', async ({ mount }) => {
        const wrapper = await mount('Grid/ResponsiveComponent');
        const component = wrapper.getByTestId('grid-root');
        await expect(component).toHaveCSS('grid-template-rows', '24px 24px 24px');
    });
});

test('should render lang on the root element', async ({ mount }) => {
    const wrapper = await mount('Grid/LangOnTheRootElement');
    await expect(wrapper.getByTestId('grid-root')).toHaveAttribute('lang', 'fr-CH');
});
