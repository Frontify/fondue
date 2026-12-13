/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Locator } from '@playwright/test';

import { ARABIC } from '../direction/textDirectionValues';

import { AlignedListMarkerFrame } from './AlignedListMarkerFrame';
import { NESTED_CENTRED_DOCUMENT, alignedListDocument } from './alignedListMarkerValues';

// A list marker has no box of its own, so the tests find its ink: the first paragraph's text is made
// transparent by a style sheet (the editor resets an inline style at once), the strip it sits on is
// photographed, and what is left of the ink is the marker.

/** The id of the style sheet that hides the text, so it is the one removed afterwards. */
const HIDE_TEXT_STYLE_ID = 'marker-ink-hide-text';

/** The furthest the marker's ink may sit from the text it belongs to. */
const MAX_MARKER_GAP_PX = 16;

/** How far a start aligned item's text may sit from its content start, for rounding. */
const EDGE_TOLERANCE_PX = 3;

/** A pixel this dark (0 is black, 255 is white) is ink, so the soft edge of a glyph does not count. */
const INK_LUMA_THRESHOLD = 200;

/** The weight of each colour channel in how bright a pixel looks. */
const LUMA_WEIGHTS = { red: 0.299, green: 0.587, blue: 0.114 };

const SURFACES = ['renderer', 'editor'];

type MarkerAndTextEdges = { markerLeft: number; markerRight: number; textLeft: number; textRight: number };

type InkColumns = { left: number; right: number } | null;

type InkSearch = { base64: string; devicePixelRatio: number; inkLumaThreshold: number; lumaWeights: typeof LUMA_WEIGHTS };

/** The left and right edge, in css pixels from the image's left, of the columns that hold ink. */
const inkColumnsOf = (item: Locator, search: InkSearch): Promise<InkColumns> =>
    item.page().evaluate(async ({ base64, devicePixelRatio, inkLumaThreshold, lumaWeights }) => {
        const bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
        const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
        const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
        const context = canvas.getContext('2d');
        if (context === null) {
            throw new Error('The strip could not be drawn to read its pixels.');
        }

        context.drawImage(bitmap, 0, 0);
        const { data } = context.getImageData(0, 0, bitmap.width, bitmap.height);

        let leftColumn = -1;
        let rightColumn = -1;
        for (let column = 0; column < bitmap.width; column++) {
            for (let row = 0; row < bitmap.height; row++) {
                const index = (row * bitmap.width + column) * 4;
                const luma =
                    data[index] * lumaWeights.red +
                    data[index + 1] * lumaWeights.green +
                    data[index + 2] * lumaWeights.blue;
                if (luma < inkLumaThreshold) {
                    if (leftColumn === -1) {
                        leftColumn = column;
                    }
                    rightColumn = column;
                    break;
                }
            }
        }

        if (leftColumn === -1) {
            return null;
        }

        return { left: leftColumn / devicePixelRatio, right: (rightColumn + 1) / devicePixelRatio };
    }, search);

/** Where the marker's ink and the first paragraph's text sit across the item's line, in the page's css pixels. */
const markerAndTextEdges = async (item: Locator): Promise<MarkerAndTextEdges> => {
    const page = item.page();
    const paragraph = item.locator('p').first();
    await paragraph.scrollIntoViewIfNeeded();

    const geometry = await paragraph.evaluate((node) => {
        // A selector made of positions alone, which no change to the element's own attributes can undo.
        const pathOf = (element: Element): string => {
            const steps: string[] = [];
            for (let current: Element = element; current !== document.body; current = current.parentElement as Element) {
                const position = Array.from(current.parentElement?.children ?? []).indexOf(current) + 1;
                steps.unshift(`${current.tagName.toLowerCase()}:nth-child(${position})`);
            }

            return ['body', ...steps].join(' > ');
        };
        const range = document.createRange();
        range.selectNodeContents(node);
        const text = range.getBoundingClientRect();
        const list = node.closest('ul, ol');
        if (list === null) {
            throw new Error('The paragraph is not inside a list.');
        }

        const box = list.getBoundingClientRect();

        return {
            text: { left: text.left, right: text.right, top: text.top, height: text.height },
            list: { left: box.left, width: box.width },
            devicePixelRatio: window.devicePixelRatio,
            path: pathOf(node),
        };
    });

    await page.evaluate(
        ({ path, id }) => {
            const style = document.createElement('style');
            style.id = id;
            style.textContent = `${path} { color: transparent !important; }`;
            document.head.append(style);
        },
        { path: geometry.path, id: HIDE_TEXT_STYLE_ID },
    );

    let screenshot: Buffer;
    try {
        screenshot = await page.screenshot({
            clip: {
                x: geometry.list.left,
                y: geometry.text.top,
                width: geometry.list.width,
                height: geometry.text.height,
            },
        });
    } finally {
        await page.evaluate((id) => document.getElementById(id)?.remove(), HIDE_TEXT_STYLE_ID);
    }

    const ink = await inkColumnsOf(item, {
        base64: screenshot.toString('base64'),
        devicePixelRatio: geometry.devicePixelRatio,
        inkLumaThreshold: INK_LUMA_THRESHOLD,
        lumaWeights: LUMA_WEIGHTS,
    });
    if (ink === null) {
        throw new Error('No marker ink was found on the first line of the item.');
    }

    return {
        markerLeft: geometry.list.left + ink.left,
        markerRight: geometry.list.left + ink.right,
        textLeft: geometry.text.left,
        textRight: geometry.text.right,
    };
};

