/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Locator, type Page } from '@playwright/test';

import { type RteDocument } from '../../../index';

import { SelectAllFrame } from './SelectAllFrame';
import {
    CENTRED_HEADING_DOCUMENT,
    CENTRED_PARAGRAPH_DOCUMENT,
    DOCUMENT_OUTPUT_TEST_ID,
    EMPTY_HEADING_DOCUMENT,
    HEADING_AND_PARAGRAPH_DOCUMENT,
    OLD_TITLE,
    PASTED_TEXT,
    TYPED_TEXT,
} from './selectAllValues';

// Select all, then an edit that replaces everything: one text block keeps its type and alignment, two or more reset to a paragraph.

const EDITABLE = '[contenteditable="true"]';
const SELECT_ALL = 'ControlOrMeta+a';
const UNDO = 'ControlOrMeta+z';
const SET_PARAGRAPH = 'ControlOrMeta+Alt+0';
const ALIGN_LEFT_LABEL = 'Align left';
const PLAIN_TEXT_TYPE = 'text/plain';

const headingDocumentWithText = (text: string): RteDocument => ({
    version: 1,
    blocks: [{ type: 'textStyle', style: 'heading1', align: 'center', children: [{ text }] }],
});

const paragraphDocumentWithText = (text: string): RteDocument => ({
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ text }] }],
});

/** The document the frame last printed, parsed from its output. */
const printedDocument = async (output: Locator): Promise<RteDocument> => {
    const text = await output.textContent();
    if (text === null) {
        throw new Error('The document output is empty');
    }

    // The frame prints the editor's own document, so the JSON has that shape.
    return JSON.parse(text) as RteDocument;
};

/** Paste plain text as the browser does, with a real event that carries the clipboard. */
const pastePlainText = async (editable: Locator, text: string): Promise<void> => {
    await editable.evaluate(
        (node, { text, type }) => {
            const clipboardData = new DataTransfer();
            clipboardData.setData(type, text);
            node.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }));
        },
        { text, type: PLAIN_TEXT_TYPE },
    );
};

/** Mounts the frame, puts the caret in the old title and selects everything. */
const mountAndSelectAll = async (
    mount: (component: JSX.Element) => Promise<Locator>,
    page: Page,
    initialDocument: RteDocument,
): Promise<{ editable: Locator; output: Locator }> => {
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
        await expect.poll(() => printedDocument(output)).toEqual(headingDocumentWithText(TYPED_TEXT));

        await page.keyboard.press(UNDO);
        await expect.poll(() => printedDocument(output)).toEqual(CENTRED_HEADING_DOCUMENT);
    });

    test('Backspace empties the text and keeps the block type and alignment, and one undo restores it', async ({
        mount,
        page,
    }) => {
        const { output } = await mountAndSelectAll(mount, page, CENTRED_HEADING_DOCUMENT);

        await page.keyboard.press('Backspace');
        await expect.poll(() => printedDocument(output)).toEqual(EMPTY_HEADING_DOCUMENT);

        await page.keyboard.press(UNDO);
        await expect.poll(() => printedDocument(output)).toEqual(CENTRED_HEADING_DOCUMENT);
    });

    test('Delete empties the text and keeps the block type and alignment, and one undo restores it', async ({
        mount,
        page,
    }) => {
        const { output } = await mountAndSelectAll(mount, page, CENTRED_HEADING_DOCUMENT);

        await page.keyboard.press('Delete');
        await expect.poll(() => printedDocument(output)).toEqual(EMPTY_HEADING_DOCUMENT);

        await page.keyboard.press(UNDO);
        await expect.poll(() => printedDocument(output)).toEqual(CENTRED_HEADING_DOCUMENT);
    });

    test('pasting plain text replaces the text and keeps the block type and alignment, and one undo restores it', async ({
        mount,
        page,
    }) => {
        const { editable, output } = await mountAndSelectAll(mount, page, CENTRED_HEADING_DOCUMENT);

        await pastePlainText(editable, PASTED_TEXT);
        await expect.poll(() => printedDocument(output)).toEqual(headingDocumentWithText(PASTED_TEXT));

        await page.keyboard.press(UNDO);
        await expect.poll(() => printedDocument(output)).toEqual(CENTRED_HEADING_DOCUMENT);
    });
});

test.describe('select all in a one block document, with a change that keeps the text', () => {
    test('setting the paragraph type turns the heading into a paragraph that stays centred', async ({
        mount,
        page,
    }) => {
        const { output } = await mountAndSelectAll(mount, page, CENTRED_HEADING_DOCUMENT);

        await page.keyboard.press(SET_PARAGRAPH);

        await expect.poll(() => printedDocument(output)).toEqual(CENTRED_PARAGRAPH_DOCUMENT);
    });

    test('choosing the left alignment in the toolbar changes the alignment of the paragraph', async ({
        mount,
        page,
    }) => {
        const { output } = await mountAndSelectAll(mount, page, CENTRED_PARAGRAPH_DOCUMENT);

        await page.getByRole('radio', { name: ALIGN_LEFT_LABEL }).click();

        await expect
            .poll(() => printedDocument(output))
            .toEqual({ version: 1, blocks: [{ type: 'paragraph', align: 'left', children: [{ text: OLD_TITLE }] }] });
    });
});

test.describe('select all in a two block document', () => {
    test('typing leaves one plain paragraph, and one undo restores both blocks', async ({ mount, page }) => {
        const { output } = await mountAndSelectAll(mount, page, HEADING_AND_PARAGRAPH_DOCUMENT);

        await page.keyboard.type(TYPED_TEXT);
        await expect.poll(() => printedDocument(output)).toEqual(paragraphDocumentWithText(TYPED_TEXT));

        await page.keyboard.press(UNDO);
        await expect.poll(() => printedDocument(output)).toEqual(HEADING_AND_PARAGRAPH_DOCUMENT);
    });
});
