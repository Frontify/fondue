/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconIcon } from '@frontify/fondue-icons';
import { expect, test } from '@playwright/experimental-ct-react';

import { resolveToken } from '#/testutils/resolveToken';

import { Tag } from '../Tag';

const TAG_TEXT = 'Frontify';

test('should render basic tag with text', async ({ mount }) => {
    const component = await mount(<Tag>{TAG_TEXT}</Tag>);
    await expect(component).toContainText(TAG_TEXT);
});

test('should render as button when clickable', async ({ mount }) => {
    const component = await mount(<Tag onClick={() => {}}>{TAG_TEXT}</Tag>);
    await expect(component.locator('button').first()).toBeVisible();
    await expect(component.locator('button').first()).toHaveClass(/mainContent/);
});

test('should render dismiss button when dismissable', async ({ mount }) => {
    const component = await mount(<Tag onDismiss={() => {}}>{TAG_TEXT}</Tag>);
    await expect(component.locator('button[aria-label^="Dismiss"]')).toBeVisible();
});

test('should apply variant styles', async ({ mount }) => {
    const wrapper = await mount(
        <Tag data-test-id="tag-root" variant="highlight">
            {TAG_TEXT}
        </Tag>,
    );
    const component = wrapper.locator('div').first();

    await expect(component).toHaveAttribute('data-variant', 'highlight');
});

test('should apply size styles', async ({ mount }) => {
    const wrapper = await mount(
        <Tag data-test-id="tag-root" size="small">
            {TAG_TEXT}
        </Tag>,
    );
    const component = wrapper.locator('div').first();

    await expect(component).toHaveAttribute('data-size', 'small');
});

test('should apply emphasis styles', async ({ mount }) => {
    const wrapper = await mount(
        <Tag data-test-id="tag-root" emphasis="weak">
            {TAG_TEXT}
        </Tag>,
    );
    const component = wrapper.locator('div').first();
    await expect(component).toHaveAttribute('data-emphasis', 'weak');
});

test('should handle disabled state', async ({ mount }) => {
    const wrapper = await mount(
        <Tag disabled data-test-id="tag-root">
            {TAG_TEXT}
        </Tag>,
    );
    const component = wrapper.locator('div').first();
    await expect(component).toHaveAttribute('data-disabled', 'true');
});

test('disabled color resolves instead of inheriting', async ({ mount }) => {
    const wrapper = await mount(
        <div style={{ color: 'rgb(255, 0, 0)' }}>
            <Tag disabled data-test-id="tag-root">
                {TAG_TEXT}
            </Tag>
        </div>,
    );
    const tag = wrapper.getByTestId('tag-root');


    await expect(tag).toHaveCSS('color', await resolveToken(tag, '--color-container-disabled-on-disabled-container'));
});

test('disabled tag keeps its disabled color on hover', async ({ mount }) => {
    const wrapper = await mount(
        <Tag disabled data-test-id="tag-root">
            {TAG_TEXT}
        </Tag>,
    );
    const tag = wrapper.getByTestId('tag-root');

    await tag.hover();

    await expect(tag).toHaveCSS('color', await resolveToken(tag, '--color-container-disabled-on-disabled-container'));
});

test('disabled clickable tag keeps its resting background on hover', async ({ mount, page }) => {
    await page.addStyleTag({ content: '*{transition:none!important}' });
    const wrapper = await mount(
        <Tag disabled onClick={() => {}} data-test-id="tag-root">
            {TAG_TEXT}
        </Tag>,
    );
    const clickable = wrapper.getByTestId('tag-root');
    const restingBackground = await clickable.evaluate((element) => getComputedStyle(element).backgroundColor);

    await clickable.hover();

    await expect(clickable).toHaveCSS('background-color', restingBackground);
});

test('should render icon with text', async ({ mount }) => {
    const wrapper = await mount(
        <Tag data-test-id="tag-root">
            <IconIcon />
            {TAG_TEXT}
        </Tag>,
    );
    const component = wrapper.locator('div').first();
    await expect(component.locator('svg')).toBeVisible();
    await expect(component).toContainText(TAG_TEXT);
});

test('should trigger onDismiss when close clicked', async ({ mount }) => {
    let dismissed = false;
    const wrapper = await mount(
        <Tag
            onDismiss={() => {
                dismissed = true;
            }}
        >
            {TAG_TEXT}
        </Tag>,
    );
    const component = wrapper.locator('div').first();
    await component.locator('button[aria-label^="Dismiss"]').click();
    expect(dismissed).toBe(true);
});

test('should render correct cross icon size', async ({ mount }) => {
    const wrapper = await mount(<Tag onDismiss={() => {}}>{TAG_TEXT}</Tag>);
    const component = wrapper.locator('div').first();
    const icon = await component.locator('svg').getAttribute('width');
    expect(icon).toBe('16');
});

test('should render lang on the element holding the content', async ({ mount }) => {
    const wrapper = await mount(
        <Tag data-test-id="tag-root" lang="fr-CH">
            {TAG_TEXT}
        </Tag>,
    );
    await expect(wrapper.getByTestId('tag-root')).toHaveAttribute('lang', 'fr-CH');
});
