/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';

import { ScrollArea } from '../ScrollArea';

const SCROLLAREA_ROOT_TEST_ID = 'fondue-scroll-area';
const SCROLLAREA_VIEWPORT_TEST_ID = 'fondue-scroll-area-viewport';
const SCROLLAREA_CONTENT_TEST_ID = 'fondue-scroll-area-content';
const SCROLLAREA_SCROLLBAR_VERTICAL_TEST_ID = 'fondue-scroll-area-vertical-scrollbar';
const SCROLLAREA_SCROLLBAR_HORIZONTAL_TEST_ID = 'fondue-scroll-area-horizontal-scrollbar';

// The top and bottom offsets of the fades, in pixels. A hidden fade sits 32px outside the viewport.
const readFadeOffsets = (element: HTMLElement) => {
    const { maskPosition, maskSize } = getComputedStyle(element);
    const readPixels = (value = '') => Math.abs(Number(/(-?[\d.]+)px\)?$/.exec(value.trim())?.[1] ?? 0));
    return { top: readPixels(maskPosition.split(',')[1]), bottom: readPixels(maskSize.split(',')[0]) };
};

const HIDDEN_FADE_OFFSETS = { top: 32, bottom: 32 };

const supportsScrollTimelines = () => CSS.supports('animation-timeline: scroll(self y)');

test('renders with default props', async ({ mount }) => {
    const wrapper = await mount(
        <ScrollArea data-test-id={SCROLLAREA_ROOT_TEST_ID}>
            <div style={{ height: '1000px', width: '1000px' }}>Scrollable content</div>
        </ScrollArea>,
    );
    const component = wrapper.getByTestId(SCROLLAREA_ROOT_TEST_ID);

    await expect(component).toBeVisible();
    await expect(component).toHaveCSS('max-width', '100%');

    const viewport = component.getByTestId(SCROLLAREA_VIEWPORT_TEST_ID);

    await expect(viewport).toBeVisible();
    await expect(viewport).toHaveCSS('max-height', '100%');
});

test('renders with custom maxHeight and maxWidth', async ({ mount }) => {
    const wrapper = await mount(
        <ScrollArea maxHeight="500px" maxWidth="800px" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
            <div style={{ height: '1000px', width: '1000px' }}>Scrollable content</div>
        </ScrollArea>,
    );
    const component = wrapper.getByTestId(SCROLLAREA_ROOT_TEST_ID);

    await expect(component).toBeVisible();
    await expect(component).toHaveCSS('max-width', '800px');

    const viewport = component.locator(`data-test-id=${SCROLLAREA_VIEWPORT_TEST_ID}`);

    await expect(viewport).toBeVisible();
    await expect(viewport).toHaveCSS('max-height', '500px');
});

test('renders scrollbars on hover', async ({ mount }) => {
    const wrapper = await mount(
        <ScrollArea maxHeight="300px" maxWidth="300px" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
            <div style={{ height: '1000px', width: '1000px' }}>Scrollable content</div>
        </ScrollArea>,
    );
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
    const wrapper = await mount(
        <ScrollArea type="always" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
            Scrollable content
        </ScrollArea>,
    );
    const component = wrapper.getByTestId(SCROLLAREA_ROOT_TEST_ID);

    const verticalScrollbar = component.getByTestId(SCROLLAREA_SCROLLBAR_VERTICAL_TEST_ID);
    const horizontalScrollbar = component.getByTestId(SCROLLAREA_SCROLLBAR_HORIZONTAL_TEST_ID);

    await expect(verticalScrollbar).toBeVisible();
    await expect(horizontalScrollbar).toBeVisible();
});

test('renders scrollbars only when content overflows (and it does not)', async ({ mount }) => {
    const wrapper = await mount(
        <ScrollArea type="auto" maxHeight="300px" maxWidth="300px" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
            Scrollable content
        </ScrollArea>,
    );
    const component = wrapper.getByTestId(SCROLLAREA_ROOT_TEST_ID);

    const verticalScrollbar = component.getByTestId(SCROLLAREA_SCROLLBAR_VERTICAL_TEST_ID);
    const horizontalScrollbar = component.getByTestId(SCROLLAREA_SCROLLBAR_HORIZONTAL_TEST_ID);

    await expect(verticalScrollbar).not.toBeVisible();
    await expect(horizontalScrollbar).not.toBeVisible();
});

