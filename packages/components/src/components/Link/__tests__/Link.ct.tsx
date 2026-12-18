/* (c) Copyright Frontify Ltd., all rights reserved. */

import { test, expect } from '@playwright/experimental-ct-react';
import sinon from 'sinon';

import { resolveToken } from '#/testutils/resolveToken';

import { RouterProvider } from '../../RouterProvider/RouterProvider';
import { Link } from '../Link';

test('defaults to medium weight and an always underline', async ({ mount }) => {
    const wrapper = await mount(
        <RouterProvider navigate={sinon.stub()} useHref={sinon.stub()}>
            <Link href="/foo" data-test-id="link-root">
                Test Link
            </Link>
        </RouterProvider>,
    );
    const link = wrapper.getByTestId('link-root');

    await expect(link).toHaveClass(/weight-medium/);
    await expect(link).toHaveCSS('font-weight', '500');
    await expect(link).toHaveCSS('text-decoration-line', 'underline');
});

test('standalone link underlines on hover only', async ({ mount }) => {
    const wrapper = await mount(
        <RouterProvider navigate={sinon.stub()} useHref={sinon.stub()}>
            <Link href="/foo" underline="hover" data-test-id="link-root">
                Test Link
            </Link>
        </RouterProvider>,
    );

    const link = wrapper.getByTestId('link-root');

    await expect(link).toHaveClass(/underline-hover/);
    await expect(link).toHaveCSS('text-decoration-line', 'none');

    await link.hover();

    await expect(link).toHaveCSS('text-decoration-line', 'underline');
});

test('primary link changes color on hover and press', async ({ mount, page }) => {
    const wrapper = await mount(
        <RouterProvider navigate={sinon.stub()} useHref={sinon.stub()}>
            <Link href="/foo" data-test-id="link-root">
                Test Link
            </Link>
        </RouterProvider>,
    );
    const link = wrapper.getByTestId('link-root');

    await link.hover();

    await expect(link).toHaveCSS('color', await resolveToken(link, '--color-primary-hover'));

    await page.mouse.down();

    await expect(link).toHaveCSS('color', await resolveToken(link, '--color-primary-active'));

    await page.mouse.up();
});

test('highlight link changes color on hover', async ({ mount }) => {
    const wrapper = await mount(
        <RouterProvider navigate={sinon.stub()} useHref={sinon.stub()}>
            <Link href="/foo" color="highlight" data-test-id="link-root">
                Test Link
            </Link>
        </RouterProvider>,
    );
    const link = wrapper.getByTestId('link-root');

    await link.hover();

    await expect(link).toHaveCSS('color', await resolveToken(link, '--color-highlight-hover'));
});

test('highlight link changes color on press', async ({ mount, page }) => {
    const wrapper = await mount(
        <RouterProvider navigate={sinon.stub()} useHref={sinon.stub()}>
            <Link href="/foo" color="highlight" data-test-id="link-root">
                Test Link
            </Link>
        </RouterProvider>,
    );
    const link = wrapper.getByTestId('link-root');

    await link.hover();
    await page.mouse.down();

    await expect(link).toHaveCSS('color', await resolveToken(link, '--color-highlight-active'));

    await page.mouse.up();
});

test('disabled on-container color resolves instead of inheriting', async ({ mount }) => {
    const wrapper = await mount(
        <RouterProvider navigate={sinon.stub()} useHref={sinon.stub()}>
            <div style={{ color: 'rgb(255, 0, 0)' }}>
                <Link href="/foo" onContainer="disabled" data-test-id="link-root">
                    Test Link
                </Link>
            </div>
        </RouterProvider>,
    );

    const link = wrapper.getByTestId('link-root');

    await expect(link).toHaveCSS('color', await resolveToken(link, '--color-container-disabled-on-disabled-container'));
});

test('renders link with correct text', async ({ mount }) => {
    const navigateStub = sinon.stub();
    const useHrefStub = sinon.stub();

    const component = await mount(
        <RouterProvider navigate={navigateStub} useHref={useHrefStub}>
            <Link href="/foo">Test Link</Link>
        </RouterProvider>,
    );

    await expect(component).toBeVisible();
    await expect(component).toHaveText('Test Link');
});

test('calls navigate on click', async ({ mount }) => {
    const navigateStub = sinon.stub();
    const useHrefStub = sinon.stub().returns('/resolved/bar');

    const wrapper = await mount(
        <RouterProvider navigate={navigateStub} useHref={useHrefStub}>
            <Link href="/bar" data-test-id="link-root">
                Navigate Link
            </Link>
        </RouterProvider>,
    );
    const component = wrapper.getByTestId('link-root');

    await component.click();
    expect(navigateStub.calledOnceWith('/bar')).toBeTruthy();
});

test('applies truncate class', async ({ mount }) => {
    const navigateStub = sinon.stub();
    const useHrefStub = sinon.stub().returns('/resolved/truncate');

    const component = await mount(
        <RouterProvider navigate={navigateStub} useHref={useHrefStub}>
            <div style={{ width: 100 }}>
                <Link href="/truncate" truncate>
                    Truncated Link With A Very Long Text That Should Be Truncated
                </Link>
            </div>
        </RouterProvider>,
    );

    await expect(component.locator('a')).toHaveClass(/truncate/);
});
