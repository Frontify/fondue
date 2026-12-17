/* (c) Copyright Frontify Ltd., all rights reserved. */

import { test, expect } from '@playwright/test';
import sinon from 'sinon';

import { type AppliesTruncateClass, type CallsNavigateOnClick, type LinkWithCorrectText } from './Link.ct.fixtures';

test('renders link with correct text', async ({ mount }) => {
    const navigateStub = sinon.stub();

    const component = await mount<typeof LinkWithCorrectText>('Link/LinkWithCorrectText', { navigateStub });

    await expect(component).toBeVisible();
    await expect(component).toHaveText('Test Link');
});

test('calls navigate on click', async ({ mount }) => {
    const navigateStub = sinon.stub();

    const wrapper = await mount<typeof CallsNavigateOnClick>('Link/CallsNavigateOnClick', { navigateStub });
    const component = wrapper.getByTestId('link-root');

    await component.click();
    expect(navigateStub.calledOnceWith('/bar')).toBeTruthy();
});

test('applies truncate class', async ({ mount }) => {
    const navigateStub = sinon.stub();

    const component = await mount<typeof AppliesTruncateClass>('Link/AppliesTruncateClass', { navigateStub });

    await expect(component.locator('a')).toHaveClass(/truncate/);
});