test('renders scrollbars only when content overflows (and it does)', async ({ mount }) => {
    const wrapper = await mount(
        <ScrollArea type="auto" maxHeight="300px" maxWidth="300px" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
            <div style={{ height: '1000px', width: '1000px' }}>Scrollable content</div>
        </ScrollArea>,
    );
    const component = wrapper.getByTestId(SCROLLAREA_ROOT_TEST_ID);

    const verticalScrollbar = component.getByTestId(SCROLLAREA_SCROLLBAR_VERTICAL_TEST_ID);
    const horizontalScrollbar = component.getByTestId(SCROLLAREA_SCROLLBAR_HORIZONTAL_TEST_ID);

    await expect(verticalScrollbar).toBeVisible();
    await expect(horizontalScrollbar).toBeVisible();
});

test('renders scrollbars only when scrolling', async ({ mount }) => {
    const wrapper = await mount(
        <ScrollArea type="scroll" maxHeight="300px" maxWidth="300px" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
            <div style={{ height: '1000px', width: '1000px' }}>Scrollable content</div>
        </ScrollArea>,
    );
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
    const wrapper = await mount(
        <ScrollArea maxHeight="300px" maxWidth="300px" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
            <div style={{ height: '1000px', width: '100%' }}>
                {Array.from({ length: 20 }, (_, i) => (
                    <p key={i} data-test-id={`paragraph-${i}`}>
                        Paragraph {i + 1}
                    </p>
                ))}
            </div>
        </ScrollArea>,
    );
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
    const wrapper = await mount(
        <ScrollArea maxHeight="300px" maxWidth="300px" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
            <div style={{ height: '100%', width: '1000px' }}>
                <p style={{ whiteSpace: 'nowrap' }} data-test-id="long-text">
                    {Array.from({ length: 50 }, (_, i) => `Word${i} `).join('')}
                </p>
            </div>
        </ScrollArea>,
    );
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
    const wrapper = await mount(
        <ScrollArea maxHeight="300px" maxWidth="300px" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
            <div style={{ height: '1000px', width: '1000px' }}>Scrollable content</div>
        </ScrollArea>,
    );
    const component = wrapper.getByTestId(SCROLLAREA_ROOT_TEST_ID);

    await component.hover();

    const corner = component.getByTestId('fondue-scroll-area-corner');

    await expect(corner).toBeVisible();
});
test('should render no padding', async ({ mount }) => {
    const wrapper = await mount(
        <ScrollArea data-test-id={SCROLLAREA_ROOT_TEST_ID}>
            <div />
        </ScrollArea>,
    );
    const component = wrapper.getByTestId(SCROLLAREA_VIEWPORT_TEST_ID);

    await expect(component).toHaveCSS('padding', '0px');
});

test('should render tight padding', async ({ mount }) => {
    const wrapper = await mount(
        <ScrollArea padding="tight" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
            <div />
        </ScrollArea>,
    );
    const component = wrapper.getByTestId(SCROLLAREA_VIEWPORT_TEST_ID);

    await expect(component).toHaveCSS('padding', '8px');
});

test('should render compact padding', async ({ mount }) => {
    const wrapper = await mount(
        <ScrollArea padding="compact" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
            <div />
        </ScrollArea>,
    );
    const component = wrapper.getByTestId(SCROLLAREA_VIEWPORT_TEST_ID);
    await expect(component).toHaveCSS('padding', '8px 16px');
});

test('should render comfortable padding', async ({ mount }) => {
    const wrapper = await mount(
        <ScrollArea padding="comfortable" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
            <div />
        </ScrollArea>,
    );
    const component = wrapper.getByTestId(SCROLLAREA_VIEWPORT_TEST_ID);
    await expect(component).toHaveCSS('padding', '16px 24px');
});