/** How far the marker's ink ends before the text starts, in a left to right item. */
const gapBeforeText = (edges: MarkerAndTextEdges): number => edges.textLeft - edges.markerRight;

/** How far the marker's ink ends before the text starts, in a right to left item. */
const mirroredGapBeforeText = (edges: MarkerAndTextEdges): number => edges.markerLeft - edges.textRight;

for (const surface of SURFACES) {
    test.describe(`a list marker of an aligned item in the ${surface}`, () => {
        for (const type of ['bulletList', 'numberedList'] as const) {
            for (const align of ['center', 'end'] as const) {
                test(`sits right before ${align} aligned text in a ${type} read left to right`, async ({ mount }) => {
                    const value = alignedListDocument({ type, align, texts: ['Aligned item'] });
                    const component = await mount(<AlignedListMarkerFrame value={value} />);
                    const item = component.getByTestId(`${surface}-ltr`).locator('li').first();

                    const gap = gapBeforeText(await markerAndTextEdges(item));

                    expect(gap).toBeGreaterThanOrEqual(0);
                    expect(gap).toBeLessThanOrEqual(MAX_MARKER_GAP_PX);
                });
            }
        }

        for (const align of ['center', 'end'] as const) {
            test(`sits right before ${align} aligned text in a bulletList read right to left`, async ({ mount }) => {
                // Text that reads right to left: a paragraph with `dir="auto"` takes its direction from its text, not the theme.
                const value = alignedListDocument({ type: 'bulletList', align, texts: [ARABIC] });
                const component = await mount(<AlignedListMarkerFrame value={value} />);
                const item = component.getByTestId(`${surface}-rtl`).locator('li').first();

                const gap = mirroredGapBeforeText(await markerAndTextEdges(item));

                expect(gap).toBeGreaterThanOrEqual(0);
                expect(gap).toBeLessThanOrEqual(MAX_MARKER_GAP_PX);
            });
        }

        test('follows a centred nested item while the start aligned outer marker stays outside', async ({ mount }) => {
            const component = await mount(<AlignedListMarkerFrame value={NESTED_CENTRED_DOCUMENT} />);
            const outerItem = component.getByTestId(`${surface}-ltr`).locator('li').first();
            const nestedItem = outerItem.locator('li');

            const outerEdges = await markerAndTextEdges(outerItem);
            const outerItemBox = await outerItem.boundingBox();
            const nestedGap = gapBeforeText(await markerAndTextEdges(nestedItem));

            expect(outerEdges.markerRight).toBeLessThanOrEqual(outerItemBox?.x ?? Number.NaN);
            expect(nestedGap).toBeGreaterThanOrEqual(0);
            expect(nestedGap).toBeLessThanOrEqual(MAX_MARKER_GAP_PX);
        });

        test('keeps its counter and sits before the text of each centred item in a numberedList', async ({
            mount,
        }) => {
            const value = alignedListDocument({
                type: 'numberedList',
                align: 'center',
                texts: ['First item', 'Second item'],
            });
            const component = await mount(<AlignedListMarkerFrame value={value} />);
            const items = component.getByTestId(`${surface}-ltr`).locator('li');

            for (const index of [0, 1]) {
                const item = items.nth(index);

                await expect(item).toHaveCSS('display', 'list-item');
                await expect(item).toHaveCSS('list-style-type', 'decimal');

                const gap = gapBeforeText(await markerAndTextEdges(item));
                expect(gap).toBeGreaterThanOrEqual(0);
                expect(gap).toBeLessThanOrEqual(MAX_MARKER_GAP_PX);
            }
        });

        for (const type of ['bulletList', 'numberedList'] as const) {
            test(`keeps the outside marker of a start aligned item in a ${type}`, async ({ mount }) => {
                const value = alignedListDocument({ type, align: 'start', texts: ['Start item'] });
                const component = await mount(<AlignedListMarkerFrame value={value} />);
                const item = component.getByTestId(`${surface}-ltr`).locator('li').first();

                const edges = await markerAndTextEdges(item);
                const contentStart = await item.evaluate((node) => {
                    const style = getComputedStyle(node);

                    return node.getBoundingClientRect().left + Number.parseFloat(style.paddingLeft);
                });
                const itemBox = await item.boundingBox();

                expect(edges.markerRight).toBeLessThanOrEqual(itemBox?.x ?? Number.NaN);
                expect(Math.abs(edges.textLeft - contentStart)).toBeLessThanOrEqual(EDGE_TOLERANCE_PX);
            });
        }
    });
}
