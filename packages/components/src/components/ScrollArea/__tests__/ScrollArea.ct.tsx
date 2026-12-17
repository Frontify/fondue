/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';

const SCROLLAREA_ROOT_TEST_ID = 'fondue-scroll-area';
const SCROLLAREA_VIEWPORT_TEST_ID = 'fondue-scroll-area-viewport';
const SCROLLAREA_CONTENT_TEST_ID = 'fondue-scroll-area-content';
const SCROLLAREA_SCROLLBAR_VERTICAL_TEST_ID = 'fondue-scroll-area-vertical-scrollbar';
const SCROLLAREA_SCROLLBAR_HORIZONTAL_TEST_ID = 'fondue-scroll-area-horizontal-scrollbar';

test('renders with default props', async ({ mount }) => {
    const wrapper = await mount('ScrollArea/DefaultProps');
    const component = wrapper.getByTestId(SCROLLAREA_ROOT_TEST_ID);

    await expect(component).toBeVisible();
    await expect(component).toHaveCSS('max-width', '100%');

    const viewport = component.getByTestId(SCROLLAREA_VIEWPORT_TEST_ID);

    await expect(viewport).toBeVisible();
    await expect(viewport).toHaveCSS('max-height', '100%');
});

test('renders with custom maxHeight and maxWidth', async ({ mount }) => {
    const wrapper = await mount('ScrollArea/CustomMaxHeightAndMaxWidth');
    const component = wrapper.getByTestId(SCROLLAREA_ROOT_TEST_ID);

    await expect(component).toBeVisible();
    await expect(component).toHaveCSS('max-width', '800px');

    const viewport = component.locator(`data-test-id=${SCROLLAREA_VIEWPORT_TEST_ID}`);

    await expect(viewport).toBeVisible();
    await expect(viewport).toHaveCSS('max-height', '500px');
});

test('renders scrollbars on hover', async ({ mount }) => {
    const wrapper = await mount('ScrollArea/ScrollbarsOnHover');
    const component = wrapper.getByTestId(SCROLLAREA_ROOT_TEST_ID);

    const verticalScrollbar = component.getByTestId(SCROLLAREA_SCROLLBAR_VERTICAL_TEST_ID);
    const horizontalScrollbar = component.getByTestId(SCROLLAREA_SCROLLBAR_HORIZONTAL_TEST_ID);

    await expect(verticalScrollbar).not.toBeVisible();
    await expect(horizontalScrollbar).not.toBeVisible();

    await component.hover();

    await expect(verticalScrollbar).toBeVisible();
    await expect(horizontalScrollbar).toBeVisible();
});

test('renders scrollbars always', async ({ mount }) => {
    const wrapper = await mount('ScrollArea/ScrollbarsAlways');
    const component = wrapper.getByTestId(SCROLLAREA_ROOT_TEST_ID);

    const verticalScrollbar = component.getByTestId(SCROLLAREA_SCROLLBAR_VERTICAL_TEST_ID);
    const horizontalScrollbar = component.getByTestId(SCROLLAREA_SCROLLBAR_HORIZONTAL_TEST_ID);

    await expect(verticalScrollbar).toBeVisible();
    await expect(horizontalScrollbar).toBeVisible();
});

test('renders scrollbars only when content overflows (and it does not)', async ({ mount }) => {
    const wrapper = await mount('ScrollArea/ScrollbarsOnlyWhenContentOverflows');
    const component = wrapper.getByTestId(SCROLLAREA_ROOT_TEST_ID);

    const verticalScrollbar = component.getByTestId(SCROLLAREA_SCROLLBAR_VERTICAL_TEST_ID);
    const horizontalScrollbar = component.getByTestId(SCROLLAREA_SCROLLBAR_HORIZONTAL_TEST_ID);

    await expect(verticalScrollbar).not.toBeVisible();
    await expect(horizontalScrollbar).not.toBeVisible();
});

test('renders scrollbars only when content overflows (and it does)', async ({ mount }) => {
    const wrapper = await mount('ScrollArea/ScrollbarsOnlyWhenContentOverflowsAnd');
    const component = wrapper.getByTestId(SCROLLAREA_ROOT_TEST_ID);

    const verticalScrollbar = component.getByTestId(SCROLLAREA_SCROLLBAR_VERTICAL_TEST_ID);
    const horizontalScrollbar = component.getByTestId(SCROLLAREA_SCROLLBAR_HORIZONTAL_TEST_ID);

    await expect(verticalScrollbar).toBeVisible();
    await expect(horizontalScrollbar).toBeVisible();
});

