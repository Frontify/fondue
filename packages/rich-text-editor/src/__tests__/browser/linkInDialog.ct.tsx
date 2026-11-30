/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Locator, type Page } from '@playwright/test';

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
