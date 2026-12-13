/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type ComponentFixtures, expect, test } from '@playwright/experimental-ct-react';
import { type Locator, type Page } from '@playwright/test';

import { type RteDocument } from '../../../index';

import { SelectAllFrame } from './SelectAllFrame';
import {
    ALIGNED_LEFT_PARAGRAPH_DOCUMENT,
    CENTRED_HEADING_DOCUMENT,
    CENTRED_PARAGRAPH_DOCUMENT,
    DOCUMENT_OUTPUT_TEST_ID,
    EMPTY_HEADING_DOCUMENT,
    HEADING_AND_PARAGRAPH_DOCUMENT,
    headingDocumentWithText,
    OLD_TITLE,
    paragraphDocumentWithText,
    PASTED_CENTRED_PARAGRAPH_DOCUMENT,
    PASTED_CENTRED_PARAGRAPH_HTML,
    PASTED_HEADING_DOCUMENT,
    PASTED_HEADING_HTML,
    PASTED_TEXT,
    PLAIN_PARAGRAPH_DOCUMENT,
    TYPED_TEXT,
} from './selectAllValues';

// Select all, then replace everything: one text block keeps its type and alignment, two or more reset to a paragraph.

const EDITABLE = '[contenteditable="true"]';
const SELECT_ALL = 'ControlOrMeta+a';
const UNDO = 'ControlOrMeta+z';
const BACKSPACE = 'Backspace';
const DELETE = 'Delete';
const SET_PARAGRAPH = 'ControlOrMeta+Alt+0';
const ALIGN_LEFT_LABEL = 'Align left';

type ClipboardContent = { 'text/plain': string; 'text/html'?: string };

type MountAndSelectAllResult = { editable: Locator; output: Locator };

/** Paste as the browser does, with a real event that carries the clipboard. */
const paste = async (editable: Locator, clipboard: ClipboardContent): Promise<void> => {
    await editable.evaluate(
        (node, { clipboard }) => {
            const clipboardData = new DataTransfer();
            for (const [type, data] of Object.entries(clipboard)) {
                clipboardData.setData(type, data);
            }
            node.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }));
        },
        { clipboard },
    );
};

/** Mounts the frame, puts the caret in the old title and selects everything. */
const mountAndSelectAll = async (
    mount: ComponentFixtures['mount'],
    page: Page,
    initialDocument: RteDocument,
): Promise<MountAndSelectAllResult> => {
    await mount(<SelectAllFrame initialDocument={initialDocument} />);
    const editable = page.locator(EDITABLE);
    await editable.getByText(OLD_TITLE).click();
    await page.keyboard.press(SELECT_ALL);

    return { editable, output: page.getByTestId(DOCUMENT_OUTPUT_TEST_ID) };
};

test.describe('select all in a one block document', () => {
    test('typing replaces the text and keeps the block type and alignment, and one undo restores it', async ({
        mount,
        page,
    }) => {
        const { output } = await mountAndSelectAll(mount, page, CENTRED_HEADING_DOCUMENT);

        await page.keyboard.type(TYPED_TEXT);
        await expect(output).toHaveText(JSON.stringify(headingDocumentWithText(TYPED_TEXT)));

        await page.keyboard.press(UNDO);
        await expect(output).toHaveText(JSON.stringify(CENTRED_HEADING_DOCUMENT));
    });

    test('Backspace empties the text and keeps the block type and alignment, and one undo restores it', async ({
        mount,
        page,
    }) => {
        const { output } = await mountAndSelectAll(mount, page, CENTRED_HEADING_DOCUMENT);

        await page.keyboard.press(BACKSPACE);
        await expect(output).toHaveText(JSON.stringify(EMPTY_HEADING_DOCUMENT));

        await page.keyboard.press(UNDO);
        await expect(output).toHaveText(JSON.stringify(CENTRED_HEADING_DOCUMENT));
    });

    test('Delete empties the text and keeps the block type and alignment, and one undo restores it', async ({
        mount,
        page,
    }) => {
        const { output } = await mountAndSelectAll(mount, page, CENTRED_HEADING_DOCUMENT);

        await page.keyboard.press(DELETE);
        await expect(output).toHaveText(JSON.stringify(EMPTY_HEADING_DOCUMENT));

        await page.keyboard.press(UNDO);
        await expect(output).toHaveText(JSON.stringify(CENTRED_HEADING_DOCUMENT));
    });

    test('pasting plain text replaces the text and keeps the block type and alignment, and one undo restores it', async ({
        mount,
        page,
    }) => {
        const { editable, output } = await mountAndSelectAll(mount, page, CENTRED_HEADING_DOCUMENT);

        await paste(editable, { 'text/plain': PASTED_TEXT });
        await expect(output).toHaveText(JSON.stringify(headingDocumentWithText(PASTED_TEXT)));

        await page.keyboard.press(UNDO);
        await expect(output).toHaveText(JSON.stringify(CENTRED_HEADING_DOCUMENT));
    });
});

