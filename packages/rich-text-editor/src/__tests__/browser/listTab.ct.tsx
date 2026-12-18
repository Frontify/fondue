/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Locator, type Page } from '@playwright/test';

import { type RteBlock, type LegacyRichTextTree, type RteDocument, type ToLegacyRichTextResult } from '../../index';

import { ListTabFrame } from './ListTabFrame';

// A host's lists keep focus in the editor on Tab and Shift-Tab, however the list was built.

type ListKind = { type: 'bulletList' | 'checkList'; button: string };

type Build = 'one toggle per line' | 'one toggle for all lines';

type Outline = { text: string; depth: number }[];

const CHECK_LIST: ListKind = { type: 'checkList', button: 'To-do list' };

const BULLET_LIST: ListKind = { type: 'bulletList', button: 'Bulleted list' };

const LIST_KINDS: ListKind[] = [CHECK_LIST, BULLET_LIST];

const BUILDS: Build[] = ['one toggle per line', 'one toggle for all lines'];

const LINES = ['one', 'two', 'three'];

const DOCUMENT_TEST_ID = 'list-tab-document';

const LEGACY_TEST_ID = 'list-tab-legacy';

const EDITABLE = '[contenteditable="true"]';

const readDocument = async (page: Page): Promise<RteDocument> => {
    const json = await page.getByTestId(DOCUMENT_TEST_ID).textContent();
    return JSON.parse(json ?? '') as RteDocument;
};

/** The legacy tree the editor's document writes to, failing the spec when the write is not exact. */
const readExactLegacy = async (page: Page): Promise<LegacyRichTextTree> => {
    const json = await page.getByTestId(LEGACY_TEST_ID).textContent();
    const result = JSON.parse(json ?? '') as ToLegacyRichTextResult;
    if (result.outcome !== 'exact') {
        throw new Error(`Expected an exact legacy write, got "${result.outcome}".`);
    }

    return result.value;
};

/** The items of a list in document order, each with how deep it is nested. */
const outlineOf = (block: RteBlock | undefined, depth = 0): Outline => {
    if (block === undefined || (block.type !== 'bulletList' && block.type !== 'checkList')) {
        return [];
    }
    const outline: Outline = [];
    for (const item of block.children) {
        const [first, ...rest] = item.children;
        let text = '';
        if (first?.type === 'paragraph') {
            text = first.children.map((child) => ('text' in child ? child.text : '')).join('');
        }

        outline.push({ text, depth });
        for (const nested of rest) {
            outline.push(...outlineOf(nested, depth + 1));
        }
    }
    return outline;
};

const typeLines = async (page: Page, editable: Locator): Promise<void> => {
    await editable.click();
    for (const [index, line] of LINES.entries()) {
        if (index > 0) {
            await page.keyboard.press('Enter');
        }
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
        await buildList(page, editable, CHECK_LIST, build);
        await placeCaretIn(page, editable, 'two');
        await page.keyboard.press('Tab');
        await placeCaretIn(page, editable, 'three');
        await page.keyboard.press('Tab');

        const legacy = await readExactLegacy(page);

        expect(legacy).toMatchObject([
            { type: 'checkbox-item' },
            { type: 'checkbox-item', indent: 1 },
            { type: 'checkbox-item', indent: 1 },
        ]);
    });
}

for (const build of BUILDS) {
    test(`writes check items nested two deep with indent 1 and 2 when built with ${build}`, async ({ mount, page }) => {
        const component = await mount(<ListTabFrame />);
        const editable = component.locator(EDITABLE);
        await buildList(page, editable, CHECK_LIST, build);
        await placeCaretIn(page, editable, 'two');
        await page.keyboard.press('Tab');
        await placeCaretIn(page, editable, 'three');
        await page.keyboard.press('Tab');
        await page.keyboard.press('Tab');

        const legacy = await readExactLegacy(page);

        expect(legacy[0]).not.toHaveProperty('indent');
        expect(legacy).toMatchObject([
            { type: 'checkbox-item' },
            { type: 'checkbox-item', indent: 1 },
            { type: 'checkbox-item', indent: 2 },
        ]);
    });
}

