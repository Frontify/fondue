/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';

const BOX_TEXT = 'sample box';

test('should render with more precise padding/margin', async ({ mount }) => {
    const wrapper = await mount('Box/MorePrecisePaddingMargin');
    const component = wrapper.getByTestId('box-root');
    await expect(component).toContainText(BOX_TEXT);
    await expect(component).toHaveCSS('padding', '60px 40px');
    await expect(component).toHaveCSS('margin', '120px 100px');
});

test('should render with normal padding/margin', async ({ mount }) => {
    const wrapper = await mount('Box/NormalPaddingMargin');
    const component = wrapper.getByTestId('box-root');
    await expect(component).toHaveCSS('padding', '20px');
    await expect(component).toHaveCSS('margin', '80px');
});

test('should render with size tokens', async ({ mount }) => {
    const wrapper = await mount('Box/SizeTokens');
    const component = wrapper.getByTestId('box-root');

    await expect(component).toHaveCSS('padding', '24px');
    await expect(component).toHaveCSS('margin', '80px');
    await expect(component).toHaveCSS('min-width', '480px');
    await expect(component).toHaveCSS('width', '1024px');
    await expect(component).toHaveCSS('min-height', '72px');
    await expect(component).toHaveCSS('height', '80px');
    await expect(component).toHaveCSS('bottom', '64px');
    await expect(component).toHaveCSS('top', '60px');
    await expect(component).toHaveCSS('right', '56px');
    await expect(component).toHaveCSS('left', '52px');
});

test('should not inherit parent props', async ({ mount }) => {
    const wrapper = await mount('Box/NotInheritParentProps');
    const component = wrapper.getByTestId('box-root');

    await expect(component).toHaveCSS('padding', '20px');
    await expect(component).toHaveCSS('margin', '50px');

    const child = component.getByTestId('flex-child');

    await expect(child).not.toHaveCSS('padding', '20px');
    await expect(child).not.toHaveCSS('margin', '50px');
});

test.describe('Responsiveness (base)', () => {
    test.use({ viewport: { width: 200, height: 200 } });

    test('should render with responsive padding/margin', async ({ mount }) => {
        const wrapper = await mount('Box/ResponsiveComponent');
        const component = wrapper.getByTestId('box-root');
        await expect(component).toHaveCSS('padding', '20px');
        await expect(component).toHaveCSS('margin', '80px');
    });
});

test.describe('Responsiveness (lg)', () => {
    test.use({ viewport: { width: 1600, height: 900 } });

    test('should render with responsive padding/margin', async ({ mount }) => {
        const wrapper = await mount('Box/ResponsiveComponent');
        const component = wrapper.getByTestId('box-root');
        await expect(component).toHaveCSS('padding', '60px');
        await expect(component).toHaveCSS('margin', '120px');
    });
});

test('should render lang on the root element', async ({ mount }) => {
    const wrapper = await mount('Box/LangOnTheRootElement');
    await expect(wrapper.getByTestId('box-root')).toHaveAttribute('lang', 'fr-CH');
});
