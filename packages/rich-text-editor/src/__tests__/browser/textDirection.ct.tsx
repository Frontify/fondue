/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Locator } from '@playwright/test';

import { TextDirectionFrame } from './TextDirectionFrame';
import {
    ARABIC,
    ARABIC_BULLET,
    ARABIC_FIRST,
    ARABIC_LAST,
    ARABIC_LETTER,
    ARABIC_NESTED,
    ARABIC_NUMBERED,
    ARABIC_OUTER,
    ARABIC_TASK,
    ENGLISH,
    ENGLISH_BULLET,
    ENGLISH_MIDDLE,
    ENGLISH_NESTED,
    ENGLISH_OUTER,
    NEUTRAL,
    NEUTRAL_BULLET,
} from './textDirectionValues';

// Each paragraph takes its direction from its own text; one with none (empty, digits) takes its host's.

const SURFACES = ['renderer', 'editor'];
const RIGHT_TO_LEFT_HOSTS = [
    { id: 'rtl', setBy: 'a dir attribute' },
    { id: 'css-rtl', setBy: 'CSS direction alone' },
] as const;
const EDGE_TOLERANCE = 2;
const CHECKBOX_TOLERANCE = 1;

/** How far the text's right edge sits from the paragraph's right edge. */
const rightGap = (paragraph: Locator): Promise<number> =>
    paragraph.evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return element.getBoundingClientRect().right - range.getBoundingClientRect().right;
    });

/** The item whose own text is `text`, in the DOM of either surface. */
const itemOf = (host: Locator, text: string): Locator =>
    host.getByText(text, { exact: true }).locator('xpath=ancestor::li[1]');

type Edges = { left: number; right: number };

/** The item's inline margins, in px. */
const marginsOf = (item: Locator): Promise<Edges> =>
    item.evaluate((element) => {
        const { marginLeft, marginRight } = getComputedStyle(element);
        return { left: parseFloat(marginLeft), right: parseFloat(marginRight) };
    });

/** The checkbox's left edge minus the label's right edge: at or past zero when the box sits right of its label. */
const checkboxOffsetFromLabel = (item: Locator): Promise<number> =>
    item.evaluate((element) => {
        const checkbox = element.querySelector('input[type="checkbox"]');
        const labelId = checkbox?.getAttribute('aria-labelledby');
        if (!checkbox || !labelId) {
            throw new Error('A check item without a checkbox named by its label');
        }
        const label = document.getElementById(labelId);
        if (!label) {
            throw new Error('A checkbox whose label is missing');
        }

        return checkbox.getBoundingClientRect().left - label.getBoundingClientRect().right;
    });

for (const surface of SURFACES) {
    test.describe(`a paragraph in the ${surface}`, () => {
        for (const host of RIGHT_TO_LEFT_HOSTS) {
            test(`with no letter takes the direction of a right-to-left host set by ${host.setBy}`, async ({
                mount,
            }) => {
                const component = await mount(<TextDirectionFrame content="paragraphs" />);
                const paragraphs = component.getByTestId(`${surface}-${host.id}`).locator('p');

                const neutral = paragraphs.filter({ hasText: NEUTRAL });

                await expect(paragraphs.first()).not.toHaveAttribute('dir');
                await expect(neutral).not.toHaveAttribute('dir');
                await expect(paragraphs.first()).toHaveCSS('direction', 'rtl');
                await expect(neutral).toHaveCSS('direction', 'rtl');
            });
        }

        test('of Arabic text reads right to left in a left-to-right host, starting at its right edge', async ({
            mount,
        }) => {
            const component = await mount(<TextDirectionFrame content="paragraphs" />);
            const arabic = component.getByTestId(`${surface}-ltr`).locator('p').filter({ hasText: ARABIC });

            await expect(arabic).toHaveCSS('direction', 'rtl');
            expect(Math.abs(await rightGap(arabic))).toBeLessThanOrEqual(EDGE_TOLERANCE);
        });

        test('of English text reads left to right in a right-to-left host', async ({ mount }) => {
            const component = await mount(<TextDirectionFrame content="paragraphs" />);
            const english = component.getByTestId(`${surface}-rtl`).locator('p').filter({ hasText: ENGLISH });

            await expect(english).toHaveAttribute('dir', 'auto');
            await expect(english).toHaveCSS('direction', 'ltr');
        });
    });
}

test.describe('an empty paragraph in the editor', () => {
    test('keeps the direction of a right-to-left host, and the first letter typed starts at its right edge', async ({
        mount,
        page,
    }) => {
        const component = await mount(<TextDirectionFrame content="paragraphs" />);
        const paragraph = component.getByTestId('editor-rtl').locator('p').first();

        await paragraph.click();

        await expect(paragraph).not.toHaveAttribute('dir');
        await expect(paragraph).toHaveCSS('direction', 'rtl');

        await page.keyboard.type(ARABIC_LETTER);

        await expect(paragraph).toHaveAttribute('dir', 'auto');
        await expect(paragraph).toHaveCSS('direction', 'rtl');
        // A collapsed caret in an empty block has no box in Chromium or WebKit, so the typed letter is what is measured.
        expect(Math.abs(await rightGap(paragraph))).toBeLessThanOrEqual(EDGE_TOLERANCE);
    });
});

test.describe('an empty list item in the editor', () => {
    test('turns right to left in a left-to-right host once an Arabic letter is typed', async ({ mount, page }) => {
        const component = await mount(<TextDirectionFrame content="emptyItem" />);
        const item = component.getByTestId('editor-ltr').locator('li').first();

        await item.click();

        await expect(item).toHaveCSS('direction', 'ltr');

        await page.keyboard.type(ARABIC_LETTER);

        await expect(item).toHaveCSS('direction', 'rtl');
    });
});