test('renders scrollbars only when scrolling', async ({ mount }) => {
    const wrapper = await mount('ScrollArea/ScrollbarsOnlyWhenScrolling');
    const component = wrapper.getByTestId(SCROLLAREA_ROOT_TEST_ID);

    const verticalScrollbar = component.getByTestId(SCROLLAREA_SCROLLBAR_VERTICAL_TEST_ID);
    const horizontalScrollbar = component.getByTestId(SCROLLAREA_SCROLLBAR_HORIZONTAL_TEST_ID);

    await expect(verticalScrollbar).not.toBeVisible();
    await expect(horizontalScrollbar).not.toBeVisible();

    await component.hover();
    await component.click();

    await component.press('ArrowDown');
    await expect(verticalScrollbar).toBeVisible();

    await component.press('ArrowRight');
    await expect(horizontalScrollbar).toBeVisible();
});

test('scrolls content vertically by dragging the scrollbar thumb', async ({ mount, page }) => {
    const wrapper = await mount('ScrollArea/ScrollsContentVerticallyByDraggingTheScrollbarThumb');
    const component = wrapper.getByTestId(SCROLLAREA_ROOT_TEST_ID);

    await component.hover();

    const verticalScrollbarThumb = component.getByTestId('fondue-scroll-area-vertical-scrollbar-thumb');

    await expect(verticalScrollbarThumb).toBeVisible();

    const firstParagraph = component.getByTestId('paragraph-0');
    const initialFirstParagraphBox = await firstParagraph.boundingBox();
    const thumbBox = await verticalScrollbarThumb.boundingBox();

    if (!thumbBox) {
        throw new Error("Couldn't get thumb bounding box");
    }

    const thumbXPos = thumbBox.x + thumbBox.width / 2;

    await page.mouse.move(thumbXPos, thumbBox.y + 100);
    await page.mouse.down();
    await page.mouse.move(thumbXPos, thumbBox.y + 100, { steps: 10 });
    await page.mouse.up();

    const newFirstParagraphBox = await firstParagraph.boundingBox();

    expect(newFirstParagraphBox?.y).toBeLessThan(initialFirstParagraphBox?.y ?? 0);
});

test('scrolls content horizontally by dragging the scrollbar thumb', async ({ mount, page }) => {
    const wrapper = await mount('ScrollArea/ScrollsContentHorizontallyByDraggingTheScrollbarThumb');
    const component = wrapper.getByTestId(SCROLLAREA_ROOT_TEST_ID);

    await component.hover();

    const horizontalScrollbarThumb = component.getByTestId('fondue-scroll-area-horizontal-scrollbar-thumb');

    await expect(horizontalScrollbarThumb).toBeVisible();

    const longText = component.getByTestId('long-text');
    const initialTextBox = await longText.boundingBox();
    const thumbBox = await horizontalScrollbarThumb.boundingBox();

    if (!thumbBox) {
        throw new Error("Couldn't get thumb bounding box");
    }

    const thumbYPos = thumbBox.y + thumbBox.height / 2;

    await page.mouse.move(thumbBox.x + 100, thumbYPos);
    await page.mouse.down();
    await page.mouse.move(thumbBox.x + 100, thumbYPos, { steps: 10 });
    await page.mouse.up();

    const newTextBox = await longText.boundingBox();
    expect(newTextBox?.x).toBeLessThan(initialTextBox?.x ?? 0);
});

test('renders corner when both scrollbars are visible', async ({ mount }) => {
    const wrapper = await mount('ScrollArea/ScrollbarsOnHover');
    const component = wrapper.getByTestId(SCROLLAREA_ROOT_TEST_ID);

    await component.hover();

    const corner = component.getByTestId('fondue-scroll-area-corner');

    await expect(corner).toBeVisible();
});
test('should render no padding', async ({ mount }) => {
    const wrapper = await mount('ScrollArea/NoPadding');
    const component = wrapper.getByTestId(SCROLLAREA_VIEWPORT_TEST_ID);

    await expect(component).toHaveCSS('padding', '0px');
});

test('should render tight padding', async ({ mount }) => {
    const wrapper = await mount('ScrollArea/TightPadding');
    const component = wrapper.getByTestId(SCROLLAREA_VIEWPORT_TEST_ID);

    await expect(component).toHaveCSS('padding', '8px');
});

