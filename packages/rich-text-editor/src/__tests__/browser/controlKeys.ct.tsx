/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Locator, type Page } from '@playwright/test';

import { type RteDocument } from '../../index';

import { EditorWithMentions } from './editorWithMentions';

// Tab and Enter pressed on a control inside the text belong to the control; other keys still reach the editor.

type Caret = { text: string | null; offset: number };

type Outline = { text: string | null; depth: number }[];

const FIRST_ITEM = 'Buy apples';

const SECOND_ITEM = 'Buy pears';

const TEXT_BEFORE_MENTION = 'Say hi to ';

const TEXT_AFTER_MENTION = ' before noon';

const MENTION_LABEL = '@jane';

const PARAGRAPH_WITH_MENTION = `${TEXT_BEFORE_MENTION}${MENTION_LABEL}${TEXT_AFTER_MENTION}`;

const PARAGRAPH_WITHOUT_MENTION = `${TEXT_BEFORE_MENTION}${TEXT_AFTER_MENTION}`;

const ITEMS = [FIRST_ITEM, SECOND_ITEM];

const FLAT_OUTLINE: Outline = ITEMS.map((text) => ({ text, depth: 0 }));

const AFTER_BUTTON_LABEL = 'After the editor';

const EDITABLE = '[contenteditable="true"]';

const CHECK_LIST_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [
        {
            type: 'checkList',
            children: [
                {
                    type: 'checkItem',
                    checked: false,
                    children: [{ type: 'paragraph', children: [{ text: FIRST_ITEM }] }],
                },
                {
                    type: 'checkItem',
                    checked: false,
                    children: [{ type: 'paragraph', children: [{ text: SECOND_ITEM }] }],
                },
            ],
        },
    ],
};

const MENTION_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [
        {
            type: 'paragraph',
            children: [
                { text: TEXT_BEFORE_MENTION },
                { type: 'mention', id: 'jane', username: 'jane', name: 'Jane Doe' },
                { text: TEXT_AFTER_MENTION },
            ],
        },
    ],
};

/** WebKit on macOS only reaches check boxes with Alt+Tab. */
const tabToControlKey = (browserName: string): 'Tab' | 'Alt+Tab' => {
    if (browserName === 'webkit' && process.platform === 'darwin') {
        return 'Alt+Tab';
    }

    return 'Tab';
};

const readCaret = (page: Page): Promise<Caret> =>
    page.evaluate(() => {
        const selection = window.getSelection();
        return { text: selection?.anchorNode?.textContent ?? null, offset: selection?.anchorOffset ?? 0 };
    });

/** Lets the editor react to what just happened, so an unchanged document is not only one read too early. */
const waitTwoFrames = (page: Page): Promise<void> =>
    page.evaluate(
        () =>
            new Promise<void>((resolve) => {
                requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
            }),
    );

/** Clicks halfway into a text and waits until the editor has taken the caret there. */
const placeCaretMidway = async (page: Page, editable: Locator, text: string): Promise<void> => {
    const offset = Math.floor(text.length / 2);
    const point = await editable.getByText(text).evaluate((node, at) => {
        const range = document.createRange();
        range.setStart(node.firstChild as Text, at);
        const rect = range.getBoundingClientRect();
        return { x: rect.left, y: rect.top + rect.height / 2 };
    }, offset);
    await page.mouse.click(point.x, point.y);
    await expect.poll(() => readCaret(page)).toEqual({ text, offset });
    await waitTwoFrames(page);
};

/** The list items in document order, each with its own text and how deep it is nested. */
const outlineOf = (editable: Locator): Promise<Outline> =>
    editable.locator('li').evaluateAll((items) =>
        items.map((item) => {
            let depth = -1;
            for (let element: Element | null = item; element !== null; element = element.parentElement) {
                if (element.matches('ul')) {
                    depth += 1;
                }
            }

            return { text: item.querySelector('p')?.textContent ?? null, depth };
        }),
    );

const paragraphTexts = (editable: Locator): Promise<string[]> => editable.locator('p').allTextContents();