for (const surface of SURFACES) {
    test.describe(`a list item in the ${surface}`, () => {
        test('of English text in a right-to-left host reads left to right, with room for its marker on the left', async ({
            mount,
        }) => {
            const component = await mount(<TextDirectionFrame content="lists" />);
            const item = itemOf(component.getByTestId(`${surface}-rtl`), ENGLISH_BULLET);

            await expect(item).toHaveCSS('direction', 'ltr');
            const margins = await marginsOf(item);
            expect(margins.left).toBeGreaterThan(0);
            expect(margins.right).toBe(0);
        });

        test('of Arabic text in a left-to-right host reads right to left, with room for its marker on the right', async ({
            mount,
        }) => {
            const component = await mount(<TextDirectionFrame content="lists" />);
            const item = itemOf(component.getByTestId(`${surface}-ltr`), ARABIC_BULLET);

            await expect(item).toHaveCSS('direction', 'rtl');
            const margins = await marginsOf(item);
            expect(margins.right).toBeGreaterThan(0);
            expect(margins.left).toBe(0);
        });

        test('of digits only in a right-to-left host keeps the room for its marker on the right, with its text', async ({ mount }) => {
            const component = await mount(<TextDirectionFrame content="lists" />);
            const item = itemOf(component.getByTestId(`${surface}-rtl`), NEUTRAL_BULLET);

            const margins = await marginsOf(item);

            await expect(item.locator('p')).not.toHaveAttribute('dir');
            await expect(item).toHaveCSS('direction', 'rtl');
            await expect(item.locator('p')).toHaveCSS('direction', 'rtl');
            expect(margins.right).toBeGreaterThan(0);
            expect(margins.left).toBe(0);
        });

        test('of digits only in a host that sets CSS direction and no dir attribute follows the host', async ({
            mount,
        }) => {
            const component = await mount(<TextDirectionFrame content="lists" />);
            const item = itemOf(component.getByTestId(`${surface}-css-rtl`), NEUTRAL_BULLET);

            await expect(item.locator('p')).not.toHaveAttribute('dir');
            await expect(item).toHaveCSS('direction', 'rtl');
        });

        test('each take the direction of their own text in one list', async ({ mount }) => {
            const component = await mount(<TextDirectionFrame content="lists" />);
            const host = component.getByTestId(`${surface}-ltr`);

            await expect(itemOf(host, ARABIC_FIRST)).toHaveCSS('direction', 'rtl');
            await expect(itemOf(host, ENGLISH_MIDDLE)).toHaveCSS('direction', 'ltr');
            await expect(itemOf(host, ARABIC_LAST)).toHaveCSS('direction', 'rtl');
        });

        test('of an Arabic nested list follows its own text inside an English item', async ({ mount }) => {
            const component = await mount(<TextDirectionFrame content="lists" />);
            const host = component.getByTestId(`${surface}-ltr`);

            await expect(itemOf(host, ENGLISH_OUTER)).toHaveCSS('direction', 'ltr');
            await expect(itemOf(host, ARABIC_NESTED)).toHaveCSS('direction', 'rtl');
        });

        test('of a nested list follows its own text, not the item it sits in', async ({ mount }) => {
            const component = await mount(<TextDirectionFrame content="lists" />);
            const host = component.getByTestId(`${surface}-ltr`);

            await expect(itemOf(host, ARABIC_OUTER)).toHaveCSS('direction', 'rtl');
            await expect(itemOf(host, ENGLISH_NESTED)).toHaveCSS('direction', 'ltr');
        });

        test('of Arabic text in a numbered list reads right to left, with room for its number on the right', async ({
            mount,
        }) => {
            const component = await mount(<TextDirectionFrame content="lists" />);
            const item = itemOf(component.getByTestId(`${surface}-ltr`), ARABIC_NUMBERED);

            const margins = await marginsOf(item);

            await expect(item).toHaveCSS('direction', 'rtl');
            expect(margins.right).toBeGreaterThan(0);
        });

        test('of Arabic text in a check list puts its checkbox right of its label', async ({ mount }) => {
            const component = await mount(<TextDirectionFrame content="lists" />);
            const item = itemOf(component.getByTestId(`${surface}-ltr`), ARABIC_TASK);

            await expect(item).toHaveCSS('direction', 'rtl');
            expect(await checkboxOffsetFromLabel(item)).toBeGreaterThanOrEqual(-CHECKBOX_TOLERANCE);
        });
    });
}

test.describe('the alignment toolbar', () => {
    test('checks Align right for an Arabic paragraph with no alignment in a left-to-right host', async ({
        mount,
    }) => {
        const component = await mount(<TextDirectionFrame content="paragraphs" />);
        const editor = component.getByTestId('editor-ltr');

        await editor.locator('[contenteditable] p').filter({ hasText: ARABIC }).click();

        await expect(editor.getByRole('radio', { name: 'Align right' })).toHaveAttribute('aria-checked', 'true');
    });

    test('checks Align right for an empty paragraph that follows an Arabic one in a list item', async ({ mount }) => {
        const component = await mount(<TextDirectionFrame content="arabicItemWithEmptyParagraph" />);
        const editor = component.getByTestId('editor-ltr');

        await editor.locator('[contenteditable] li p').last().click();

        await expect(editor.getByRole('radio', { name: 'Align right' })).toHaveAttribute('aria-checked', 'true');
    });
});
