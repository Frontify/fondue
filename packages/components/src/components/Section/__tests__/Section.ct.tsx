/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';

const SECTION_TEXT = 'sample section';

test('should render without error', async ({ mount }) => {
    const wrapper = await mount('Section/Default');
    const component = wrapper.getByTestId('section-root');
    await expect(component).toBeVisible();
    await expect(component).toContainText(SECTION_TEXT);
    await expect(component).toHaveCSS('padding', '100px');
    await expect(component).toHaveCSS('margin', '40px');
    await expect(component).toHaveCSS('max-width', '1000px');
});

test('should not inherit parent props', async ({ mount }) => {
    const wrapper = await mount('Section/NotInheritParentProps');
    const component = wrapper.getByTestId('section-root');

    await expect(component).toHaveCSS('padding', '20px');
    await expect(component).toHaveCSS('margin', '50px');

    const child = component.getByTestId('flex-child');

    await expect(child).not.toHaveCSS('padding', '20px');
    await expect(child).not.toHaveCSS('margin', '50px');
});

test('should render with size tokens', async ({ mount }) => {
    const wrapper = await mount('Section/SizeTokens');
    const component = wrapper.getByTestId('section-root');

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

test('should render lang on the root element', async ({ mount }) => {
    const wrapper = await mount('Section/LangOnTheRootElement');
    await expect(wrapper.getByTestId('section-root')).toHaveAttribute('lang', 'fr-CH');
});