test('should render compact padding', async ({ mount }) => {
    const wrapper = await mount('ScrollArea/CompactPadding');
    const component = wrapper.getByTestId(SCROLLAREA_VIEWPORT_TEST_ID);
    await expect(component).toHaveCSS('padding', '8px 16px');
});

test('should render comfortable padding', async ({ mount }) => {
    const wrapper = await mount('ScrollArea/ComfortablePadding');
    const component = wrapper.getByTestId(SCROLLAREA_VIEWPORT_TEST_ID);
    await expect(component).toHaveCSS('padding', '16px 24px');
});

test('should render spacious padding', async ({ mount }) => {
    const wrapper = await mount('ScrollArea/SpaciousPadding');
    const component = wrapper.getByTestId(SCROLLAREA_VIEWPORT_TEST_ID);
    await expect(component).toHaveCSS('padding', '24px 40px');
});

test('renders without gutter', async ({ mount }) => {
    const wrapper = await mount('ScrollArea/WithoutGutter');
    const component = wrapper.getByTestId(SCROLLAREA_ROOT_TEST_ID);

    await expect(component).toBeVisible();
    const componentElement = await component.boundingBox();
    const contentElement = await component.getByTestId(SCROLLAREA_CONTENT_TEST_ID).boundingBox();

    expect(componentElement?.width).toBe(contentElement?.width);
});

test('renders with gutter', async ({ mount }) => {
    const wrapper = await mount('ScrollArea/Gutter');
    const component = wrapper.getByTestId(SCROLLAREA_ROOT_TEST_ID);

    await expect(component).toBeVisible();
    const componentElement = await component.boundingBox();
    const contentElement = await component.getByTestId(SCROLLAREA_CONTENT_TEST_ID).boundingBox();

    expect(componentElement?.width).toBe((contentElement?.width ?? 0) + 10);
});

test('renders with gutter when type is always', async ({ mount }) => {
    const wrapper = await mount('ScrollArea/GutterWhenTypeIsAlways');
    const component = wrapper.getByTestId(SCROLLAREA_ROOT_TEST_ID);

    await expect(component).toBeVisible();
    const componentElement = await component.boundingBox();
    const contentElement = await component.getByTestId(SCROLLAREA_CONTENT_TEST_ID).boundingBox();

    expect(componentElement?.width).toBe((contentElement?.width ?? 0) + 10);
});

test('programmatically scrolls vertically using ref', async ({ mount }) => {
    const wrapper = await mount('ScrollArea/ProgrammaticallyScrollsVerticallyUsingRef');

    const viewport = wrapper.getByTestId(SCROLLAREA_VIEWPORT_TEST_ID);

    // Programmatically set scrollTop
    await viewport.evaluate((el) => {
        el.scrollTop = 200;
    });

    const scrollTop = await viewport.evaluate((el) => el.scrollTop);
    expect(scrollTop).toBe(200);
});

test('programmatically scrolls horizontally using ref', async ({ mount }) => {
    const wrapper = await mount('ScrollArea/ProgrammaticallyScrollsHorizontallyUsingRef');

    const viewport = wrapper.getByTestId(SCROLLAREA_VIEWPORT_TEST_ID);

    // Programmatically set scrollLeft
    await viewport.evaluate((el) => {
        el.scrollLeft = 150;
    });

    const scrollLeft = await viewport.evaluate((el) => el.scrollLeft);
    expect(scrollLeft).toBe(150);
});

test('reads scroll position and dimensions via viewport ref', async ({ mount }) => {
    const wrapper = await mount('ScrollArea/ReadsScrollPositionAndDimensionsViaViewportRef');

    const viewport = wrapper.getByTestId(SCROLLAREA_VIEWPORT_TEST_ID);

    // Set scroll position
    await viewport.evaluate((el) => {
        el.scrollTop = 100;
        el.scrollLeft = 50;
    });

    // Read all scroll properties
    const scrollInfo = await viewport.evaluate((el) => ({
        scrollTop: el.scrollTop,
        scrollLeft: el.scrollLeft,
        scrollHeight: el.scrollHeight,
        scrollWidth: el.scrollWidth,
    }));

    expect(scrollInfo.scrollTop).toBe(100);
    expect(scrollInfo.scrollLeft).toBe(50);
    expect(scrollInfo.scrollHeight).toBeGreaterThan(300);
    expect(scrollInfo.scrollWidth).toBeGreaterThan(300);
});
