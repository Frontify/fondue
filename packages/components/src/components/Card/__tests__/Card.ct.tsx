/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconFolderFilled } from '@frontify/fondue-icons';
import { expect, test } from '@playwright/experimental-ct-react';
import { type Locator } from '@playwright/test';

import { resolveToken } from '#/testutils/resolveToken';

import { Dropdown } from '../../Dropdown/Dropdown';
import { RouterProvider } from '../../RouterProvider/RouterProvider';
import { Card } from '../Card';

const CARD_TEST_ID = 'test-card';

// 1x1 transparent gif, so the image element lays out without a network request.
const TRANSPARENT_GIF = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

const readBorder = async (card: Locator) => ({
    boxShadow: await card.evaluate((element: Element) => getComputedStyle(element, '::after').boxShadow),
    expectedColor: await resolveToken(card, '--color-line-strong'),
});

test('should render the border on the selected state', async ({ mount }) => {
    const wrapper = await mount(
        <RouterProvider navigate={() => {}} useHref={(path) => path}>
            <Card.Root data-test-id={CARD_TEST_ID} href="/page" onSelect={() => {}} selected aria-label="Card">
                <Card.Title>Card title</Card.Title>
            </Card.Root>
        </RouterProvider>,
    );
    const card = wrapper.getByTestId(CARD_TEST_ID);
    await expect(card).toHaveAttribute('data-selected', 'true');

    const { boxShadow, expectedColor } = await readBorder(card);

    const borderWidth = await resolveToken(card, '--border-width-large', 'width');
    expect(boxShadow).toBe(`${expectedColor} 0px 0px 0px ${borderWidth} inset`);
});

test('should keep the border on the selected state while hovered', async ({ mount }) => {
    const wrapper = await mount(
        <RouterProvider navigate={() => {}} useHref={(path) => path}>
            <Card.Root data-test-id={CARD_TEST_ID} href="/page" onSelect={() => {}} selected aria-label="Card">
                <Card.Title>Card title</Card.Title>
            </Card.Root>
        </RouterProvider>,
    );
    const card = wrapper.getByTestId(CARD_TEST_ID);
    await card.hover();

    const { boxShadow, expectedColor } = await readBorder(card);

    expect(boxShadow).not.toBe('none');
    expect(boxShadow).toContain(expectedColor);
});

test('should not render the card border when not selected', async ({ mount }) => {
    const wrapper = await mount(
        <RouterProvider navigate={() => {}} useHref={(path) => path}>
            <Card.Root data-test-id={CARD_TEST_ID} href="/page" onSelect={() => {}} selected={false} aria-label="Card">
                <Card.Title>Card title</Card.Title>
            </Card.Root>
        </RouterProvider>,
    );
    const card = wrapper.getByTestId(CARD_TEST_ID);
    await expect(card).toHaveAttribute('data-selected', 'false');

    const { boxShadow } = await readBorder(card);

    expect(boxShadow).toBe('none');
});

const readCheckboxGeometry = (checkbox: Locator) =>
    checkbox.evaluate((element: Element) => {
        const box = element.getBoundingClientRect();
        const icon = element.querySelector('svg')?.getBoundingClientRect();
        const style = getComputedStyle(element);
        return {
            box: { x: box.x, y: box.y, width: box.width, height: box.height },
            icon: icon ? { x: icon.x, y: icon.y } : null,
            borderWidths: [
                style.borderTopWidth,
                style.borderRightWidth,
                style.borderBottomWidth,
                style.borderLeftWidth,
            ],
        };
    });

const selectableCard = (selected: boolean) => (
    <RouterProvider navigate={() => {}} useHref={(path) => path}>
        <Card.Root data-test-id={CARD_TEST_ID} href="/page" onSelect={() => {}} selected={selected} aria-label="Card">
            <Card.Banner>
                <Card.BannerImage src={TRANSPARENT_GIF} />
            </Card.Banner>
            <Card.Title>Card title</Card.Title>
        </Card.Root>
    </RouterProvider>
);

test('should keep the checkbox and its check mark in place when the card gets selected', async ({ mount, page }) => {
    const component = await mount(selectableCard(false));
    const card = page.getByTestId(CARD_TEST_ID);
    const checkbox = card.getByRole('button', { name: 'Select' });
    const expectedBorderWidth = await resolveToken(card, '--border-width-default', 'width');
    await card.hover();

    const unselected = await readCheckboxGeometry(checkbox);

    await component.update(selectableCard(true));
    await expect(card).toHaveAttribute('data-selected', 'true');
    const selected = await readCheckboxGeometry(card.getByRole('button', { name: 'Deselect' }));

    expect(unselected.borderWidths).toEqual(Array.from({ length: 4 }, () => expectedBorderWidth));
    expect(selected).toEqual(unselected);
});

test('should colour the selected checkbox border like its fill', async ({ mount, page }) => {
    await mount(selectableCard(true));
    const checkbox = page.getByTestId(CARD_TEST_ID).getByRole('button', { name: 'Deselect' });
    const expectedColor = await resolveToken(checkbox, '--color-primary-default');

    await expect(checkbox).toHaveCSS('background-color', expectedColor);
    await expect(checkbox).toHaveCSS('border-top-color', expectedColor);
});

test('should pad a small padded banner image by 16px', async ({ mount }) => {
    const wrapper = await mount(
        <Card.Root data-test-id={CARD_TEST_ID}>
            <Card.Banner>
                <Card.BannerImage
                    data-test-id="banner-image"
                    src={TRANSPARENT_GIF}
                    alt=""
                    fit="contain"
                    padding="small"
                />
            </Card.Banner>
        </Card.Root>,
    );
    const image = wrapper.getByTestId('banner-image');

    const expectedPadding = await resolveToken(image, '--spacing-medium', 'width');
    expect(expectedPadding).toBe('16px');
    expect(await image.evaluate((element) => getComputedStyle(element).paddingTop)).toBe(expectedPadding);
});

