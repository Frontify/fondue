/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Locator, type Page } from '@playwright/test';

import { type RteDocument } from '../../../index';

import { LinkInDialogFrame } from './LinkInDialogFrame';
import { LINK_HREF } from './linkInDialogValues';

// The link popovers inside a modal dialog stay out of the way once they close, and never hide the page under them.

const EDITABLE = '[contenteditable="true"]';
const LINK_SELECTOR = 'a';
const PARAGRAPH_SELECTOR = 'p';
const PREVIEW_NAME = 'Link';
const EDIT_FLYOUT_NAME = 'Edit link';
const EDIT_LABEL = 'Edit';
const SAVE_LABEL = 'Save';
const CANCEL_LABEL = 'Cancel';
const URL_LABEL = 'Link to';
const HOST_CONTROL_NAME = 'Host control';
const HOST_CLICKS_NAME = 'Host clicks';
const NEW_URL = 'https://example.org';
const SAVED_EDITS = [
    { edit: 'a link edit', href: NEW_URL },
    { edit: 'saving a link unchanged', href: LINK_HREF },
];
const HREF_ATTRIBUTE = 'href';
const ONE_CLICK = '1';
const EDGE_INSET = 5;
const HALF = 2;

const ADD_LINK_LABEL = 'Add link';
const TEXT_LABEL = 'Text';
const DIALOG_NAME = 'Link in a dialog';
const OPEN_KEYS = ['Enter', 'Space'];
const INSERTED_TEXT = 'new link';
const TYPED_TEXT = '!';
const TEXT_BEFORE_CARET = 'Before ';
const TEXT_AFTER_CARET = ' after';
const INTERIOR_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ text: `${TEXT_BEFORE_CARET}${TEXT_AFTER_CARET}` }] }],
};
const SELECTED_TEXT = 'plain text';
const PLAIN_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ text: SELECTED_TEXT }] }],
};
const LINK_SHORTCUT = 'ControlOrMeta+k';

type Box = NonNullable<Awaited<ReturnType<Locator['boundingBox']>>>;

const boxOf = async (locator: Locator): Promise<Box> => {
    const box = await locator.boundingBox();
    if (box === null) {
        throw new Error('Expected the element to have a box');
    }

    return box;
};

const intersect = (first: Box, second: Box): Box => {
    const x = Math.max(first.x, second.x);
    const y = Math.max(first.y, second.y);
    const right = Math.min(first.x + first.width, second.x + second.width);
    const bottom = Math.min(first.y + first.height, second.y + second.height);

    return { x, y, width: right - x, height: bottom - y };
};

const contains = (box: Box, point: { x: number; y: number }): boolean =>
    point.x >= box.x && point.x <= box.x + box.width && point.y >= box.y && point.y <= box.y + box.height;

const clickMiddle = async (page: Page, locator: Locator): Promise<void> => {
    const box = await boxOf(locator);
    await page.mouse.click(box.x + box.width / HALF, box.y + box.height / HALF);
};

/**
 * Runs `move`, then waits until the browser has reported where the caret went. For a test that moves focus by script
 * next: a user would press a key or click there, and the editor reads the caret on those.
 */
const moveCaret = async (page: Page, move: () => Promise<void>): Promise<void> => {
    const isReported = await page.evaluateHandle(() => {
        const read = () => {
            const selection = window.getSelection();

            return [selection?.anchorNode, selection?.anchorOffset, selection?.focusNode, selection?.focusOffset];
        };
        let reported: ReturnType<typeof read> = [];
        document.addEventListener('selectionchange', () => {
            reported = read();
        });

        return () => read().every((part, index) => part === reported[index]);
    });

    await move();

    await expect.poll(() => isReported.evaluate((check) => check())).toBe(true);
};

/**
 * Comes from the end of the text: a caret sent back to the start right after focus, where focus put it, is one the
 * editor takes for the browser's own reset and overwrites.
 */
const placeInteriorCaret = async (page: Page, editor: Locator): Promise<void> => {
    await editor.focus();

    await moveCaret(page, async () => {
        await editor.press('ControlOrMeta+a');
        await editor.press('ArrowRight');

        for (const _character of TEXT_AFTER_CARET) {
            await editor.press('ArrowLeft');
        }
    });
};

const openPreview = async (page: Page): Promise<Locator> => {
    await clickMiddle(page, page.locator(EDITABLE).locator(LINK_SELECTOR));
    const preview = page.getByRole('dialog', {
        name: PREVIEW_NAME,
        exact: true,
    });
    await expect(preview).toBeVisible();

    return preview;
};

