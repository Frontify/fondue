/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Locator } from '@playwright/test';

import { NumberedMarkerFontFrame } from './NumberedMarkerFontFrame';

// The number of a numbered list item is drawn in the face of the item's text, with the item's figures.

const SURFACES = ['renderer', 'editor'] as const;

const ITEM_INDEXES = { start: 0, centred: 1 } as const;

type MarkerFont = { fontFamily: string; fontWeight: string; fontStyle: string; fontVariantNumeric: string };

/** The font properties of the item's marker and of the item's paragraph, as the browser computes them. */
const fontsOf = (item: Locator): Promise<{ marker: MarkerFont; text: MarkerFont }> =>
    item.evaluate((node) => {
        const read = (style: CSSStyleDeclaration): MarkerFont => ({
            fontFamily: style.fontFamily,
            fontWeight: style.fontWeight,
            fontStyle: style.fontStyle,
            fontVariantNumeric: style.fontVariantNumeric,
        });
        const paragraph = node.querySelector('p');
        if (paragraph === null) {
            throw new Error('the item has no paragraph');
        }

        return { marker: read(getComputedStyle(node, '::marker')), text: read(getComputedStyle(paragraph)) };
    });

for (const surface of SURFACES) {
    for (const [name, index] of Object.entries(ITEM_INDEXES)) {
        test.describe(`the number of the ${name} item in the ${surface}`, () => {
            test("is drawn in the host's body face", async ({ mount }) => {
                const component = await mount(<NumberedMarkerFontFrame hostFace />);
                const item = component.getByTestId(surface).locator('li').nth(index);

                const { marker, text } = await fontsOf(item);

                expect(text.fontFamily).toContain('Georgia');
                expect(marker.fontFamily).toBe(text.fontFamily);
                expect(marker.fontWeight).toBe(text.fontWeight);
                expect(marker.fontStyle).toBe(text.fontStyle);
            });

            test('has the same figures as the item without a host face', async ({ mount }) => {
                const component = await mount(<NumberedMarkerFontFrame hostFace={false} />);
                const item = component.getByTestId(surface).locator('li').nth(index);

                const { marker, text } = await fontsOf(item);

                expect(text.fontVariantNumeric).toBe('normal');
                expect(marker.fontVariantNumeric).toBe(text.fontVariantNumeric);
            });
        });
    }
}
