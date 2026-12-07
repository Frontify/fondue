/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Locator } from '@playwright/test';

import { PlaceholderAlignmentFrame } from './PlaceholderAlignmentFrame';
import {
    ALIGNMENT_CASES,
    type AlignmentCase,
    alignedDocument,
    type BlockAlignment,
    type Direction,
    DIRECTIONS,
    FRAME_BACKGROUND_CHANNEL,
    HOST_TEXT_INDENT,
    type HostTextAlign,
    UNALIGNED_DOCUMENT,
} from './placeholderAlignmentValues';

// The placeholder follows the block's text alignment and direction, and takes no room from the caret's line.

const EDITABLE_BLOCK = '[contenteditable] p';

/** How far the ink may sit from the edge it is aligned to, or from the middle, for glyph side bearings and rounding. */
const INK_TOLERANCE_PX = 4;

/** How far the caret of the editor with a placeholder may sit from the caret of the one without. */
const CARET_TOLERANCE_PX = 1;

/** The summed colour channel difference from the background above which a pixel counts as ink. */
const INK_CHANNEL_THRESHOLD = 48;

const RGBA_STRIDE = 4;

const RGB_CHANNELS = 3;

type Edge = 'left' | 'right' | 'center';

type Edges = { left: number; right: number };

type InkColumns = Edges & { width: number };

type Point = { x: number; y: number };

const startEdgeOf = (direction: Direction): Edge => {
    switch (direction) {
        case 'ltr':
            return 'left';
        case 'rtl':
            return 'right';
    }
};

const endEdgeOf = (direction: Direction): Edge => {
    switch (direction) {
        case 'ltr':
            return 'right';
        case 'rtl':
            return 'left';
    }
};

/** Where a line of text sits for an alignment, with no alignment meaning the start. */
const edgeOf = (alignment: BlockAlignment | HostTextAlign | undefined, direction: Direction): Edge => {
    switch (alignment) {
        case undefined:
        case 'start':
        case 'justify':
            return startEdgeOf(direction);
        case 'end':
            return endEdgeOf(direction);
        case 'left':
        case 'right':
        case 'center':
            return alignment;
    }
};

const alignmentOf = (alignmentCase: AlignmentCase): BlockAlignment | HostTextAlign | undefined => {
    switch (alignmentCase.source) {
        case 'block':
        case 'host':
            return alignmentCase.alignment;
        case 'none':
            return undefined;
    }
};

const frameOf = (alignmentCase: AlignmentCase, direction: Direction) => {
    switch (alignmentCase.source) {
        case 'block':
            return <PlaceholderAlignmentFrame value={alignedDocument(alignmentCase.alignment)} direction={direction} />;
        case 'host':
            return (
                <PlaceholderAlignmentFrame
                    value={UNALIGNED_DOCUMENT}
                    direction={direction}
                    hostTextAlign={alignmentCase.alignment}
                />
            );
        case 'none':
            return <PlaceholderAlignmentFrame value={UNALIGNED_DOCUMENT} direction={direction} />;
    }
};

/** The leftmost and rightmost pixel columns that differ from the background, found in the browser from a PNG. */
const inkColumnsOf = async (block: Locator): Promise<InkColumns> => {
    // A placeholder is a `::before`, which has no box to measure, so the rendered pixels are.
    const png = await block.screenshot({ scale: 'css' });

    return block.page().evaluate(
        async ({ base64, threshold, backgroundChannel, stride, channels }) => {
            const image = new Image();
            image.src = `data:image/png;base64,${base64}`;
            await image.decode();

            const canvas = document.createElement('canvas');
            canvas.width = image.width;
            canvas.height = image.height;
            const context = canvas.getContext('2d');
            if (!context) {
                throw new Error('A canvas without a 2d context');
            }
            context.drawImage(image, 0, 0);

            const { data } = context.getImageData(0, 0, image.width, image.height);
            const channelsOfBackground = backgroundChannel * channels;
            let left = image.width;
            let right = 0;
            let found = false;

            for (let y = 0; y < image.height; y++) {
                for (let x = 0; x < image.width; x++) {
                    const offset = (y * image.width + x) * stride;
                    const sum = (data[offset] ?? 0) + (data[offset + 1] ?? 0) + (data[offset + 2] ?? 0);
                    if (channelsOfBackground - sum > threshold) {
                        found = true;
                        left = Math.min(left, x);
                        right = Math.max(right, x);
                    }
                }
            }

            if (!found) {
                throw new Error('No ink in the block');
            }

            return { left, right, width: image.width };
        },
        {
            base64: png.toString('base64'),
            threshold: INK_CHANNEL_THRESHOLD,
            backgroundChannel: FRAME_BACKGROUND_CHANNEL,
            stride: RGBA_STRIDE,
            channels: RGB_CHANNELS,
        },
    );
};

