/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Locator } from '@playwright/test';

import { DirectionFrame } from './DirectionFrame';
import {
    ARABIC_DOCUMENT,
    END_ALIGNED_DOCUMENT,
    RIGHT_ALIGNED_DOCUMENT,
    START_ALIGNED_DOCUMENT,
} from './directionValues';
import { ARABIC_ITEM_WITH_EMPTY_PARAGRAPH_DOCUMENT } from './textDirectionValues';

// A stored `end` follows the direction a block reads in, while a stored `right` stays at the right edge.

/** How far the text may sit from the edge it is aligned to, for rounding. */
const EDGE_TOLERANCE_PX = 3;

type TextEdges = { paragraphLeft: number; paragraphRight: number; textLeft: number; textRight: number };

/** The edges of the paragraph's content box and of the text inside it, in the page's coordinates. */
const textEdgesOf = (paragraph: Locator): Promise<TextEdges> =>
    paragraph.evaluate((node) => {
        const box = node.getBoundingClientRect();
        const style = getComputedStyle(node);
        const range = document.createRange();
        range.selectNodeContents(node);
        const text = range.getBoundingClientRect();

        return {
            paragraphLeft: box.left + Number.parseFloat(style.paddingLeft),
            paragraphRight: box.right - Number.parseFloat(style.paddingRight),
            textLeft: text.left,
            textRight: text.right,
        };
    });

const SURFACES = ['renderer', 'editor'];

for (const surface of SURFACES) {
    test.describe(`an end aligned paragraph in the ${surface}`, () => {
        test('is at the right edge in a left to right half', async ({ mount }) => {
            const component = await mount(<DirectionFrame value={END_ALIGNED_DOCUMENT} />);
            const paragraph = component.getByTestId(`${surface}-ltr`).locator('p');

            await expect(paragraph).toHaveCSS('text-align', 'end');

            const edges = await textEdgesOf(paragraph);
            expect(Math.abs(edges.paragraphRight - edges.textRight)).toBeLessThanOrEqual(EDGE_TOLERANCE_PX);
        });

        test('is at the left edge in a right to left half', async ({ mount }) => {
            const component = await mount(<DirectionFrame value={END_ALIGNED_DOCUMENT} />);
            const paragraph = component.getByTestId(`${surface}-rtl`).locator('p');

            await expect(paragraph).toHaveCSS('text-align', 'end');

            const edges = await textEdgesOf(paragraph);
            expect(Math.abs(edges.textLeft - edges.paragraphLeft)).toBeLessThanOrEqual(EDGE_TOLERANCE_PX);
        });
    });

    test.describe(`a right aligned paragraph in the ${surface}`, () => {
        for (const direction of ['ltr', 'rtl']) {
            test(`is at the right edge in a ${direction} half`, async ({ mount }) => {
                const component = await mount(<DirectionFrame value={RIGHT_ALIGNED_DOCUMENT} />);
                const paragraph = component.getByTestId(`${surface}-${direction}`).locator('p');

                await expect(paragraph).toHaveCSS('text-align', 'right');

                const edges = await textEdgesOf(paragraph);
                expect(Math.abs(edges.paragraphRight - edges.textRight)).toBeLessThanOrEqual(EDGE_TOLERANCE_PX);
            });
        }
    });
}

test.describe('the alignment control with a stored start alignment', () => {
    test('checks Align left in a left to right editor', async ({ mount }) => {
        const component = await mount(<DirectionFrame value={START_ALIGNED_DOCUMENT} />);
        const editor = component.getByTestId('editor-ltr');

        await editor.locator('[contenteditable] p').click();

        await expect(editor.getByRole('radio', { name: 'Align left' })).toHaveAttribute('aria-checked', 'true');
    });

    test('checks Align right in a right to left editor', async ({ mount }) => {
        const component = await mount(<DirectionFrame value={START_ALIGNED_DOCUMENT} />);
        const editor = component.getByTestId('editor-rtl');

        await editor.locator('[contenteditable] p').click();

        await expect(editor.getByRole('radio', { name: 'Align right' })).toHaveAttribute('aria-checked', 'true');
    });
});

test.describe('the alignment control for a block with a direction of its own', () => {
    test('checks Align right for an Arabic paragraph with no alignment in a left to right host', async ({ mount }) => {
        const component = await mount(<DirectionFrame value={ARABIC_DOCUMENT} />);
        const editor = component.getByTestId('editor-ltr');

        await editor.locator('[contenteditable] p').click();

        await expect(editor.getByRole('radio', { name: 'Align right' })).toHaveAttribute('aria-checked', 'true');
    });

    test('checks Align right for an empty paragraph after an Arabic one in a list item in a left to right host', async ({
        mount,
    }) => {
        const component = await mount(<DirectionFrame value={ARABIC_ITEM_WITH_EMPTY_PARAGRAPH_DOCUMENT} />);
        const editor = component.getByTestId('editor-ltr');

        await editor.locator('[contenteditable] li p').last().click();

        await expect(editor.getByRole('radio', { name: 'Align right' })).toHaveAttribute('aria-checked', 'true');
    });
});