const saveLinkEdit = async (page: Page, preview: Locator, href: string = NEW_URL): Promise<void> => {
    await preview.getByRole('button', { name: EDIT_LABEL, exact: true }).click();
    const editFlyout = page.getByRole('dialog', {
        name: EDIT_FLYOUT_NAME,
        exact: true,
    });
    await expect(editFlyout.getByRole('textbox', { name: URL_LABEL, exact: true })).toBeFocused();
    await editFlyout.getByLabel(URL_LABEL).fill(href);
    await editFlyout.getByRole('button', { name: SAVE_LABEL, exact: true }).click();
    await expect(page.locator(EDITABLE).locator(LINK_SELECTOR)).toHaveAttribute(HREF_ATTRIBUTE, href);
    await expect(page.locator(EDITABLE)).toBeFocused();
};

for (const { edit, href } of SAVED_EDITS) {
    test(`after ${edit}, a click where the link flyout was reaches the control under it`, async ({ mount, page }) => {
        await mount(<LinkInDialogFrame />);
        const preview = await openPreview(page);
        const control = page.getByRole('button', { name: HOST_CONTROL_NAME });
        const overlap = intersect(await boxOf(preview), await boxOf(control));

        expect(overlap.width).toBeGreaterThan(0);
        expect(overlap.height).toBeGreaterThan(0);

        await saveLinkEdit(page, preview, href);
        await expect(page.getByRole('dialog', { name: PREVIEW_NAME, exact: true })).toBeHidden();
        await expect(page.getByRole('dialog', { name: EDIT_FLYOUT_NAME, exact: true })).toBeHidden();

        await page.mouse.click(overlap.x + overlap.width / HALF, overlap.y + overlap.height / HALF);

        await expect(page.getByLabel(HOST_CLICKS_NAME)).toHaveText(ONE_CLICK);
    });
}

test('cancelling a link edit closes the flyout and returns focus to the text', async ({ mount, page }) => {
    await mount(<LinkInDialogFrame />);
    const preview = await openPreview(page);

    await preview.getByRole('button', { name: EDIT_LABEL, exact: true }).click();
    const editFlyout = page.getByRole('dialog', {
        name: EDIT_FLYOUT_NAME,
        exact: true,
    });
    await editFlyout.getByRole('button', { name: CANCEL_LABEL, exact: true }).click();

    await expect(page.getByRole('dialog', { name: PREVIEW_NAME, exact: true })).toBeHidden();
    await expect(page.getByRole('dialog', { name: EDIT_FLYOUT_NAME, exact: true })).toBeHidden();
    await expect(page.locator(EDITABLE)).toBeFocused();
});

test('the link preview shows only while the caret is in the link', async ({ mount, page }) => {
    await mount(<LinkInDialogFrame />);
    const preview = await openPreview(page);
    const paragraph = await boxOf(page.locator(EDITABLE).locator(PARAGRAPH_SELECTOR));

    await page.mouse.click(paragraph.x + paragraph.width - EDGE_INSET, paragraph.y + paragraph.height / HALF);

    await expect(preview).toBeHidden();
});

test('a click outside the link preview closes it and reaches its target', async ({ mount, page }) => {
    await mount(<LinkInDialogFrame />);
    const preview = await openPreview(page);
    const control = await boxOf(page.getByRole('button', { name: HOST_CONTROL_NAME }));
    const outside = {
        x: control.x + control.width - EDGE_INSET,
        y: control.y + control.height - EDGE_INSET,
    };

    expect(contains(await boxOf(preview), outside)).toBe(false);

    await page.mouse.click(outside.x, outside.y);

    await expect(preview).toBeHidden();
    await expect(page.getByLabel(HOST_CLICKS_NAME)).toHaveText(ONE_CLICK);
});

test('a click on the link shows its preview again after an edit', async ({ mount, page }) => {
    await mount(<LinkInDialogFrame />);
    const preview = await openPreview(page);

    await saveLinkEdit(page, preview);
    await expect(page.getByRole('dialog', { name: PREVIEW_NAME, exact: true })).toBeHidden();

    await clickMiddle(page, page.locator(EDITABLE).locator(LINK_SELECTOR));

    await expect(page.getByRole('dialog', { name: PREVIEW_NAME, exact: true })).toBeVisible();
});

for (const key of OPEN_KEYS) {
    test(`${key} opens the modal link form with keyboard focus and preserves the caret on cancellation`, async ({
        mount,
        page,
    }) => {
        await mount(<LinkInDialogFrame value={INTERIOR_DOCUMENT} />);
        const editor = page.locator(EDITABLE);
        await placeInteriorCaret(page, editor);
        const addLink = page.getByRole('button', { name: ADD_LINK_LABEL, exact: true });
        await addLink.focus();
        await addLink.press(key);
        const form = page.getByRole('dialog', { name: ADD_LINK_LABEL, exact: true });
        const text = form.getByRole('textbox', { name: TEXT_LABEL, exact: true });
        const url = form.getByRole('textbox', { name: URL_LABEL, exact: true });

        await expect(text).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(url).toBeFocused();
        await page.keyboard.press('Shift+Tab');
        await expect(text).toBeFocused();
        await page.keyboard.press('Escape');

        await expect(form).toBeHidden();
        await expect(page.getByText(DIALOG_NAME, { exact: true })).toBeVisible();
        await expect(editor).toBeFocused();
        await expect(editor).toHaveText(`${TEXT_BEFORE_CARET}${TEXT_AFTER_CARET}`);
        await editor.press(TYPED_TEXT);
        await expect(editor).toHaveText(`${TEXT_BEFORE_CARET}${TYPED_TEXT}${TEXT_AFTER_CARET}`);
    });
}

