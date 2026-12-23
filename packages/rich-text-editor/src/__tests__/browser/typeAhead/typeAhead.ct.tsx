/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Locator, type Page } from '@playwright/test';

import { TypeAheadFrame } from './TypeAheadFrame';
import { HOST_FIELD_LABEL, TEXT } from './typeAheadValues';

// Keys and clicks made while the page is busy arrive before the browser reports where the caret went.

const EDITABLE = '[contenteditable="true"]';
const PARAGRAPH_SELECTOR = 'p';
const LINK_DIALOG_NAME = 'Add link';
const TEXT_LABEL = 'Text';
/** Long enough for every key to be waiting when the page gets to the first. */
const BUSY_MILLISECONDS = 500;
const MOVES = 3;
const BEFORE_CARET = TEXT.slice(0, MOVES);
const AFTER_CARET = TEXT.slice(MOVES);
const TYPED_TEXT = 'X';

/** Focus puts the caret at the start of the text. */
const focusEditor = async (page: Page): Promise<Locator> => {
    const editor = page.locator(EDITABLE);
    await editor.focus();

    return editor;
};

const keepPageBusy = (page: Page): Promise<void> =>
    page.evaluate((duration) => {
        setTimeout(() => {
            const end = performance.now() + duration;
            while (performance.now() < end) {
                // Nothing else runs on the page meanwhile.
            }
        }, 0);
    }, BUSY_MILLISECONDS);

/** Sends each key without waiting for the page to handle the one before, so they queue up as fast typing does. */
const typeAhead = async (page: Page, keys: string[], modifier?: string): Promise<void> => {
    const sent: Promise<void>[] = [];
    if (modifier !== undefined) {
        sent.push(page.keyboard.down(modifier));
    }
    for (const key of keys) {
        sent.push(page.keyboard.down(key), page.keyboard.up(key));
    }
    if (modifier !== undefined) {
        sent.push(page.keyboard.up(modifier));
    }
    await Promise.all(sent);
};

const middleOf = async (locator: Locator): Promise<{ x: number; y: number }> => {
    const box = await locator.boundingBox();
    if (box === null) {
        throw new Error('Expected the element to have a box');
    }

    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

const moveRight = Array.from({ length: MOVES }, () => 'ArrowRight');

test('Enter splits the paragraph at the caret the arrows just moved', async ({ mount, page }) => {
    await mount(<TypeAheadFrame />);
    const editor = await focusEditor(page);

    await keepPageBusy(page);
    await typeAhead(page, [...moveRight, 'Enter']);

    await expect(editor.locator(PARAGRAPH_SELECTOR)).toHaveText([BEFORE_CARET, AFTER_CARET]);
});

test('Tab keeps the caret the arrows just moved', async ({ mount, page }) => {
    await mount(<TypeAheadFrame />);
    const editor = await focusEditor(page);

    await keepPageBusy(page);
    await typeAhead(page, [...moveRight, 'Tab']);
    await expect(page.getByLabel(HOST_FIELD_LABEL)).toBeFocused();
    await editor.focus();
    await page.keyboard.type(TYPED_TEXT);

    await expect(editor).toHaveText(`${BEFORE_CARET}${TYPED_TEXT}${AFTER_CARET}`);
});

test('the link shortcut takes the text the arrows just selected', async ({ mount, page }) => {
    await mount(<TypeAheadFrame />);
    await focusEditor(page);

    await keepPageBusy(page);
    await Promise.all([typeAhead(page, moveRight, 'Shift'), typeAhead(page, ['k'], 'ControlOrMeta')]);

    const form = page.getByRole('dialog', { name: LINK_DIALOG_NAME, exact: true });
    await expect(form.getByRole('textbox', { name: TEXT_LABEL, exact: true })).toHaveValue(BEFORE_CARET);
});

test.describe('a click right after the arrows', () => {
    // Playwright's WebKit delivers a click ahead of keys sent before it, so these would test an order no user made.
    test.skip(({ browserName }) => browserName !== 'chromium', 'Only Chromium keeps keys and clicks in the order sent');

    test('outside the editor keeps the caret the arrows just moved', async ({ mount, page }) => {
        await mount(<TypeAheadFrame />);
        const editor = await focusEditor(page);
        const field = page.getByLabel(HOST_FIELD_LABEL);
        const { x, y } = await middleOf(field);
        await page.mouse.move(x, y);

        await keepPageBusy(page);
        await Promise.all([typeAhead(page, moveRight), page.mouse.down(), page.mouse.up()]);
        await expect(field).toBeFocused();
        await editor.focus();
        await page.keyboard.type(TYPED_TEXT);

        await expect(editor).toHaveText(`${BEFORE_CARET}${TYPED_TEXT}${AFTER_CARET}`);
    });

    test('on the link button takes the text the arrows just selected', async ({ mount, page }) => {
        await mount(<TypeAheadFrame />);
        await focusEditor(page);
        const { x, y } = await middleOf(page.getByRole('button', { name: LINK_DIALOG_NAME, exact: true }));
        await page.mouse.move(x, y);

        await keepPageBusy(page);
        await Promise.all([typeAhead(page, moveRight, 'Shift'), page.mouse.down(), page.mouse.up()]);

        const form = page.getByRole('dialog', { name: LINK_DIALOG_NAME, exact: true });
        await expect(form.getByRole('textbox', { name: TEXT_LABEL, exact: true })).toHaveValue(BEFORE_CARET);
    });
});