test('should render spacious padding', async ({ mount }) => {
    const wrapper = await mount(
        <ScrollArea padding="spacious" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
            <div />
        </ScrollArea>,
    );
    const component = wrapper.getByTestId(SCROLLAREA_VIEWPORT_TEST_ID);
    await expect(component).toHaveCSS('padding', '24px 40px');
});

test('renders without gutter', async ({ mount }) => {
    const wrapper = await mount(
        <ScrollArea maxHeight={500} maxWidth={600} data-test-id={SCROLLAREA_ROOT_TEST_ID}>
            <div data-test-id={SCROLLAREA_CONTENT_TEST_ID} style={{ height: '1000px', width: '100%' }}>
                Scrollable content
            </div>
        </ScrollArea>,
    );
    const component = wrapper.getByTestId(SCROLLAREA_ROOT_TEST_ID);

    await expect(component).toBeVisible();
    const componentElement = await component.boundingBox();
    const contentElement = await component.getByTestId(SCROLLAREA_CONTENT_TEST_ID).boundingBox();

    expect(componentElement?.width).toBe(contentElement?.width);
});

test('renders with gutter', async ({ mount }) => {
    const wrapper = await mount(
        <ScrollArea maxHeight={500} maxWidth={600} scrollbarGutter="stable" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
            <div data-test-id={SCROLLAREA_CONTENT_TEST_ID} style={{ height: '1000px', width: '100%' }}>
                Scrollable content
            </div>
        </ScrollArea>,
    );
    const component = wrapper.getByTestId(SCROLLAREA_ROOT_TEST_ID);

    await expect(component).toBeVisible();
    const componentElement = await component.boundingBox();
    const contentElement = await component.getByTestId(SCROLLAREA_CONTENT_TEST_ID).boundingBox();

    expect(componentElement?.width).toBe((contentElement?.width ?? 0) + 10);
});

test('renders with gutter when type is always', async ({ mount }) => {
    const wrapper = await mount(
        <ScrollArea maxHeight={500} maxWidth={600} type="always" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
            <div data-test-id={SCROLLAREA_CONTENT_TEST_ID} style={{ height: '1000px', width: '100%' }}>
                Scrollable content
            </div>
        </ScrollArea>,
    );
    const component = wrapper.getByTestId(SCROLLAREA_ROOT_TEST_ID);

    await expect(component).toBeVisible();
    const componentElement = await component.boundingBox();
    const contentElement = await component.getByTestId(SCROLLAREA_CONTENT_TEST_ID).boundingBox();

    expect(componentElement?.width).toBe((contentElement?.width ?? 0) + 10);
});

test('programmatically scrolls vertically using ref', async ({ mount }) => {
    const wrapper = await mount(
        <ScrollArea maxHeight="300px" maxWidth="300px" type="always" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
            <div style={{ height: '1000px' }}>
                {Array.from({ length: 50 }, (_, i) => (
                    <p key={i} data-test-id={`paragraph-${i}`}>
                        Paragraph {i + 1}
                    </p>
                ))}
            </div>
        </ScrollArea>,
    );

    const viewport = wrapper.getByTestId(SCROLLAREA_VIEWPORT_TEST_ID);

    // Programmatically set scrollTop
    await viewport.evaluate((el) => {
        el.scrollTop = 200;
    });

    const scrollTop = await viewport.evaluate((el) => el.scrollTop);
    expect(scrollTop).toBe(200);
});

test('programmatically scrolls horizontally using ref', async ({ mount }) => {
    const wrapper = await mount(
        <ScrollArea maxHeight="300px" maxWidth="300px" type="always" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
            <div style={{ width: '1000px' }}>
                <p style={{ whiteSpace: 'nowrap' }}>{Array.from({ length: 100 }, (_, i) => `Word${i} `).join('')}</p>
            </div>
        </ScrollArea>,
    );

    const viewport = wrapper.getByTestId(SCROLLAREA_VIEWPORT_TEST_ID);

    // Programmatically set scrollLeft
    await viewport.evaluate((el) => {
        el.scrollLeft = 150;
    });

    const scrollLeft = await viewport.evaluate((el) => el.scrollLeft);
    expect(scrollLeft).toBe(150);
});