test('the modal link shortcut focuses the destination and saves the selected text', async ({ mount, page }) => {
    await mount(<LinkInDialogFrame value={PLAIN_DOCUMENT} />);
    const editor = page.locator(EDITABLE);
    await editor.focus();
    await editor.press('ControlOrMeta+a');
    await editor.press('ArrowRight');

    for (const _character of SELECTED_TEXT) {
        await editor.press('Shift+ArrowLeft');
    }

    await expect(editor).toBeFocused();
    await expect.poll(() => editor.evaluate(() => window.getSelection()?.toString())).toBe(SELECTED_TEXT);
    await editor.press(LINK_SHORTCUT);
    const form = page.getByRole('dialog', { name: ADD_LINK_LABEL, exact: true });
    const url = form.getByRole('textbox', { name: URL_LABEL, exact: true });

    await expect(url).toBeFocused();
    await expect(form.getByRole('textbox', { name: TEXT_LABEL, exact: true })).toHaveValue(SELECTED_TEXT);
    await url.fill(NEW_URL);
    await url.press('Enter');

    await expect(form).toBeHidden();
    await expect(editor).toBeFocused();
    await expect(editor.locator(LINK_SELECTOR).last()).toHaveText(SELECTED_TEXT);
    await expect(editor.locator(LINK_SELECTOR).last()).toHaveAttribute(HREF_ATTRIBUTE, NEW_URL);
});

test('the modal link form inserts the typed link at the saved interior caret', async ({ mount, page }) => {
    await mount(<LinkInDialogFrame value={INTERIOR_DOCUMENT} />);
    const editor = page.locator(EDITABLE);
    await placeInteriorCaret(page, editor);
    const addLink = page.getByRole('button', { name: ADD_LINK_LABEL, exact: true });
    await addLink.focus();
    await addLink.press('Enter');
    const form = page.getByRole('dialog', { name: ADD_LINK_LABEL, exact: true });
    const text = form.getByRole('textbox', { name: TEXT_LABEL, exact: true });

    await expect(text).toBeFocused();
    await text.fill(INSERTED_TEXT);
    await page.keyboard.press('Tab');
    await page.keyboard.type(NEW_URL);
    await page.keyboard.press('Enter');

    await expect(form).toBeHidden();
    await expect(editor).toBeFocused();
    await expect(editor).toHaveText(`${TEXT_BEFORE_CARET}${INSERTED_TEXT}${TEXT_AFTER_CARET}`);
    await expect(editor.locator(LINK_SELECTOR).last()).toHaveText(INSERTED_TEXT);
    await expect(editor.locator(LINK_SELECTOR).last()).toHaveAttribute(HREF_ATTRIBUTE, NEW_URL);
});

test('the modal link shortcut focuses a closed existing link editor', async ({ mount, page }) => {
    await mount(<LinkInDialogFrame />);
    const preview = await openPreview(page);
    await page.keyboard.press('Escape');
    await expect(preview).toBeHidden();
    await page.locator(EDITABLE).press(LINK_SHORTCUT);
    const form = page.getByRole('dialog', { name: EDIT_FLYOUT_NAME, exact: true });

    await expect(form.getByRole('textbox', { name: URL_LABEL, exact: true })).toBeFocused();
});

test('the non-modal link form keeps its initial focus and keyboard traversal', async ({ mount, page }) => {
    await mount(<LinkInDialogFrame value={PLAIN_DOCUMENT} modal={false} />);
    const editor = page.locator(EDITABLE);
    await editor.focus();
    await moveCaret(page, async () => {
        await editor.press('ControlOrMeta+a');
        await editor.press('ArrowRight');
    });
    const addLink = page.getByRole('button', { name: ADD_LINK_LABEL, exact: true });
    await addLink.focus();
    await addLink.press('Enter');
    const form = page.getByRole('dialog', { name: ADD_LINK_LABEL, exact: true });
    const text = form.getByRole('textbox', { name: TEXT_LABEL, exact: true });

    await expect(text).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(form.getByRole('textbox', { name: URL_LABEL, exact: true })).toBeFocused();
    await page.keyboard.press('Escape');

    await expect(form).toBeHidden();
    await expect(editor).toBeFocused();
});
