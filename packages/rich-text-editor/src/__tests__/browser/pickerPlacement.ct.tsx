/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Locator, type Page } from '@playwright/test';

import { PickerPlacementFrame } from './PickerPlacementFrame';

// The mention list and the emoji picker open under the typed text, or above it and inside the viewport when there is no room.

type Box = NonNullable<Awaited<ReturnType<Locator['boundingBox']>>>;

type Picker = { trigger: string; combobox: string };

const MENTION: Picker = { trigger: '@j', combobox: 'Mention someone' };
const EMOJI: Picker = { trigger: ':sm', combobox: 'Emoji shortcode' };

/** Shorter than the 240px list, so neither side of the text has room for it. */
const SHORT_VIEWPORT_HEIGHT = 220;

/** The popup's surface, which is the list's parent. */
const POPUP_OF_LISTBOX = '..';

/** The element's box on the page, failing when it is not rendered. */
const boxOf = async (locator: Locator): Promise<Box> => {
    const box = await locator.boundingBox();
    if (box === null) {
        throw new Error(`${locator.toString()} has no box on the page`);
    }

    return box;
};

/** Types the trigger and a query that matches, and returns the opened popup and the input it belongs to. */
const openPicker = async (page: Page, picker: Picker): Promise<{ popup: Locator; input: Locator }> => {
    await page.getByRole('textbox').click();
    await page.keyboard.type(picker.trigger);
    const listbox = page.getByRole('listbox');
    await expect(listbox).toBeVisible();

    return { popup: listbox.locator(POPUP_OF_LISTBOX), input: page.getByRole('combobox', { name: picker.combobox }) };
};

const expectInsideViewport = (page: Page, box: Box): void => {
    const viewport = page.viewportSize();
    if (viewport === null) {
        throw new Error('the page has no viewport size');
    }

    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
    expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
};

test.describe('the mention list', () => {
    test('opens above the query and inside the viewport near the bottom', async ({ mount, page }) => {
        await mount(<PickerPlacementFrame edge="bottom" />);
        const { popup, input } = await openPicker(page, MENTION);

        await expect(async () => {
            const popupBox = await boxOf(popup);
            const inputBox = await boxOf(input);

            expect(popupBox.y + popupBox.height).toBeLessThanOrEqual(inputBox.y);
            expectInsideViewport(page, popupBox);
        }).toPass();
    });

    test('stays inside the viewport near the right edge', async ({ mount, page }) => {
        await mount(<PickerPlacementFrame edge="right" />);
        const { popup } = await openPicker(page, MENTION);

        await expect(async () => {
            expectInsideViewport(page, await boxOf(popup));
        }).toPass();
    });

    test('stays inside a viewport too short for it on either side', async ({ mount, page }) => {
        await page.setViewportSize({ width: 800, height: SHORT_VIEWPORT_HEIGHT });
        await mount(<PickerPlacementFrame edge="middle" />);
        const { popup } = await openPicker(page, MENTION);

        await expect(async () => {
            expectInsideViewport(page, await boxOf(popup));
        }).toPass();
    });
});

test.describe('the emoji picker', () => {
    test('opens above the query and inside the viewport near the bottom', async ({ mount, page }) => {
        await mount(<PickerPlacementFrame edge="bottom" />);
        const { popup, input } = await openPicker(page, EMOJI);

        await expect(async () => {
            const popupBox = await boxOf(popup);
            const inputBox = await boxOf(input);

            expect(popupBox.y + popupBox.height).toBeLessThanOrEqual(inputBox.y);
            expectInsideViewport(page, popupBox);
        }).toPass();
    });

    test('stays inside the viewport near the right edge', async ({ mount, page }) => {
        await mount(<PickerPlacementFrame edge="right" />);
        const { popup } = await openPicker(page, EMOJI);

        await expect(async () => {
            expectInsideViewport(page, await boxOf(popup));
        }).toPass();
    });

    test('stays inside a viewport too short for it on either side', async ({ mount, page }) => {
        await page.setViewportSize({ width: 800, height: SHORT_VIEWPORT_HEIGHT });
        await mount(<PickerPlacementFrame edge="middle" />);
        const { popup } = await openPicker(page, EMOJI);

        await expect(async () => {
            expectInsideViewport(page, await boxOf(popup));
        }).toPass();
    });
});
