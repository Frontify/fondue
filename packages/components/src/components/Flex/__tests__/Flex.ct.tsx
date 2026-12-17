/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';

const FLEX_TEXT = 'sample flex';

test('should render without error', async ({ mount }) => {
    const wrapper = await mount('Flex/Default');
    const component = wrapper.getByTestId('flex-root');
    await expect(component).toBeVisible();
    await expect(component).toContainText(FLEX_TEXT);
});

test('should not inherit parent props', async ({ mount }) => {
    const wrapper = await mount('Flex/NotInheritParentProps');
    const component = wrapper.getByTestId('flex-root');

    await expect(component).toHaveCSS('padding', '20px');
    await expect(component).toHaveCSS('gap', '50px');

    const child = component.getByTestId('flex-child');

    await expect(child).not.toHaveCSS('padding', '20px');
    await expect(child).not.toHaveCSS('gap', '50px');
});

test('should render with size tokens', async ({ mount }) => {
    const wrapper = await mount('Flex/SizeTokens');
    const component = wrapper.getByTestId('flex-root');

    await expect(component).toHaveCSS('padding', '32px');
    await expect(component).toHaveCSS('margin', '40px 0px');
    await expect(component).toHaveCSS('gap', '64px');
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

    test('should render with responsive flex directions', async ({ mount }) => {
        const wrapper = await mount('Flex/ResponsiveComponent');
        const component = wrapper.getByTestId('flex-root');
        await expect(component).toHaveCSS('flex-direction', 'row');
        await expect(component).toHaveCSS('gap', '80px');
        await expect(component).toHaveCSS('padding', '10px');
    });
});

test.describe('Responsiveness (lg)', () => {
    test.use({ viewport: { width: 1600, height: 900 } });

    test('should render with responsive flex directions', async ({ mount }) => {
        const wrapper = await mount('Flex/ResponsiveComponent');
        const component = wrapper.getByTestId('flex-root');
        await expect(component).toHaveCSS('flex-direction', 'column');
        await expect(component).toHaveCSS('gap', '120px');
        await expect(component).toHaveCSS('padding', '100px');
    });
});

test('should render lang on the root element', async ({ mount }) => {
    const wrapper = await mount('Flex/LangOnTheRootElement');
    await expect(wrapper.getByTestId('flex-root')).toHaveAttribute('lang', 'fr-CH');
});