test.describe('select all in a one block document, with a change that keeps the text', () => {
    test('setting the paragraph type turns the heading into a paragraph that stays centred', async ({
        mount,
        page,
    }) => {
        const { output } = await mountAndSelectAll(mount, page, CENTRED_HEADING_DOCUMENT);

        await page.keyboard.press(SET_PARAGRAPH);

        await expect(output).toHaveText(JSON.stringify(CENTRED_PARAGRAPH_DOCUMENT));
    });

    test('choosing the left alignment in the toolbar changes the alignment of the paragraph', async ({
        mount,
        page,
    }) => {
        const { output } = await mountAndSelectAll(mount, page, CENTRED_PARAGRAPH_DOCUMENT);

        await page.getByRole('radio', { name: ALIGN_LEFT_LABEL }).click();

        await expect(output).toHaveText(JSON.stringify(ALIGNED_LEFT_PARAGRAPH_DOCUMENT));
    });
});

test.describe('select all in a one block document, with a paste that brings its own block', () => {
    test('pasting a centred paragraph over a heading leaves a centred paragraph', async ({ mount, page }) => {
        const { editable, output } = await mountAndSelectAll(mount, page, CENTRED_HEADING_DOCUMENT);

        await paste(editable, { 'text/plain': PASTED_TEXT, 'text/html': PASTED_CENTRED_PARAGRAPH_HTML });

        await expect(output).toHaveText(JSON.stringify(PASTED_CENTRED_PARAGRAPH_DOCUMENT));
    });

    test('undoing a pasted heading restores the plain paragraph', async ({ mount, page }) => {
        const { editable, output } = await mountAndSelectAll(mount, page, PLAIN_PARAGRAPH_DOCUMENT);

        await paste(editable, { 'text/plain': PASTED_TEXT, 'text/html': PASTED_HEADING_HTML });
        await expect(output).toHaveText(JSON.stringify(PASTED_HEADING_DOCUMENT));

        // The undo must run under an AllSelection, the case the plugin used to act on.
        await page.keyboard.press(SELECT_ALL);
        await page.keyboard.press(UNDO);
        await expect(output).toHaveText(JSON.stringify(PLAIN_PARAGRAPH_DOCUMENT));
    });
});

test.describe('select all in a two block document', () => {
    test('typing leaves one plain paragraph, and one undo restores both blocks', async ({ mount, page }) => {
        const { output } = await mountAndSelectAll(mount, page, HEADING_AND_PARAGRAPH_DOCUMENT);

        await page.keyboard.type(TYPED_TEXT);
        await expect(output).toHaveText(JSON.stringify(paragraphDocumentWithText(TYPED_TEXT)));

        await page.keyboard.press(UNDO);
        await expect(output).toHaveText(JSON.stringify(HEADING_AND_PARAGRAPH_DOCUMENT));
    });
});