test('should apply inner padding to a padded banner image', async ({ mount }) => {
    const wrapper = await mount(
        <Card.Root data-test-id={CARD_TEST_ID}>
            <Card.Banner>
                <Card.BannerImage
                    data-test-id="banner-image"
                    src={TRANSPARENT_GIF}
                    alt=""
                    fit="contain"
                    padding="medium"
                />
            </Card.Banner>
        </Card.Root>,
    );
    const image = wrapper.getByTestId('banner-image');

    // `medium` maps to --spacing-large (24px) by value, not the same-named token.
    const expectedPadding = await resolveToken(image, '--spacing-large', 'width');
    expect(await image.evaluate((element) => getComputedStyle(element).paddingTop)).toBe(expectedPadding);
    expect(await image.evaluate((element) => getComputedStyle(element).objectFit)).toBe('contain');
});

test('should color the whole drop target card and show the banner icon in the primary color', async ({ mount }) => {
    const wrapper = await mount(
        <Card.Root data-test-id={CARD_TEST_ID} dropTarget>
            <Card.Banner data-test-id="banner">
                <Card.BannerIcon data-test-id="banner-icon">
                    <svg />
                </Card.BannerIcon>
            </Card.Banner>
        </Card.Root>,
    );
    const card = wrapper.getByTestId(CARD_TEST_ID);
    const banner = wrapper.getByTestId('banner');
    const icon = wrapper.getByTestId('banner-icon');

    const expectedBackground = await resolveToken(card, '--color-container-secondary-default');
    const expectedIconColor = await resolveToken(icon, '--color-primary-default');

    expect(await card.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe(expectedBackground);
    expect(await banner.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
    expect(await icon.evaluate((element) => getComputedStyle(element).color)).toBe(expectedIconColor);
});

test('should keep the drop target color on a hovered, selected card', async ({ mount }) => {
    const wrapper = await mount(
        <RouterProvider navigate={() => {}} useHref={(path) => path}>
            <Card.Root
                data-test-id={CARD_TEST_ID}
                href="/page"
                aria-label="Card"
                selected
                onSelect={() => {}}
                dropTarget
            >
                <Card.Banner>
                    <Card.BannerIcon>
                        <svg />
                    </Card.BannerIcon>
                </Card.Banner>
            </Card.Root>
        </RouterProvider>,
    );
    const card = wrapper.getByTestId(CARD_TEST_ID);
    const expectedBackground = await resolveToken(card, '--color-container-secondary-default');

    await card.hover();

    await expect(card).toHaveCSS('background-color', expectedBackground);
    expect(await card.evaluate((element) => getComputedStyle(element, '::before').display)).toBe('none');
});

test('should keep the banner background dim on hover', async ({ mount }) => {
    const wrapper = await mount(
        <RouterProvider navigate={() => {}} useHref={(path) => path}>
            <Card.Root data-test-id={CARD_TEST_ID} href="/page" aria-label="Card">
                <Card.Banner data-test-id="banner">
                    <Card.BannerIcon>
                        <svg />
                    </Card.BannerIcon>
                </Card.Banner>
            </Card.Root>
        </RouterProvider>,
    );
    const banner = wrapper.getByTestId('banner');
    const expectedDim = await resolveToken(banner, '--color-surface-dim');

    await wrapper.getByTestId(CARD_TEST_ID).hover();

    // The banner sits inside the card padding, so it must stay distinct from the hover tint.
    await expect(banner).toHaveCSS('background-color', expectedDim);
});

const readHoverLayer = (card: Locator) =>
    card.evaluate((element) => {
        const layer = getComputedStyle(element, '::before');
        return { opacity: layer.opacity, backgroundColor: layer.backgroundColor };
    });

const readHoverOpacity = (card: Locator) => card.evaluate((element) => getComputedStyle(element, '::before').opacity);

test('should not transition the root background color', async ({ mount }) => {
    const wrapper = await mount(
        <RouterProvider navigate={() => {}} useHref={(path) => path}>
            <Card.Root data-test-id={CARD_TEST_ID} href="/page" aria-label="Card">
                <Card.Title>Card title</Card.Title>
            </Card.Root>
        </RouterProvider>,
    );

    // Chrome runs background-color transitions on the compositor and can paint the
    // start color for one frame when it hands back to the main thread, which reads
    // as a flicker on hover. The hover tint fades via the ::before layer's opacity.
    const transitionDuration = await wrapper
        .getByTestId(CARD_TEST_ID)
        .evaluate((element) => getComputedStyle(element).transitionDuration);
    expect(transitionDuration).toBe('0s');
});

test('should fade the hover tint in on hover and out on leave', async ({ mount, page }) => {
    const wrapper = await mount(
        <RouterProvider navigate={() => {}} useHref={(path) => path}>
            <Card.Root data-test-id={CARD_TEST_ID} href="/page" aria-label="Card">
                <Card.Banner>
                    <Card.BannerImage src={TRANSPARENT_GIF} />
                </Card.Banner>
                <Card.Title>Card title</Card.Title>
            </Card.Root>
        </RouterProvider>,
    );
    const card = wrapper.getByTestId(CARD_TEST_ID);
    const expectedHover = await resolveToken(card, '--color-surface-hover');
    expect(await readHoverOpacity(card)).toBe('0');

    await card.hover();
    await expect.poll(() => readHoverLayer(card)).toEqual({ opacity: '1', backgroundColor: expectedHover });
    expect(await card.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe(
        await resolveToken(card, '--color-surface-default'),
    );

    await page.mouse.move(0, 0);
    await expect.poll(() => readHoverOpacity(card)).toBe('0');
});

test('should show the pressed tint while the card is pressed', async ({ mount, page }) => {
    const wrapper = await mount(
        <RouterProvider navigate={() => {}} useHref={(path) => path}>
            <Card.Root data-test-id={CARD_TEST_ID} href="/page" aria-label="Card">
                <Card.Title>Card title</Card.Title>
            </Card.Root>
        </RouterProvider>,
    );
    const card = wrapper.getByTestId(CARD_TEST_ID);
    const expectedActive = await resolveToken(card, '--color-surface-active');

    await card.hover();
    await page.mouse.down();

    await expect.poll(() => readHoverLayer(card)).toEqual({ opacity: '1', backgroundColor: expectedActive });
    await page.mouse.up();
});

test('should not show the hover tint on a non-interactive card', async ({ mount }) => {
    const wrapper = await mount(
        <Card.Root data-test-id={CARD_TEST_ID}>
            <Card.Title>Card title</Card.Title>
        </Card.Root>,
    );
    const card = wrapper.getByTestId(CARD_TEST_ID);

    await card.hover();

    expect(await readHoverOpacity(card)).toBe('0');
});

const selectableCardWithoutLink = (selected: boolean) => (
    <Card.Root data-test-id={CARD_TEST_ID} onSelect={() => {}} selected={selected}>
        <Card.Banner>
            <Card.BannerImage src={TRANSPARENT_GIF} />
        </Card.Banner>
        <Card.Title>Card title</Card.Title>
    </Card.Root>
);

test('should reveal the checkbox on hover on a card that is selectable without a link', async ({ mount, page }) => {
    await mount(selectableCardWithoutLink(false));
    const card = page.getByTestId(CARD_TEST_ID);
    const checkbox = card.getByRole('button', { name: 'Select' });
    await expect(checkbox).toHaveCSS('opacity', '0');

    await card.hover();

    await expect(checkbox).toHaveCSS('opacity', '1');
});

test.describe('on a device without hover', () => {
    test.use({ hasTouch: true });

    test('should show the checkbox at rest on a card that is selectable without a link', async ({
        mount,
        page,
        browserName,
    }) => {
        test.skip(browserName !== 'chromium', 'The device without hover is only emulated in Chromium');
        await mount(selectableCardWithoutLink(false));

        await expect(page.getByTestId(CARD_TEST_ID).getByRole('button', { name: 'Select' })).toHaveCSS('opacity', '1');
    });

    test('should keep the checkbox hidden at rest on a card with a link', async ({ mount, page, browserName }) => {
        test.skip(browserName !== 'chromium', 'The device without hover is only emulated in Chromium');
        await mount(
            <RouterProvider navigate={() => {}} useHref={(path) => path}>
                <Card.Root data-test-id={CARD_TEST_ID} href="/page" onSelect={() => {}}>
                    <Card.Title>Card title</Card.Title>
                </Card.Root>
            </RouterProvider>,
        );
        expect(await page.evaluate(() => matchMedia('(hover: none)').matches)).toBe(true);

        await expect(page.getByTestId(CARD_TEST_ID).getByRole('button', { name: 'Select' })).toHaveCSS('opacity', '0');
    });
});

test('should show no hover tint and no pointer cursor on an unselected card that is selectable without a link', async ({
    mount,
    page,
}) => {
    await mount(selectableCardWithoutLink(false));
    const card = page.getByTestId(CARD_TEST_ID);
    await expect(card.getByRole('button', { name: 'Select' })).toBeAttached();

    await card.hover();

    expect(await readHoverOpacity(card)).toBe('0');
    await expect(card).toHaveCSS('cursor', 'auto');
});

test('should fill and outline a selected card that has no link', async ({ mount, page }) => {
    await mount(selectableCardWithoutLink(true));
    const card = page.getByTestId(CARD_TEST_ID);

    await expect(card).toHaveCSS('background-color', await resolveToken(card, '--color-surface-active'));
    const { boxShadow, expectedColor } = await readBorder(card);
    expect(boxShadow).toContain(expectedColor);
});

test('should fill a selected card that has no surface and no banner', async ({ mount, page }) => {
    await mount(
        <Card.Root data-test-id={CARD_TEST_ID} onSelect={() => {}} selected>
            <Card.Title>Card title</Card.Title>
        </Card.Root>,
    );
    const card = page.getByTestId(CARD_TEST_ID);

    await expect(card).toHaveCSS('background-color', await resolveToken(card, '--color-surface-active'));
});

test('should show the hover tint and the pointer cursor on a card with a button surface', async ({ mount, page }) => {
    await mount(
        <Card.Root data-test-id={CARD_TEST_ID} onClick={() => {}}>
            <Card.Banner>
                <Card.BannerImage src={TRANSPARENT_GIF} />
            </Card.Banner>
            <Card.Title>Card title</Card.Title>
        </Card.Root>,
    );
    const card = page.getByTestId(CARD_TEST_ID);

    await card.hover();

    await expect.poll(() => readHoverOpacity(card)).toBe('1');
    await expect(card).toHaveCSS('cursor', 'pointer');
});

test('should render lang on the card root', async ({ mount }) => {
    const wrapper = await mount(
        <Card.Root data-test-id={CARD_TEST_ID} lang="fr-CH">
            <Card.Title>Card title</Card.Title>
        </Card.Root>,
    );
    await expect(wrapper.getByTestId(CARD_TEST_ID)).toHaveAttribute('lang', 'fr-CH');
});

const LONG_DESCRIPTION = Array.from({ length: 12 }, () => 'Central home for all campaign creative.').join(' ');

const readOpacity = (locator: Locator) => locator.evaluate((element) => getComputedStyle(element).opacity);

test('should fade the banner description in on hover and out on leave', async ({ mount, page }) => {
    const wrapper = await mount(
        <RouterProvider navigate={() => {}} useHref={(path) => path}>
            <div style={{ width: 280 }}>
                <Card.Root data-test-id={CARD_TEST_ID} href="/page" aria-label="Card">
                    <Card.Banner>
                        <Card.BannerDescription data-test-id="banner-description">Description</Card.BannerDescription>
                    </Card.Banner>
                    <Card.Title>Card title</Card.Title>
                </Card.Root>
            </div>
        </RouterProvider>,
    );
    const description = wrapper.getByTestId('banner-description');
    expect(await readOpacity(description)).toBe('0');

    await wrapper.getByTestId(CARD_TEST_ID).hover();
    await expect.poll(() => readOpacity(description)).toBe('1');

    await page.mouse.move(0, 0);
    await expect.poll(() => readOpacity(description)).toBe('0');
});

test('should transition the banner description with a 100ms ease-out', async ({ mount }) => {
    const wrapper = await mount(
        <Card.Root>
            <Card.Banner>
                <Card.BannerDescription data-test-id="banner-description">Description</Card.BannerDescription>
            </Card.Banner>
        </Card.Root>,
    );
    const transition = await wrapper.getByTestId('banner-description').evaluate((element) => {
        const style = getComputedStyle(element);
        return {
            property: style.transitionProperty,
            duration: style.transitionDuration,
            timing: style.transitionTimingFunction,
        };
    });
    expect(transition).toEqual({ property: 'opacity', duration: '0.1s', timing: 'ease-out' });
});

test('should reveal the banner description while the card has keyboard focus', async ({ mount, page }) => {
    const wrapper = await mount(
        <Card.Root>
            <Card.Banner>
                <Card.BannerDescription data-test-id="banner-description">Description</Card.BannerDescription>
            </Card.Banner>
            <Card.Action>
                <Card.ActionButton aria-label="Settings">
                    <svg />
                </Card.ActionButton>
            </Card.Action>
        </Card.Root>,
    );
    const description = wrapper.getByTestId('banner-description');
    expect(await readOpacity(description)).toBe('0');

    await page.keyboard.press('Tab');
    await expect(wrapper.getByRole('button', { name: 'Settings' })).toBeFocused();
    await expect.poll(() => readOpacity(description)).toBe('1');
});

test('should clamp a long banner description to the lines that fit the banner', async ({ mount }) => {
    const wrapper = await mount(
        <div style={{ width: 280 }}>
            <Card.Root>
                <Card.Banner data-test-id="banner">
                    <Card.BannerDescription data-test-id="banner-description">
                        {LONG_DESCRIPTION}
                    </Card.BannerDescription>
                </Card.Banner>
            </Card.Root>
        </div>,
    );
    const banner = wrapper.getByTestId('banner');
    const text = wrapper.getByTestId('banner-description').locator('p');

    await expect
        .poll(() => text.evaluate((element) => element.style.getPropertyValue('--card-banner-description-lines')))
        .not.toBe('');

    const { lines, lineHeight } = await text.evaluate((element) => ({
        lines: Number(element.style.getPropertyValue('--card-banner-description-lines')),
        lineHeight: Number.parseFloat(getComputedStyle(element).lineHeight),
    }));
    const bannerBox = await banner.boundingBox();
    const textBox = await text.boundingBox();
    expect(bannerBox).not.toBeNull();
    expect(textBox).not.toBeNull();
    expect(lines).toBeGreaterThanOrEqual(1);
    expect(textBox!.height).toBeLessThanOrEqual(lines * lineHeight + 1);
    expect(textBox!.y).toBeGreaterThanOrEqual(bannerBox!.y);
    expect(textBox!.y + textBox!.height).toBeLessThanOrEqual(bannerBox!.y + bannerBox!.height);
});

test('should center the banner description in the banner when the card is not selectable', async ({ mount }) => {
    const wrapper = await mount(
        <div style={{ width: 280 }}>
            <Card.Root>
                <Card.Banner data-test-id="banner">
                    <Card.BannerDescription data-test-id="banner-description">Description</Card.BannerDescription>
                </Card.Banner>
            </Card.Root>
        </div>,
    );
    const bannerBox = await wrapper.getByTestId('banner').boundingBox();
    const textBox = await wrapper.getByTestId('banner-description').locator('p').boundingBox();
    expect(bannerBox).not.toBeNull();
    expect(textBox).not.toBeNull();

    const bannerCenter = bannerBox!.y + bannerBox!.height / 2;
    const textCenter = textBox!.y + textBox!.height / 2;
    expect(Math.abs(textCenter - bannerCenter)).toBeLessThanOrEqual(1);
});

test('should start the banner description below the checkbox when the card is selectable', async ({ mount }) => {
    const wrapper = await mount(
        <RouterProvider navigate={() => {}} useHref={(path) => path}>
            <div style={{ width: 280 }}>
                <Card.Root href="/page" onSelect={() => {}} selected={false} aria-label="Card">
                    <Card.Banner data-test-id="banner">
                        <Card.BannerDescription data-test-id="banner-description">Description</Card.BannerDescription>
                    </Card.Banner>
                </Card.Root>
            </div>
        </RouterProvider>,
    );
    const checkboxBox = await wrapper.getByRole('button', { name: 'Select' }).boundingBox();
    const bannerBox = await wrapper.getByTestId('banner').boundingBox();
    const textBox = await wrapper.getByTestId('banner-description').locator('p').boundingBox();
    expect(checkboxBox).not.toBeNull();
    expect(bannerBox).not.toBeNull();
    expect(textBox).not.toBeNull();

    const spacingXSmall = Number.parseFloat(await resolveToken(wrapper, '--spacing-x-small', 'width'));
    const descriptionBox = await wrapper.getByTestId('banner-description').boundingBox();
    expect(descriptionBox).not.toBeNull();
    const areaTop = checkboxBox!.y + checkboxBox!.height + spacingXSmall;
    expect(descriptionBox!.y).toBeCloseTo(areaTop);
    expect(areaTop - bannerBox!.y).toBe(36);

    const areaBottom = bannerBox!.y + bannerBox!.height - spacingXSmall;
    const textCenter = textBox!.y + textBox!.height / 2;
    expect(textBox!.y).toBeGreaterThanOrEqual(areaTop);
    expect(Math.abs(textCenter - (areaTop + areaBottom) / 2)).toBeLessThanOrEqual(1);
});

test('should start the banner description after the checkbox in a small banner', async ({ mount }) => {
    const wrapper = await mount(
        <RouterProvider navigate={() => {}} useHref={(path) => path}>
            <div style={{ width: 280 }}>
                <Card.Root href="/page" onSelect={() => {}} selected={false} aria-label="Card">
                    <Card.Banner data-test-id="banner" size="small">
                        <Card.BannerDescription data-test-id="banner-description">Description</Card.BannerDescription>
                    </Card.Banner>
                </Card.Root>
            </div>
        </RouterProvider>,
    );
    const spacingXSmall = Number.parseFloat(await resolveToken(wrapper, '--spacing-x-small', 'width'));
    const checkboxBox = await boxOf(wrapper.getByRole('button', { name: 'Select' }));
    const bannerBox = await boxOf(wrapper.getByTestId('banner'));
    const descriptionBox = await boxOf(wrapper.getByTestId('banner-description'));

    expect(descriptionBox.x).toBeCloseTo(checkboxBox.x + checkboxBox.width + spacingXSmall);
    expect(descriptionBox.y - bannerBox.y).toBeCloseTo(spacingXSmall);
});

test('should cover the whole banner with the description background', async ({ mount }) => {
    const wrapper = await mount(
        <RouterProvider navigate={() => {}} useHref={(path) => path}>
            <Card.Root href="/page" onSelect={() => {}} selected={false} aria-label="Card">
                <Card.Banner data-test-id="banner">
                    <Card.BannerDescription data-test-id="banner-description">Description</Card.BannerDescription>
                </Card.Banner>
            </Card.Root>
        </RouterProvider>,
    );
    const banner = await boxOf(wrapper.getByTestId('banner'));
    const background = await wrapper.getByTestId('banner-description').evaluate((element) => {
        const style = getComputedStyle(element, '::before');
        const layer = element.parentElement?.parentElement?.getBoundingClientRect();
        return { position: style.position, inset: style.inset, layer };
    });

    expect(background.position).toBe('absolute');
    expect(background.inset).toBe('0px');
    expect(background.layer?.width).toBeCloseTo(banner.width);
    expect(background.layer?.height).toBeCloseTo(banner.height);
});

test('should render the checkbox inside the banner when the card has one', async ({ mount, page }) => {
    await mount(designCard(false));
    const card = page.getByTestId(CARD_TEST_ID);

    await expect(card.getByRole('button', { name: 'Select' })).toHaveCount(1);
    await expect(card.getByTestId('fondue-card-banner').getByRole('button', { name: 'Select' })).toHaveCount(1);
});

test('should paint the banner description on the dim surface without a border', async ({ mount }) => {
    const wrapper = await mount(
        <RouterProvider navigate={() => {}} useHref={(path) => path}>
            <Card.Root href="/page" aria-label="Card">
                <Card.Banner>
                    <Card.BannerDescription data-test-id="banner-description">Description</Card.BannerDescription>
                </Card.Banner>
            </Card.Root>
        </RouterProvider>,
    );
    const description = wrapper.getByTestId('banner-description');
    const expectedDim = await resolveToken(description, '--color-surface-dim');
    const background = await description.evaluate((element) => getComputedStyle(element, '::before').backgroundColor);

    expect(background).toBe(expectedDim);
    await expect(description).toHaveCSS('box-shadow', 'none');
});

const LONG_TITLE = 'A very long asset title that needs every pixel of the card footer to show';

const actionsCard = (actionsVisibility: 'always' | 'hover', selected = false) => (
    <RouterProvider navigate={() => {}} useHref={(path) => path}>
        <div style={{ width: 280 }}>
            <Card.Root
                data-test-id={CARD_TEST_ID}
                href="/page"
                onSelect={() => {}}
                selected={selected}
                aria-label="Card"
                actionsVisibility={actionsVisibility}
            >
                <Card.Title>{LONG_TITLE}</Card.Title>
                <Card.Action>
                    <Card.ActionButton aria-label="Settings">
                        <svg width="16" height="16" />
                    </Card.ActionButton>
                </Card.Action>
                <Card.Action>
                    <Dropdown.Root>
                        <Dropdown.Trigger>
                            <Card.ActionButton aria-label="More actions">
                                <svg width="16" height="16" />
                            </Card.ActionButton>
                        </Dropdown.Trigger>
                        <Dropdown.Content>
                            <Dropdown.Item onSelect={() => {}}>Edit</Dropdown.Item>
                        </Dropdown.Content>
                    </Dropdown.Root>
                </Card.Action>
            </Card.Root>
        </div>
    </RouterProvider>
);

const ACTIONS_TEST_ID = 'fondue-card-actions';

const readWidths = (card: Locator) =>
    card.evaluate((element) => {
        const actions = element.querySelector('[data-test-id="fondue-card-actions"]') as HTMLElement;
        const title = element.querySelector('[data-test-id="fondue-card-title"]') as HTMLElement;
        return { actions: actions.getBoundingClientRect().width, title: title.getBoundingClientRect().width };
    });

test('should show the actions without hover by default', async ({ mount, page }) => {
    await mount(actionsCard('always'));
    const actions = page.getByTestId(ACTIONS_TEST_ID);

    await expect(actions).toHaveCSS('opacity', '1');
    await expect(actions).not.toHaveCSS('width', '0px');
});

test('should hide hover-only actions without taking space and give the title the width', async ({ mount, page }) => {
    const component = await mount(actionsCard('always'));
    const card = page.getByTestId(CARD_TEST_ID);
    const actions = page.getByTestId(ACTIONS_TEST_ID);
    const always = await readWidths(card);
    const gap = Number.parseFloat(await resolveToken(card, '--spacing-small', 'width'));

    await component.update(actionsCard('hover'));

    await expect(actions).toHaveCSS('width', '0px');
    await expect(actions).toHaveCSS('opacity', '0');
    const hidden = await readWidths(card);
    expect(hidden.title).toBe(always.title + always.actions + gap);
});

test('should keep hover-only actions hidden on a selected card', async ({ mount, page }) => {
    await mount(actionsCard('hover', true));
    const actions = page.getByTestId(ACTIONS_TEST_ID);
    await expect(page.getByTestId(CARD_TEST_ID)).toHaveAttribute('data-selected', 'true');

    await expect(actions).toHaveCSS('width', '0px');
    await expect(actions).toHaveCSS('opacity', '0');
});

test('should reveal hover-only actions on hover and hide them on leave', async ({ mount, page }) => {
    await mount(actionsCard('hover', true));
    const actions = page.getByTestId(ACTIONS_TEST_ID);

    await page.getByTestId(CARD_TEST_ID).hover();
    await expect(actions).toHaveCSS('opacity', '1');
    await expect(actions).not.toHaveCSS('width', '0px');

    await page.mouse.move(0, 0);
    await expect(actions).toHaveCSS('width', '0px');
    await expect(actions).toHaveCSS('opacity', '0');
});

test('should reveal hover-only actions when they get keyboard focus', async ({ mount, page }) => {
    await mount(
        <Card.Root data-test-id={CARD_TEST_ID} actionsVisibility="hover">
            <Card.Title>{LONG_TITLE}</Card.Title>
            <Card.Action>
                <Card.ActionButton aria-label="Settings">
                    <svg width="16" height="16" />
                </Card.ActionButton>
            </Card.Action>
        </Card.Root>,
    );
    const actions = page.getByTestId(ACTIONS_TEST_ID);
    await expect(actions).toHaveCSS('width', '0px');

    await page.keyboard.press('Tab');

    await expect(actions.getByRole('button', { name: 'Settings' })).toBeFocused();
    await expect(actions).toHaveCSS('opacity', '1');
    await expect(actions).not.toHaveCSS('width', '0px');
});

test('should keep hover-only actions visible while their menu is open', async ({ mount, page }) => {
    await mount(actionsCard('hover'));
    const actions = page.getByTestId(ACTIONS_TEST_ID);

    await page.getByTestId(CARD_TEST_ID).hover();
    await actions.getByRole('button', { name: 'More actions' }).click();
    await expect(page.getByRole('menu')).toBeVisible();
    await page.mouse.move(0, 0);

    await expect(actions).toHaveCSS('opacity', '1');
    await expect(actions).not.toHaveCSS('width', '0px');
});

const designCard = (selected: boolean) => (
    <RouterProvider navigate={() => {}} useHref={(path) => path}>
        <div style={{ width: 320 }}>
            <Card.Root
                data-test-id={CARD_TEST_ID}
                href="/page"
                onSelect={() => {}}
                selected={selected}
                aria-label="Card"
            >
                <Card.Banner>
                    <Card.BannerImage src={TRANSPARENT_GIF} />
                </Card.Banner>
                <Card.Badges>
                    <span data-test-id="badge">New</span>
                </Card.Badges>
                <Card.ThumbnailIcon>
                    <svg />
                </Card.ThumbnailIcon>
                <Card.Title>Card title</Card.Title>
                <Card.Description>Secondary text</Card.Description>
                <Card.Action>
                    <Card.ActionButton aria-label="Settings">
                        <svg width="16" height="16" />
                    </Card.ActionButton>
                </Card.Action>
            </Card.Root>
        </div>
    </RouterProvider>
);

const boxOf = async (locator: Locator) => {
    const box = await locator.boundingBox();
    expect(box).not.toBeNull();
    return box!;
};

test('should inset the banner and the label row by the card padding', async ({ mount, page }) => {
    await mount(designCard(false));
    const card = page.getByTestId(CARD_TEST_ID);
    const padding = Number.parseFloat(await resolveToken(card, '--spacing-x-small', 'width'));

    const cardBox = await boxOf(card);
    const bannerBox = await boxOf(card.getByTestId('fondue-card-banner'));
    const thumbnailBox = await boxOf(card.getByTestId('fondue-card-thumbnail-icon'));
    const actionsBox = await boxOf(card.getByTestId('fondue-card-actions'));

    expect(bannerBox.x - cardBox.x).toBeCloseTo(padding);
    expect(bannerBox.y - cardBox.y).toBeCloseTo(padding);
    expect(thumbnailBox.x).toBeCloseTo(bannerBox.x);
    expect(thumbnailBox.y - (bannerBox.y + bannerBox.height)).toBeCloseTo(padding);
    expect(actionsBox.x + actionsBox.width).toBeCloseTo(bannerBox.x + bannerBox.width);
    expect(cardBox.y + cardBox.height - (thumbnailBox.y + thumbnailBox.height)).toBeCloseTo(padding);
});

test('should render a 16:9 banner with rounded corners inside a rounded card', async ({ mount, page }) => {
    await mount(designCard(false));
    const card = page.getByTestId(CARD_TEST_ID);
    const banner = card.getByTestId('fondue-card-banner');

    const bannerBox = await boxOf(banner);
    expect(bannerBox.width / bannerBox.height).toBeCloseTo(16 / 9, 1);
    await expect(card).toHaveCSS(
        'border-top-left-radius',
        await resolveToken(card, '--border-radius-x-large', 'width'),
    );
    await expect(banner).toHaveCSS(
        'border-top-left-radius',
        await resolveToken(card, '--border-radius-large', 'width'),
    );
});

test('should draw a subtle 1px line around the banner', async ({ mount, page }) => {
    await mount(designCard(false));
    const card = page.getByTestId(CARD_TEST_ID);
    const banner = card.getByTestId('fondue-card-banner');

    const boxShadow = await banner.evaluate((element: Element) => getComputedStyle(element, '::after').boxShadow);
    const expectedColor = await resolveToken(card, '--color-line-subtle');
    const borderWidth = await resolveToken(card, '--border-width-default', 'width');

    expect(boxShadow).toBe(`${expectedColor} 0px 0px 0px ${borderWidth} inset`);
});

test('should keep the banner corners rounded on hover and when selected', async ({ mount, page }) => {
    const component = await mount(designCard(false));
    const card = page.getByTestId(CARD_TEST_ID);
    const banner = card.getByTestId('fondue-card-banner');
    const rounded = await resolveToken(card, '--border-radius-large', 'width');

    await card.hover();
    await expect(banner).toHaveCSS('border-bottom-left-radius', rounded);

    await component.update(designCard(true));
    await expect(banner).toHaveCSS('border-bottom-left-radius', rounded);
});

test('should size the thumbnail to 36px with large rounded corners', async ({ mount, page }) => {
    await mount(designCard(false));
    const thumbnail = page.getByTestId('fondue-card-thumbnail-icon');

    await expect(thumbnail).toHaveCSS('width', '36px');
    await expect(thumbnail).toHaveCSS('height', '36px');
    await expect(thumbnail).toHaveCSS(
        'border-top-left-radius',
        await resolveToken(thumbnail, '--border-radius-large', 'width'),
    );
});

test('should set the title in the small strong text style', async ({ mount, page }) => {
    await mount(designCard(false));
    const title = page.getByTestId('fondue-card-title');

    await expect(title).toHaveCSS('font-size', await resolveToken(title, '--typography-font-size-small', 'width'));
    await expect(title).toHaveCSS('line-height', await resolveToken(title, '--typography-line-height-tight', 'width'));
});

test('should fill a selected card with the active surface', async ({ mount, page }) => {
    await mount(designCard(true));
    const card = page.getByTestId(CARD_TEST_ID);

    await expect(card).toHaveCSS('background-color', await resolveToken(card, '--color-surface-active'));
});

test('should place the checkbox inside the banner by the card padding', async ({ mount, page }) => {
    await mount(designCard(false));
    const card = page.getByTestId(CARD_TEST_ID);
    await card.hover();
    const padding = Number.parseFloat(await resolveToken(card, '--spacing-x-small', 'width'));

    const bannerBox = await boxOf(card.getByTestId('fondue-card-banner'));
    const checkboxBox = await boxOf(card.getByRole('button', { name: 'Select' }));

    expect(checkboxBox.x - bannerBox.x).toBeCloseTo(padding);
    expect(checkboxBox.y - bannerBox.y).toBeCloseTo(padding);
});

test('should place the banner badges by the small spacing from the banner corner', async ({ mount, page }) => {
    await mount(designCard(false));
    const card = page.getByTestId(CARD_TEST_ID);
    const spacing = Number.parseFloat(await resolveToken(card, '--spacing-small', 'width'));

    const bannerBox = await boxOf(card.getByTestId('fondue-card-banner'));
    const badgesBox = await boxOf(card.getByTestId('fondue-card-badges'));

    expect(badgesBox.y - bannerBox.y).toBeCloseTo(spacing);
    expect(bannerBox.x + bannerBox.width - (badgesBox.x + badgesBox.width)).toBeCloseTo(spacing);
});

const folderCard = (color?: string, dropTarget = false) => (
    <RouterProvider navigate={() => {}} useHref={(path) => path}>
        <div style={{ width: 320 }}>
            <Card.Root data-test-id={CARD_TEST_ID} href="/page" aria-label="Folder" dropTarget={dropTarget}>
                <Card.Banner>
                    <Card.BannerIcon data-test-id="banner-icon">
                        <IconFolderFilled color={color} />
                    </Card.BannerIcon>
                </Card.Banner>
                <Card.ThumbnailIcon data-test-id="thumbnail-icon">
                    <IconFolderFilled color={color} />
                </Card.ThumbnailIcon>
                <Card.Title>Folder</Card.Title>
            </Card.Root>
        </div>
    </RouterProvider>
);

test('should size the banner icon to 48px and the thumbnail icon to 20px', async ({ mount, page }) => {
    await mount(folderCard());

    const bannerIcon = page.getByTestId('banner-icon').locator('svg');
    const thumbnailIcon = page.getByTestId('thumbnail-icon').locator('svg');

    await expect(bannerIcon).toHaveCSS('width', '48px');
    await expect(bannerIcon).toHaveCSS('height', '48px');
    await expect(thumbnailIcon).toHaveCSS('width', '20px');
    await expect(thumbnailIcon).toHaveCSS('height', '20px');
});

const videoCard = () => (
    <RouterProvider navigate={() => {}} useHref={(path) => path}>
        <div style={{ width: 320 }}>
            <Card.Root data-test-id={CARD_TEST_ID} href="/page" aria-label="Card">
                <Card.Banner>
                    <Card.BannerImage
                        data-test-id="banner-image"
                        src={TRANSPARENT_GIF}
                        backgroundColor="rgb(29, 58, 95)"
                    />
                    <Card.BannerIcon data-test-id="overlay-icon" variant="overlay">
                        <svg />
                    </Card.BannerIcon>
                </Card.Banner>
                <Card.Title>Card title</Card.Title>
            </Card.Root>
        </div>
    </RouterProvider>
);

test('should paint the background color behind the banner image', async ({ mount, page }) => {
    await mount(videoCard());

    await expect(page.getByTestId('banner-image')).toHaveCSS('background-color', 'rgb(29, 58, 95)');
});

test('should center a white 48px overlay icon with a shadow over the banner image', async ({ mount, page }) => {
    await mount(videoCard());
    const card = page.getByTestId(CARD_TEST_ID);
    const banner = card.getByTestId('fondue-card-banner');
    const overlayIcon = page.getByTestId('overlay-icon');
    const svg = overlayIcon.locator('svg');

    const bannerBox = await boxOf(banner);
    const iconBox = await boxOf(svg);
    expect(iconBox.x + iconBox.width / 2).toBeCloseTo(bannerBox.x + bannerBox.width / 2, 0);
    expect(iconBox.y + iconBox.height / 2).toBeCloseTo(bannerBox.y + bannerBox.height / 2, 0);
    await expect(svg).toHaveCSS('width', '48px');
    await expect(overlayIcon).toHaveCSS('color', await resolveToken(card, '--color-neutral-00'));
    await expect(svg).toHaveCSS(
        'filter',
        `drop-shadow(${await resolveToken(card, '--color-shadow-default')} 0px 3px 10px)`,
    );
});

test('should keep the overlay icon white on hover', async ({ mount, page }) => {
    await mount(videoCard());
    const card = page.getByTestId(CARD_TEST_ID);
    await card.hover();

    await expect(page.getByTestId('overlay-icon')).toHaveCSS('color', await resolveToken(card, '--color-neutral-00'));
});

test('should keep the color passed to the icon on hover', async ({ mount, page }) => {
    await mount(folderCard('rgb(227, 167, 253)'));
    await page.getByTestId(CARD_TEST_ID).hover();

    await expect(page.getByTestId('banner-icon').locator('svg')).toHaveCSS('color', 'rgb(227, 167, 253)');
    await expect(page.getByTestId('thumbnail-icon').locator('svg')).toHaveCSS('color', 'rgb(227, 167, 253)');
});

test('should keep the default icon colors when the icon has no color', async ({ mount, page }) => {
    await mount(folderCard());
    const bannerIcon = page.getByTestId('banner-icon');
    const expected = await resolveToken(bannerIcon, '--color-low-contrast-default');

    await expect(bannerIcon.locator('svg')).toHaveCSS('color', expected);
    await expect(page.getByTestId('thumbnail-icon').locator('svg')).toHaveCSS('color', expected);
});

test('should keep the color passed to the icon on a drop target card', async ({ mount, page }) => {
    await mount(folderCard('rgb(227, 167, 253)', true));

    await expect(page.getByTestId('banner-icon').locator('svg')).toHaveCSS('color', 'rgb(227, 167, 253)');
});

test('should mirror the checkbox, badges and actions in a right-to-left layout', async ({ mount, page }) => {
    await mount(<div dir="rtl">{designCard(false)}</div>);
    const card = page.getByTestId(CARD_TEST_ID);
    await card.hover();
    const padding = Number.parseFloat(await resolveToken(card, '--spacing-x-small', 'width'));
    const badgeSpacing = Number.parseFloat(await resolveToken(card, '--spacing-small', 'width'));

    const bannerBox = await boxOf(card.getByTestId('fondue-card-banner'));
    const checkboxBox = await boxOf(card.getByRole('button', { name: 'Select' }));
    const badgesBox = await boxOf(card.getByTestId('fondue-card-badges'));
    const thumbnailBox = await boxOf(card.getByTestId('fondue-card-thumbnail-icon'));
    const actionsBox = await boxOf(card.getByTestId('fondue-card-actions'));

    expect(bannerBox.x + bannerBox.width - (checkboxBox.x + checkboxBox.width)).toBeCloseTo(padding);
    expect(badgesBox.x - bannerBox.x).toBeCloseTo(badgeSpacing);
    expect(thumbnailBox.x + thumbnailBox.width).toBeCloseTo(bannerBox.x + bannerBox.width);
    expect(actionsBox.x).toBeCloseTo(bannerBox.x);
});

test('should center the checkbox over the thumbnail on a card without a banner', async ({ mount, page }) => {
    await mount(
        <RouterProvider navigate={() => {}} useHref={(path) => path}>
            <div style={{ width: 320 }}>
                <Card.Root data-test-id={CARD_TEST_ID} href="/page" onSelect={() => {}} aria-label="Card">
                    <Card.ThumbnailIcon>
                        <svg />
                    </Card.ThumbnailIcon>
                    <Card.Title>Card title</Card.Title>
                </Card.Root>
            </div>
        </RouterProvider>,
    );
    const card = page.getByTestId(CARD_TEST_ID);
    await card.hover();

    const thumbnailBox = await boxOf(card.getByTestId('fondue-card-thumbnail-icon'));
    const checkboxBox = await boxOf(card.getByRole('button', { name: 'Select' }));

    expect(checkboxBox.x + checkboxBox.width / 2).toBeCloseTo(thumbnailBox.x + thumbnailBox.width / 2);
    expect(checkboxBox.y + checkboxBox.height / 2).toBeCloseTo(thumbnailBox.y + thumbnailBox.height / 2);
});

test('should not set a minimum width on the card', async ({ mount, page }) => {
    await mount(designCard(false));

    await expect(page.getByTestId(CARD_TEST_ID)).toHaveCSS('min-width', '0px');
});
