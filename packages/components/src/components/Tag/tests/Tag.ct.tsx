/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconIcon } from '@frontify/fondue-icons';
import { expect, test } from '@playwright/experimental-ct-react';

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
    expect(icon).toBe('12');
});

test('should render lang on the element holding the content', async ({ mount }) => {
    const wrapper = await mount(
        <Tag data-test-id="tag-root" lang="fr-CH">
            {TAG_TEXT}
        </Tag>,
    );
    await expect(wrapper.getByTestId('tag-root')).toHaveAttribute('lang', 'fr-CH');
});

test('should render the text in medium weight', async ({ mount }) => {
    const wrapper = await mount(<Tag>{TAG_TEXT}</Tag>);
    await expect(wrapper.getByTestId('tag')).toHaveCSS('font-weight', '500');
});

test('should apply the small paddings', async ({ mount }) => {
    const wrapper = await mount(<Tag size="small">{TAG_TEXT}</Tag>);
    const content = wrapper.getByTestId('tag');
    await expect(content).toHaveCSS('padding-top', '2px');
    await expect(content).toHaveCSS('padding-bottom', '2px');
    await expect(content).toHaveCSS('padding-left', '4px');
    await expect(content).toHaveCSS('padding-right', '8px');
});

for (const [size, actionWidth] of [
    ['default', '24px'],
    ['small', '20px'],
] as const) {
    test(`should size the action button and the space before it in a ${size} tag`, async ({ mount }) => {
        const wrapper = await mount(
            <Tag size={size} onDismiss={() => {}}>
                {TAG_TEXT}
            </Tag>,
        );
        const content = wrapper.getByTestId('tag');
        await expect(content).toHaveCSS('padding-right', '2px');
        await expect(content).toHaveCSS('margin-right', '0px');
        await expect(wrapper.getByRole('button', { name: 'Dismiss' })).toHaveCSS('width', actionWidth);
    });
}

test('should render the add icon at 12px', async ({ mount }) => {
    const wrapper = await mount(<Tag onAddClick={() => {}}>{TAG_TEXT}</Tag>);
    await expect(wrapper.locator('button svg')).toHaveCSS('width', '12px');
});
