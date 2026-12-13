/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Locator, type Page } from '@playwright/test';

import { type RteBlock, type RteDocument, type ToLegacyRichTextResult } from '../../index';

import { ListTabFrame } from './ListTabFrame';

// A host's lists keep focus in the editor on Tab and Shift-Tab, however the list was built.

type ListKind = { type: 'bulletList' | 'checkList'; button: string };

type Build = 'one toggle per line' | 'one toggle for all lines';

type Outline = { text: string; depth: number }[];

const LIST_KINDS: ListKind[] = [
    { type: 'checkList', button: 'To-do list' },
    { type: 'bulletList', button: 'Bulleted list' },
];

const BUILDS: Build[] = ['one toggle per line', 'one toggle for all lines'];

const LINES = ['one', 'two', 'three'];

const DOCUMENT_TEST_ID = 'list-tab-document';

const LEGACY_TEST_ID = 'list-tab-legacy';

const EDITABLE = '[contenteditable="true"]';

const readDocument = async (page: Page): Promise<RteDocument> => {
    const json = await page.getByTestId(DOCUMENT_TEST_ID).textContent();
    return JSON.parse(json ?? '') as RteDocument;
};

const readLegacy = async (page: Page): Promise<ToLegacyRichTextResult> => {
    const json = await page.getByTestId(LEGACY_TEST_ID).textContent();
    return JSON.parse(json ?? '') as ToLegacyRichTextResult;
};

/** The items of a list in document order, each with how deep it is nested. */
const outlineOf = (block: RteBlock, depth = 0): Outline => {
    if (block.type !== 'bulletList' && block.type !== 'checkList') {
        return [];
    }
    const outline: Outline = [];
    for (const item of block.children) {
        const [first, ...rest] = item.children;
        const text =
            first.type === 'paragraph'
                ? first.children.map((child) => ('text' in child ? child.text : '')).join('')
                : '';
        outline.push({ text, depth });
        for (const nested of rest) {
            outline.push(...outlineOf(nested, depth + 1));
        }
    }
    return outline;
};

const typeLines = async (page: Page, editable: Locator): Promise<void> => {
    await editable.click();
    await page.keyboard.type(LINES[0]);
    for (const line of LINES.slice(1)) {
        await page.keyboard.press('Enter');
        await page.keyboard.type(line);
    }
};

/** Read once, right after the key, so a focus that left and came back cannot pass. */
const hasFocus = (editable: Locator): Promise<boolean> => editable.evaluate((node) => node === document.activeElement);

const caretText = (page: Page): Promise<string | null> =>
    page.evaluate(() => window.getSelection()?.anchorNode?.textContent ?? null);

/** Clicks a line and waits until the editor has taken the caret there, so the next key meets that selection. */
const placeCaretIn = async (page: Page, editable: Locator, line: string): Promise<void> => {
    await editable.getByText(line, { exact: true }).click();
    await expect.poll(() => caretText(page)).toBe(line);
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)));
};

const buildList = async (page: Page, editable: Locator, kind: ListKind, build: Build): Promise<void> => {
    await typeLines(page, editable);
    const button = page.getByRole('button', { name: kind.button });
    if (build === 'one toggle for all lines') {
        await page.keyboard.press('ControlOrMeta+a');
        await button.click();
        return;
    }
    for (const line of LINES) {
        await placeCaretIn(page, editable, line);
        await button.click();
    }
};