const paddingOf = (block: Locator): Promise<Edges> =>
    block.evaluate((element) => {
        const { paddingLeft, paddingRight } = getComputedStyle(element);
        return { left: Number.parseFloat(paddingLeft), right: Number.parseFloat(paddingRight) };
    });

/** The ink's gaps to the left and right edge of the block's content box, in CSS px. */
const inkGapsOf = async (block: Locator): Promise<Edges> => {
    const ink = await inkColumnsOf(block);
    const padding = await paddingOf(block);

    return { left: ink.left - padding.left, right: ink.width - 1 - ink.right - padding.right };
};

/** The collapsed caret's position inside its block: the selection's own box, or the trailing break's where the selection has none. */
const caretOf = (block: Locator): Promise<Point> =>
    block.evaluate((element) => {
        const blockBox = element.getBoundingClientRect();
        const rangeBox = getSelection()?.getRangeAt(0).getClientRects()[0];
        const breakBox = element.querySelector('br')?.getBoundingClientRect();

        let caretBox = breakBox;
        if (rangeBox && rangeBox.height > 0) {
            caretBox = rangeBox;
        }
        if (!caretBox || caretBox.height === 0) {
            throw new Error('A caret with no box in the block');
        }

        return { x: caretBox.left - blockBox.left, y: caretBox.top - blockBox.top };
    });

const expectCaretsMatch = async (withPlaceholder: Locator, withoutPlaceholder: Locator) => {
    await withPlaceholder.click();
    const caretWith = await caretOf(withPlaceholder);

    await withoutPlaceholder.click();
    const caretWithout = await caretOf(withoutPlaceholder);

    expect(Math.abs(caretWith.x - caretWithout.x)).toBeLessThanOrEqual(CARET_TOLERANCE_PX);
    expect(Math.abs(caretWith.y - caretWithout.y)).toBeLessThanOrEqual(CARET_TOLERANCE_PX);
};

const expectInkAt = (gaps: Edges, edge: Edge) => {
    switch (edge) {
        case 'left':
            expect(Math.abs(gaps.left)).toBeLessThanOrEqual(INK_TOLERANCE_PX);
            break;
        case 'right':
            expect(Math.abs(gaps.right)).toBeLessThanOrEqual(INK_TOLERANCE_PX);
            break;
        case 'center':
            expect(Math.abs(gaps.left - gaps.right)).toBeLessThanOrEqual(INK_TOLERANCE_PX);
            break;
    }
};

for (const direction of DIRECTIONS) {
    test.describe(`the placeholder of an empty paragraph in a ${direction} host`, () => {
        for (const alignmentCase of ALIGNMENT_CASES) {
            const edge = edgeOf(alignmentOf(alignmentCase), direction);

            test(`sits at the ${edge} edge for ${alignmentCase.id}`, async ({ mount }) => {
                const component = await mount(frameOf(alignmentCase, direction));
                const block = component.getByTestId('with-placeholder').locator(EDITABLE_BLOCK);

                await expect(block).toBeVisible();

                expectInkAt(await inkGapsOf(block), edge);
            });

            test(`leaves the caret where it is without a placeholder for ${alignmentCase.id}`, async ({ mount }) => {
                const component = await mount(frameOf(alignmentCase, direction));
                const withPlaceholder = component.getByTestId('with-placeholder').locator(EDITABLE_BLOCK);
                const withoutPlaceholder = component.getByTestId('without-placeholder').locator(EDITABLE_BLOCK);

                await expectCaretsMatch(withPlaceholder, withoutPlaceholder);
            });
        }

        test('leaves the caret where it is without a placeholder under a host text indent', async ({ mount }) => {
            const component = await mount(
                <PlaceholderAlignmentFrame
                    value={UNALIGNED_DOCUMENT}
                    direction={direction}
                    hostTextIndent={HOST_TEXT_INDENT}
                />,
            );
            const withPlaceholder = component.getByTestId('with-placeholder').locator(EDITABLE_BLOCK);
            const withoutPlaceholder = component.getByTestId('without-placeholder').locator(EDITABLE_BLOCK);

            await expectCaretsMatch(withPlaceholder, withoutPlaceholder);
        });
    });
}
