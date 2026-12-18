/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconIcon } from '@frontify/fondue-icons';
import { expect, test } from '@playwright/experimental-ct-react';

import { resolveToken } from '#/testutils/resolveToken';

import { Badge } from '../Badge';

const BADGE_TEXT = 'Frontify';
const DISABLE_TRANSITIONS = '*{transition:none !important}';

test('should render basic badge with text', async ({ mount }) => {
    const component = await mount(<Badge>{BADGE_TEXT}</Badge>);
    await expect(component).toContainText(BADGE_TEXT);
});

test('should render as button when clickable', async ({ mount }) => {
    const wrapper = await mount(
        <Badge data-test-id="badge-root" onClick={() => {}}>
            {BADGE_TEXT}
        </Badge>,
    );
    const component = wrapper.getByTestId('badge-root');
    await expect(component).toHaveRole('button');
});

test('static badge keeps its background on hover', async ({ mount, page }) => {
    const wrapper = await mount(<Badge data-test-id="badge-root">{BADGE_TEXT}</Badge>);
    const component = wrapper.getByTestId('badge-root');

    await page.addStyleTag({ content: DISABLE_TRANSITIONS });
    await component.hover();

    await expect(component).toHaveCSS('background-color', await resolveToken(component, '--color-primary-default'));
});

test('button badge changes its background on hover', async ({ mount, page }) => {
    const wrapper = await mount(
        <Badge data-test-id="badge-root" onClick={() => {}}>
            {BADGE_TEXT}
        </Badge>,
    );
    const component = wrapper.getByTestId('badge-root');

    await page.addStyleTag({ content: DISABLE_TRANSITIONS });
    await component.hover();

    await expect(component).toHaveCSS('background-color', await resolveToken(component, '--color-primary-hover'));
});

test('disabled status keeps its status and marks the dot disabled', async ({ mount }) => {
    const wrapper = await mount(
        <Badge data-test-id="badge-root" disabled status="positive">
            {BADGE_TEXT}
        </Badge>,
    );
    const status = wrapper.getByTestId('badge-status');

    await expect(status).toHaveAttribute('data-disabled', 'true');
    await expect(status).toHaveAttribute('data-status', 'positive');
    await expect(status).toHaveCSS(
        'background-color',
        await resolveToken(status, '--color-container-disabled-on-disabled-container'),
    );
});

test('disabled status with a custom colour shows the disabled dot colour', async ({ mount }) => {
    const wrapper = await mount(
        <Badge data-test-id="badge-root" disabled status="#ff0000">
            {BADGE_TEXT}
        </Badge>,
    );
    const status = wrapper.getByTestId('badge-status');

    await expect(status).toHaveCSS(
        'background-color',
        await resolveToken(status, '--color-container-disabled-on-disabled-container'),
    );
});

test('uses a 12px font size', async ({ mount }) => {
    const wrapper = await mount(<Badge data-test-id="badge-root">{BADGE_TEXT}</Badge>);

    await expect(wrapper.getByTestId('badge-root')).toHaveCSS('font-size', '12px');
});

test('should render status indicator when provided', async ({ mount }) => {
    const wrapper = await mount(
        <Badge data-test-id="badge-root" status="positive">
            {BADGE_TEXT}
        </Badge>,
    );
    const component = wrapper.getByTestId('badge-root');
    await expect(component.getByTestId('badge-status')).toBeVisible();
});

test('should render dismiss button when dismissable', async ({ mount }) => {
    const wrapper = await mount(
        <Badge data-test-id="badge-root" onDismiss={() => {}}>
            {BADGE_TEXT}
        </Badge>,
    );
    const component = wrapper.getByTestId('badge-root');
    await expect(component.locator('button[aria-label^="Dismiss"]')).toBeVisible();
});

test('should apply variant styles', async ({ mount }) => {
    const wrapper = await mount(
        <Badge data-test-id="badge-root" variant="warning">
            {BADGE_TEXT}
        </Badge>,
    );
    const component = wrapper.getByTestId('badge-root');
    await expect(component).toHaveAttribute('data-variant', 'warning');
});

test('should apply size styles', async ({ mount }) => {
    const wrapper = await mount(
        <Badge data-test-id="badge-root" size="small">
            {BADGE_TEXT}
        </Badge>,
    );
    const component = wrapper.getByTestId('badge-root');
    await expect(component).toHaveAttribute('data-size', 'small');
});

test('should apply emphasis styles', async ({ mount }) => {
    const wrapper = await mount(
        <Badge data-test-id="badge-root" emphasis="weak">
            {BADGE_TEXT}
        </Badge>,
    );
    const component = wrapper.getByTestId('badge-root');
    await expect(component).toHaveAttribute('data-emphasis', 'weak');
});

test('should handle disabled state', async ({ mount }) => {
    const wrapper = await mount(
        <Badge data-test-id="badge-root" disabled>
            {BADGE_TEXT}
        </Badge>,
    );
    const component = wrapper.getByTestId('badge-root');
    await expect(component).toHaveAttribute('data-disabled', 'true');
});

test('should render icon with text', async ({ mount }) => {
    const component = await mount(
        <Badge>
            <IconIcon />
            {BADGE_TEXT}
        </Badge>,
    );
    await expect(component.locator('svg')).toBeVisible();
    await expect(component).toContainText(BADGE_TEXT);
});

test('should trigger onDismiss when close clicked', async ({ mount }) => {
    let dismissed = false;
    const component = await mount(
        <Badge
            onDismiss={() => {
                dismissed = true;
            }}
        >
            {BADGE_TEXT}
        </Badge>,
    );
    await component.locator('button[aria-label^="Dismiss"]').click();
    expect(dismissed).toBe(true);
});

test('should render correct cross icon size', async ({ mount }) => {
    const component = await mount(<Badge onDismiss={() => {}}>{BADGE_TEXT}</Badge>);
    const icon = await component.locator('svg').getAttribute('width');
    expect(icon).toBe('12');
});

test('should keep regular font weight when wrapped in a bold ancestor', async ({ mount }) => {
    const wrapper = await mount(
        <div style={{ fontWeight: 'bold' }}>
            <Badge data-test-id="badge-root">{BADGE_TEXT}</Badge>
        </div>,
    );
    const component = wrapper.getByTestId('badge-root');
    const fontWeight = await component.evaluate((element) => getComputedStyle(element).fontWeight);
    expect(fontWeight).toBe('400');
});

test('should render lang on the badge element', async ({ mount }) => {
    const wrapper = await mount(
        <Badge data-test-id="badge-root" lang="fr-CH">
            {BADGE_TEXT}
        </Badge>,
    );
    await expect(wrapper.getByTestId('badge-root')).toHaveAttribute('lang', 'fr-CH');
});