for (const kind of LIST_KINDS) {
    for (const build of BUILDS) {
        test.describe(`a ${kind.type} built with ${build}`, () => {
            test('is one list of three items', async ({ mount, page }) => {
                const component = await mount(<ListTabFrame />);
                const editable = component.locator(EDITABLE);

                await buildList(page, editable, kind, build);

                const { blocks } = await readDocument(page);
                expect(blocks.map((block) => block.type)).toEqual([kind.type]);
                expect(outlineOf(blocks[0])).toEqual(LINES.map((text) => ({ text, depth: 0 })));
            });

            test('keeps focus and the document when Tab is pressed on the first item', async ({ mount, page }) => {
                const component = await mount(<ListTabFrame />);
                const editable = component.locator(EDITABLE);
                await buildList(page, editable, kind, build);
                const before = await readDocument(page);
                await placeCaretIn(page, editable, 'one');

                await page.keyboard.press('Tab');

                expect(await hasFocus(editable)).toBe(true);
                expect(await caretText(page)).toBe('one');
                expect(await readDocument(page)).toEqual(before);
            });

            test('nests the second and the third item under the first on Tab', async ({ mount, page }) => {
                const component = await mount(<ListTabFrame />);
                const editable = component.locator(EDITABLE);
                await buildList(page, editable, kind, build);

                await placeCaretIn(page, editable, 'two');
                await page.keyboard.press('Tab');

                expect(await hasFocus(editable)).toBe(true);

                await placeCaretIn(page, editable, 'three');
                await page.keyboard.press('Tab');

                expect(await hasFocus(editable)).toBe(true);
                const { blocks } = await readDocument(page);
                expect(outlineOf(blocks[0])).toEqual([
                    { text: 'one', depth: 0 },
                    { text: 'two', depth: 1 },
                    { text: 'three', depth: 1 },
                ]);
            });

            test('nests the third item under the second on a second Tab', async ({ mount, page }) => {
                const component = await mount(<ListTabFrame />);
                const editable = component.locator(EDITABLE);
                await buildList(page, editable, kind, build);
                await placeCaretIn(page, editable, 'two');
                await page.keyboard.press('Tab');
                await placeCaretIn(page, editable, 'three');
                await page.keyboard.press('Tab');

                await page.keyboard.press('Tab');

                expect(await hasFocus(editable)).toBe(true);
                const { blocks } = await readDocument(page);
                expect(outlineOf(blocks[0])).toEqual([
                    { text: 'one', depth: 0 },
                    { text: 'two', depth: 1 },
                    { text: 'three', depth: 2 },
                ]);
            });

            test('keeps focus in the editor on Shift-Tab on a first top-level item', async ({ mount, page }) => {
                const component = await mount(<ListTabFrame />);
                const editable = component.locator(EDITABLE);
                await buildList(page, editable, kind, build);
                await placeCaretIn(page, editable, 'one');

                await page.keyboard.press('Shift+Tab');

                expect(await hasFocus(editable)).toBe(true);
            });
        });
    }
}

for (const build of BUILDS) {
    test(`writes the nested check items with their indent when built with ${build}`, async ({ mount, page }) => {
        const component = await mount(<ListTabFrame />);
        const editable = component.locator(EDITABLE);
        await buildList(page, editable, LIST_KINDS[0], build);
        await placeCaretIn(page, editable, 'two');
        await page.keyboard.press('Tab');
        await placeCaretIn(page, editable, 'three');
        await page.keyboard.press('Tab');

        const result = await readLegacy(page);

        expect(result.outcome).toBe('exact');
        expect(result).toMatchObject({
            value: [
                { type: 'checkbox-item' },
                { type: 'checkbox-item', indent: 1 },
                { type: 'checkbox-item', indent: 1 },
            ],
        });
    });
}

for (const build of BUILDS) {
    test(`writes check items nested two deep with indent 1 and 2 when built with ${build}`, async ({ mount, page }) => {
        const component = await mount(<ListTabFrame />);
        const editable = component.locator(EDITABLE);
        await buildList(page, editable, LIST_KINDS[0], build);
        await placeCaretIn(page, editable, 'two');
        await page.keyboard.press('Tab');
        await placeCaretIn(page, editable, 'three');
        await page.keyboard.press('Tab');
        await page.keyboard.press('Tab');

        const result = await readLegacy(page);

        expect(result.outcome).toBe('exact');
        expect(result.value[0]).not.toHaveProperty('indent');
        expect(result).toMatchObject({
            value: [
                { type: 'checkbox-item' },
                { type: 'checkbox-item', indent: 1 },
                { type: 'checkbox-item', indent: 2 },
            ],
        });
    });
}
