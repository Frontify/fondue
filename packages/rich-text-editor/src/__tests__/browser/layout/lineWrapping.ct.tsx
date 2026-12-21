/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Page } from '@playwright/test';

import { LineWrappingFrame } from './LineWrappingFrame';

// Lines wrap at the same word as the legacy editor only with `pre-wrap`, and a typed trailing space must reach the document as a space.

const PRE_WRAP = 'pre-wrap';
const TYPED_TEXT = 'ab';
const SPACE_PRESSES = 3;

const EDITOR_CONTENT_SELECTOR = '[contenteditable]';

/** The caret's left edge and the right edge of the typed text, both in viewport pixels. */
const measureCaretAndTextEnd = (page: Page, typedLength: number) =>
    page.evaluate((length: number) => {
        const editable = document.querySelector('[contenteditable]');
        const walker = document.createTreeWalker(editable ?? document.body, NodeFilter.SHOW_TEXT);
        const textNode = walker.nextNode();
        if (textNode === null) {
            throw new Error('The typed text is not in a text node');
        }

        const textRange = document.createRange();
        textRange.setStart(textNode, 0);
        textRange.setEnd(textNode, length);
        const textEnd = textRange.getBoundingClientRect().right;

        const selection = window.getSelection();
        if (selection === null || selection.rangeCount === 0) {
            throw new Error('There is no selection');
        }

        return { caretX: selection.getRangeAt(0).getBoundingClientRect().left, textEnd };
    }, typedLength);

test.describe('line wrapping', () => {
    test('the editable has white-space pre-wrap', async ({ mount }) => {
        const component = await mount(<LineWrappingFrame />);
        const editable = component.getByTestId('editor').locator(EDITOR_CONTENT_SELECTOR);

        expect(await editable.evaluate((element) => getComputedStyle(element).whiteSpace)).toBe(PRE_WRAP);
    });

    test('the renderer document root has white-space pre-wrap', async ({ mount }) => {
        const component = await mount(<LineWrappingFrame />);
        const root = component.getByTestId('renderer').locator(':scope > *').first();

        expect(await root.evaluate((element) => getComputedStyle(element).whiteSpace)).toBe(PRE_WRAP);
    });

    test('typing "# " and then text makes a second-level heading', async ({ mount, page }) => {
        const component = await mount(<LineWrappingFrame />);
        const editable = component.getByTestId('editor').getByRole('textbox');

        await editable.click();
        await page.keyboard.press('#');
        await page.keyboard.press('#');
        await page.keyboard.press('Space');
        await page.keyboard.type('x');

        await expect(editable.locator('h2')).toHaveText('x');
    });

    test('typing "- " and then text makes a bullet list', async ({ mount, page }) => {
        const component = await mount(<LineWrappingFrame />);
        const editable = component.getByTestId('editor').getByRole('textbox');

        await editable.click();
        await page.keyboard.press('-');
        await page.keyboard.press('Space');
        await page.keyboard.type('x');

        await expect(editable.locator('ul > li')).toHaveText('x');
    });

    test('the caret moves past typed trailing spaces', async ({ mount, page }) => {
        const component = await mount(<LineWrappingFrame />);
        const editable = component.getByTestId('editor').getByRole('textbox');

        await editable.click();
        await page.keyboard.type(TYPED_TEXT);
        for (let press = 0; press < SPACE_PRESSES; press += 1) {
            await page.keyboard.press('Space');
        }

        const { caretX, textEnd } = await measureCaretAndTextEnd(page, TYPED_TEXT.length);
        expect(caretX).toBeGreaterThan(textEnd);
    });
});