test('reads scroll position and dimensions via viewport ref', async ({ mount }) => {
    const wrapper = await mount(
        <ScrollArea maxHeight="300px" maxWidth="300px" type="always" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
            <div style={{ height: '1000px', width: '1000px' }}>Scrollable content</div>
        </ScrollArea>,
    );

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

test('should fade each edge only while there is more content in that direction', async ({ mount, page }) => {
    // Browsers without scroll timelines show no fade, so the content stays readable.
    const hasFade = await page.evaluate(supportsScrollTimelines);
    const wrapper = await mount(
        <ScrollArea maxHeight="300px" showShadow data-test-id={SCROLLAREA_ROOT_TEST_ID}>
            <div style={{ height: '1000px' }}>Scrollable content</div>
        </ScrollArea>,
    );
    const viewport = wrapper.getByTestId(SCROLLAREA_VIEWPORT_TEST_ID);

    for (const { scrollTop, offsets } of [
        { scrollTop: 0, offsets: { top: 32, bottom: 0 } },
        { scrollTop: 16, offsets: { top: 16, bottom: 0 } },
        { scrollTop: 300, offsets: { top: 0, bottom: 0 } },
        { scrollTop: 700, offsets: { top: 0, bottom: 32 } },
        { scrollTop: 0, offsets: { top: 32, bottom: 0 } },
    ]) {
        await viewport.evaluate((element, top) => {
            element.scrollTop = top;
        }, scrollTop);
        await expect(async () => {
            expect(await viewport.evaluate(readFadeOffsets)).toEqual(hasFade ? offsets : HIDDEN_FADE_OFFSETS);
        }).toPass({ timeout: 5000 });
    }
});

test('should fade the content only once it overflows', async ({ mount, page }) => {
    // Browsers without scroll timelines show no fade, so the content stays readable.
    const hasFade = await page.evaluate(supportsScrollTimelines);
    const wrapper = await mount(
        <ScrollArea maxHeight="300px" showShadow data-test-id={SCROLLAREA_ROOT_TEST_ID}>
            <div data-test-id={SCROLLAREA_CONTENT_TEST_ID} style={{ height: '100px' }}>
                Scrollable content
            </div>
        </ScrollArea>,
    );
    const viewport = wrapper.getByTestId(SCROLLAREA_VIEWPORT_TEST_ID);

    await expect(async () => {
        expect(await viewport.evaluate(readFadeOffsets)).toEqual(HIDDEN_FADE_OFFSETS);
    }).toPass({ timeout: 5000 });

    await wrapper.getByTestId(SCROLLAREA_CONTENT_TEST_ID).evaluate((element) => {
        element.style.height = '1000px';
    });
    await expect(async () => {
        expect(await viewport.evaluate(readFadeOffsets)).toEqual(
            hasFade ? { top: 32, bottom: 0 } : HIDDEN_FADE_OFFSETS,
        );
    }).toPass({ timeout: 5000 });
});

test('should let scripts read the computed mask', async ({ mount }) => {
    const wrapper = await mount(
        <ScrollArea maxHeight="300px" showShadow data-test-id={SCROLLAREA_ROOT_TEST_ID}>
            <div style={{ height: '1000px' }}>Scrollable content</div>
        </ScrollArea>,
    );

    // WebKit crashes here when the mask layers have uneven value lists. Accessibility checkers read this value.
    const mask = await wrapper
        .getByTestId(SCROLLAREA_VIEWPORT_TEST_ID)
        .evaluate((element) => getComputedStyle(element).getPropertyValue('mask'));
    expect(mask).toContain('linear-gradient');
});

test('should not mask the content without showShadow', async ({ mount }) => {
    const wrapper = await mount(
        <ScrollArea maxHeight="300px" data-test-id={SCROLLAREA_ROOT_TEST_ID}>
            <div style={{ height: '1000px' }}>Scrollable content</div>
        </ScrollArea>,
    );

    await expect(wrapper.getByTestId(SCROLLAREA_VIEWPORT_TEST_ID)).toHaveCSS('mask-image', 'none');
});