test('Tab moves from check box to check box and then out of the editor', async ({ mount, page, browserName }) => {
    const component = await mount(
        <div>
            <EditorWithMentions value={CHECK_LIST_DOCUMENT} />
            <button type="button">{AFTER_BUTTON_LABEL}</button>
        </div>,
    );
    const editable = component.locator(EDITABLE);
    const checkboxes = editable.getByRole('checkbox');
    const tabKey = tabToControlKey(browserName);
    await placeCaretMidway(page, editable, FIRST_ITEM);
    await checkboxes.first().focus();

    await page.keyboard.press(tabKey);
    await waitTwoFrames(page);

    await expect(checkboxes.nth(1)).toBeFocused();

    await page.keyboard.press(tabKey);
    await waitTwoFrames(page);

    await expect(component.getByRole('button', { name: AFTER_BUTTON_LABEL })).toBeFocused();
    expect(await outlineOf(editable)).toEqual(FLAT_OUTLINE);
    expect(await paragraphTexts(editable)).toEqual(ITEMS);
});

for (const key of ['Tab', 'Shift+Tab']) {
    test(`${key} on the second check box leaves the list as it was`, async ({ mount, page }) => {
        const component = await mount(<EditorWithMentions value={CHECK_LIST_DOCUMENT} />);
        const editable = component.locator(EDITABLE);
        await placeCaretMidway(page, editable, SECOND_ITEM);
        await editable.getByRole('checkbox').nth(1).focus();

        await page.keyboard.press(key);
        await waitTwoFrames(page);

        expect(await outlineOf(editable)).toEqual(FLAT_OUTLINE);
        expect(await paragraphTexts(editable)).toEqual(ITEMS);
    });
}

test('Enter on a check box leaves the texts and the focus as they were', async ({ mount, page }) => {
    const component = await mount(<EditorWithMentions value={CHECK_LIST_DOCUMENT} />);
    const editable = component.locator(EDITABLE);
    const checkbox = editable.getByRole('checkbox').first();
    await placeCaretMidway(page, editable, FIRST_ITEM);
    await checkbox.focus();

    await page.keyboard.press('Enter');
    await waitTwoFrames(page);

    expect(await paragraphTexts(editable)).toEqual(ITEMS);
    await expect(checkbox).toBeFocused();
});

test('Enter on a mention link leaves the paragraph unsplit and the focus on the link', async ({
    mount,
    page,
    browserName,
}) => {
    // There the key goes to the text, where Enter splits the paragraph as it should.
    test.skip(browserName === 'webkit', 'WebKit does not focus a link inside editable text');
    const component = await mount(<EditorWithMentions value={MENTION_DOCUMENT} />);
    const editable = component.locator(EDITABLE);
    const link = editable.getByRole('link', { name: MENTION_LABEL });
    await placeCaretMidway(page, editable, TEXT_BEFORE_MENTION);
    await link.focus();

    await page.keyboard.press('Enter');
    await waitTwoFrames(page);

    expect(await paragraphTexts(editable)).toEqual([PARAGRAPH_WITH_MENTION]);
    await expect(link).toBeFocused();
});

test('Space on a check box ticks it and leaves the texts as they were', async ({ mount, page }) => {
    const component = await mount(<EditorWithMentions value={CHECK_LIST_DOCUMENT} />);
    const editable = component.locator(EDITABLE);
    const checkboxes = editable.getByRole('checkbox');
    await placeCaretMidway(page, editable, FIRST_ITEM);
    await checkboxes.first().focus();

    await page.keyboard.press('Space');
    await waitTwoFrames(page);

    await expect(checkboxes.first()).toBeChecked();
    await expect(checkboxes.nth(1)).not.toBeChecked();
    expect(await paragraphTexts(editable)).toEqual(ITEMS);
});

test('Backspace after a click on a mention removes the mention', async ({ mount, page }) => {
    const component = await mount(<EditorWithMentions value={MENTION_DOCUMENT} />);
    const editable = component.locator(EDITABLE);
    await editable.getByRole('link', { name: MENTION_LABEL }).click();
    await waitTwoFrames(page);

    await page.keyboard.press('Backspace');
    await waitTwoFrames(page);

    expect(await paragraphTexts(editable)).toEqual([PARAGRAPH_WITHOUT_MENTION]);
});

test('undo on a check box takes its tick back', async ({ mount, page }) => {
    const component = await mount(<EditorWithMentions value={CHECK_LIST_DOCUMENT} />);
    const editable = component.locator(EDITABLE);
    const checkbox = editable.getByRole('checkbox').first();
    await placeCaretMidway(page, editable, FIRST_ITEM);
    await checkbox.focus();
    await page.keyboard.press('Space');
    await expect(checkbox).toBeChecked();

    await page.keyboard.press('ControlOrMeta+z');
    await waitTwoFrames(page);

    await expect(checkbox).not.toBeChecked();
    await expect(checkbox).toBeFocused();
});