const IMPORTED_LIST_HTML = '<ul data-check-list><li data-checked="true"><p><strong>done</strong></p></li><li data-checked="inProgress"><p>started</p></li></ul>';
const IMPORT_METHODS = ['paste', 'drop'] as const;

for (const method of IMPORT_METHODS) {
    test(`keeps external checklist meaning on ${method} with legacy limits`, async ({ mount, page }) => {
        const component = await mount(<ListTabFrame mode="legacy" />);
        const editable = component.locator(EDITABLE);
        await editable.click();
        await page.keyboard.type('- target');
        const target = editable.getByText('target', { exact: true });
        const caret = await target.evaluate(async (node) => {
            const text = node.firstChild;
            const selection = window.getSelection();
            if (text?.nodeType !== Node.TEXT_NODE || selection === null) {
                throw new Error('The target must have selectable label text');
            }

            const range = document.createRange();
            range.setStart(text, 0);
            range.collapse(true);
            selection.removeAllRanges();
            selection.addRange(range);
            await new Promise<void>((resolve) => {
                requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
            });

            return { offset: selection.anchorOffset, text: selection.anchorNode?.textContent };
        });
        expect(caret).toEqual({ offset: 0, text: 'target' });

        await target.evaluate((node, payload) => {
            const transfer = new DataTransfer();
            transfer.setData('text/html', payload.html);
            let event: Event;
            if (payload.method === 'paste') {
                event = new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: transfer });
            } else {
                const rect = node.getBoundingClientRect();
                event = new DragEvent('drop', {
                    bubbles: true,
                    cancelable: true,
                    dataTransfer: transfer,
                    clientX: rect.left + 1,
                    clientY: rect.top + rect.height / 2,
                });
            }

            node.dispatchEvent(event);
        }, { html: IMPORTED_LIST_HTML, method });

        await expect(page.getByTestId(DOCUMENT_TEST_ID)).toContainText('[~] started');
        const { blocks } = await readDocument(page);
        expect(blocks).toEqual([
            { type: 'checkList', children: [
                { type: 'checkItem', checked: true, children: [
                    { type: 'paragraph', children: [{ text: 'done', bold: true }] },
                ] },
                { type: 'checkItem', checked: false, children: [
                    { type: 'paragraph', children: [{ text: '[~] started' }] },
                ] },
            ] },
            { type: 'bulletList', children: [
                { type: 'listItem', children: [{ type: 'paragraph', children: [{ text: 'target' }] }] },
            ] },
        ]);
        await readExactLegacy(page);
    });
}

test('focuses a blurred editor after a checklist drop places sibling items', async ({ mount, page }) => {
    const component = await mount(<ListTabFrame mode="legacy" />);
    const editable = component.locator(EDITABLE);
    await buildList(page, editable, CHECK_LIST, 'one toggle for all lines');
    await placeCaretIn(page, editable, 'three');
    await page.keyboard.press('Tab');
    await editable.evaluate((node) => node.blur());
    expect(await hasFocus(editable)).toBe(false);

    await editable.getByText('two', { exact: true }).evaluate((node, html) => {
        const transfer = new DataTransfer();
        transfer.setData('text/html', html);
        const rect = node.getBoundingClientRect();
        node.dispatchEvent(new DragEvent('drop', {
            bubbles: true,
            cancelable: true,
            dataTransfer: transfer,
            clientX: rect.right - 1,
            clientY: rect.top + rect.height / 2,
        }));
    }, IMPORTED_LIST_HTML);

    await expect.poll(() => hasFocus(editable)).toBe(true);
    const { blocks } = await readDocument(page);
    expect(outlineOf(blocks[0])).toEqual([
        { text: 'one', depth: 0 },
        { text: 'two', depth: 0 },
        { text: 'three', depth: 1 },
        { text: 'done', depth: 0 },
        { text: '[~] started', depth: 0 },
    ]);
    await readExactLegacy(page);
});
