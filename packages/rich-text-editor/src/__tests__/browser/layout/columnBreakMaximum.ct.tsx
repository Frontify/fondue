/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Page } from '@playwright/test';

import { type RteBlock } from '../../../index';
import { toLegacyRichText } from '../../../legacy/toLegacyRichText';

import { ColumnBreakMaximumFrame, type ColumnBreakMaximumDocument } from './ColumnBreakMaximumFrame';

// A column break past `columns - 1` starts no column, so the button, the `/` entry and the shortcut leave it out, as in the legacy editor.

const BUTTON_NAME = 'Column break';
const MAXIMUM_REACHED = 'Already at the maximum number of columns';
const NEXT_TO_BREAK = 'There is already a column break here';
const INSERT_HOTKEY = 'Control+Shift+Enter';
const COLUMN_BREAK = '[data-column-break]';
const COLUMNS_PROPERTY = '--rte-columns';
const UNDO_HOTKEY = 'ControlOrMeta+z';
const COMMAND_QUERY = '/column';
const SELECT_LINE_HOTKEY = 'Shift+Home';
const SELECT_ALL_HOTKEY = 'ControlOrMeta+a';
const SELECTED_NODE_CLASS = /ProseMirror-selectednode/;
const TYPED_WORD = 'word';

// The first paragraph, not the editable's centre: in WebKit a click there on an empty multi-column editable lands on the page.
const FIRST_PARAGRAPH = 'p';

const DOCUMENT_ID = 'document';
const COLUMN_BREAK_TYPE = 'columnBreak';
const ENTER_KEY = 'Enter';
const LEFT_KEY = 'ArrowLeft';
const RIGHT_KEY = 'ArrowRight';
const CARET_OFFSET_IN_FIRST = 2;
const LOST_BLOCK = 'lost-block';
const BREAK_AFTER_COLUMN = 'breakAfterColumn';
const BULLET_LIST_TYPE = 'bulletList';
const FIRST = 'First';
const SECOND = 'Second';
const THIRD = 'Third';
const TYPED_CHARACTER = 'x';
const FIRST_WITH_TYPED_CHARACTER = `${FIRST.slice(0, CARET_OFFSET_IN_FIRST)}${TYPED_CHARACTER}${FIRST.slice(CARET_OFFSET_IN_FIRST)}`;

const paragraph = (text: string): RteBlock => ({ type: 'paragraph', children: [{ text }] });

const TWO_PARAGRAPHS: ColumnBreakMaximumDocument = {
    version: 1,
    blocks: [paragraph(FIRST), paragraph(SECOND)],
};

const BREAK_AT_END: ColumnBreakMaximumDocument = {
    version: 1,
    blocks: [paragraph(FIRST), paragraph(SECOND), { type: COLUMN_BREAK_TYPE }],
};

const EMPTY_THEN_PARAGRAPH: ColumnBreakMaximumDocument = {
    version: 1,
    blocks: [paragraph(''), paragraph(SECOND)],
};

const BREAK_AFTER_FIRST: ColumnBreakMaximumDocument = {
    version: 1,
    blocks: [paragraph(FIRST), { type: COLUMN_BREAK_TYPE }, paragraph(SECOND)],
};

const BREAK_AFTER_FIRST_OF_THREE: ColumnBreakMaximumDocument = {
    version: 1,
    blocks: [paragraph(FIRST), { type: COLUMN_BREAK_TYPE }, paragraph(SECOND), paragraph(THIRD)],
};

const BREAK_AFTER_EMPTY: ColumnBreakMaximumDocument = {
    version: 1,
    blocks: [paragraph(''), { type: COLUMN_BREAK_TYPE }, paragraph(SECOND)],
};

const itemOf = (text: string) => ({ type: 'listItem', children: [paragraph(text)] });

const bulletListOf = (...texts: string[]): RteBlock =>
    ({ type: BULLET_LIST_TYPE, children: texts.map((text) => itemOf(text)) }) as RteBlock;

const THREE_ITEM_LIST: ColumnBreakMaximumDocument = {
    version: 1,
    blocks: [bulletListOf(FIRST, SECOND, THIRD)],
};

const EMPTY_BETWEEN_PARAGRAPHS: ColumnBreakMaximumDocument = {
    version: 1,
    blocks: [paragraph(FIRST), paragraph(''), paragraph(SECOND)],
};

type CaretPosition = { paragraph: string | null; offset: number };

const readCaret = (paragraphSelector: string): CaretPosition => {
    const selection = window.getSelection();

    if (!selection || !selection.isCollapsed || !selection.anchorNode) {
        return { paragraph: null, offset: -1 };
    }

    const paragraphElement = selection.anchorNode.parentElement?.closest(paragraphSelector);

    return { paragraph: paragraphElement?.textContent ?? null, offset: selection.anchorOffset };
};

// The browser reports a caret move to the editor only after the move, by the next frame at the latest.
const waitForEditorToReadCaret = async (page: Page): Promise<void> => {
    await page.evaluate(
        () =>
            new Promise<void>((resolve) => {
                requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
            }),
    );
};

const expectCaretAt = async (page: Page, paragraphText: string, offset: number): Promise<void> => {
    await expect.poll(() => page.evaluate(readCaret, FIRST_PARAGRAPH)).toEqual({ paragraph: paragraphText, offset });

    await waitForEditorToReadCaret(page);
};

// Arrow keys rather than Home: on macOS WebKit Home scrolls instead of moving the caret.
const placeCaretInFirst = async (page: Page, offset: number): Promise<void> => {
    await page.getByRole('textbox').locator(FIRST_PARAGRAPH).first().click();

    for (let step = 0; step < FIRST.length; step++) {
        await page.keyboard.press(LEFT_KEY);
    }

    for (let step = 0; step < offset; step++) {
        await page.keyboard.press(RIGHT_KEY);
    }

    await expectCaretAt(page, FIRST, offset);
};

// Arrow keys rather than End: on macOS WebKit End scrolls instead of moving the caret.
const placeCaretAtEndOfSecond = async (page: Page): Promise<void> => {
    await page.getByRole('textbox').locator(FIRST_PARAGRAPH).last().click();

    for (let step = 0; step < SECOND.length; step++) {
        await page.keyboard.press(RIGHT_KEY);
    }

    await expectCaretAt(page, SECOND, SECOND.length);
};

const readDocument = async (page: Page): Promise<ColumnBreakMaximumDocument> => {
    const json = await page.getByTestId(DOCUMENT_ID).textContent();

    return JSON.parse(json ?? '') as ColumnBreakMaximumDocument;
};

const expectKeyLeavesDocument = async (page: Page, key: string): Promise<void> => {
    const documentBefore = await readDocument(page);

    await page.keyboard.press(key);
    await waitForEditorToReadCaret(page);

    expect(await readDocument(page)).toEqual(documentBefore);
};

const blockTypesOf = (document: ColumnBreakMaximumDocument): string[] => document.blocks.map((block) => block.type);

const expectBreakDirectlyAfterFirst = async (page: Page): Promise<void> => {
    await expect(page.locator(COLUMN_BREAK)).toHaveCount(1);
    await expect
        .poll(async () => blockTypesOf(await readDocument(page)))
        .toEqual(['paragraph', COLUMN_BREAK_TYPE, 'paragraph']);

    const document = await readDocument(page);
    const result = toLegacyRichText(document, { columns: 2 });
    const codes = result.diagnostics.map((diagnostic) => diagnostic.code);

    expect(codes).not.toContain(LOST_BLOCK);

    if (result.outcome === 'not-reversible') {
        throw new Error('The document has no legacy tree');
    }

    expect(result.value[0]).toHaveProperty(BREAK_AFTER_COLUMN);
};

test.describe('with one column', () => {
    test('the button is disabled and says why', async ({ mount }) => {
        const component = await mount(<ColumnBreakMaximumFrame columns={1} />);
        const button = component.getByRole('button', { name: BUTTON_NAME });

        await expect(button).toBeDisabled();
        await expect(button).toHaveAccessibleDescription(MAXIMUM_REACHED);
    });

    test('hovering the disabled button shows why in a tooltip', async ({ mount, page }) => {
        const component = await mount(<ColumnBreakMaximumFrame columns={1} />);
        // Forced: the hover lands on the disabled button's box, which Playwright otherwise waits to be enabled.
        await component.getByRole('button', { name: BUTTON_NAME }).hover({ force: true });

        await expect(page.getByRole('tooltip')).toHaveText(MAXIMUM_REACHED);
    });

    test('the slash menu has no column break entry', async ({ mount, page }) => {
        await mount(<ColumnBreakMaximumFrame columns={1} />);
        await page.getByRole('textbox').locator(FIRST_PARAGRAPH).first().click();
        await page.keyboard.type(COMMAND_QUERY);

        await expect(page.getByRole('option', { name: BUTTON_NAME })).toHaveCount(0);
    });

    test('the shortcut inserts nothing', async ({ mount, page }) => {
        await mount(<ColumnBreakMaximumFrame columns={1} />);
        await page.getByRole('textbox').locator(FIRST_PARAGRAPH).first().click();
        await expectKeyLeavesDocument(page, INSERT_HOTKEY);

        await expect(page.locator(COLUMN_BREAK)).toHaveCount(0);
    });
});

test.describe('with two columns', () => {
    test('the button inserts one break, then is disabled', async ({ mount, page }) => {
        const component = await mount(<ColumnBreakMaximumFrame columns={2} />);
        const button = component.getByRole('button', { name: BUTTON_NAME });
        await page.getByRole('textbox').locator(FIRST_PARAGRAPH).first().click();

        await expect(button).toBeEnabled();
        await button.click();

        await expect(page.locator(COLUMN_BREAK)).toHaveCount(1);
        await expect(button).toBeDisabled();
        await expect(button).toHaveAccessibleDescription(MAXIMUM_REACHED);
    });

    test('the button is enabled again once the break is undone', async ({ mount, page }) => {
        const component = await mount(<ColumnBreakMaximumFrame columns={2} />);
        const button = component.getByRole('button', { name: BUTTON_NAME });
        await page.getByRole('textbox').locator(FIRST_PARAGRAPH).first().click();
        await button.click();

        await expect(page.locator(COLUMN_BREAK)).toHaveCount(1);
        await expect(button).toBeDisabled();

        await page.keyboard.press(UNDO_HOTKEY);

        await expect(page.locator(COLUMN_BREAK)).toHaveCount(0);
        await expect(button).toBeEnabled();
    });

    test('the slash menu has a column break entry while one more fits', async ({ mount, page }) => {
        await mount(<ColumnBreakMaximumFrame columns={2} />);
        await page.getByRole('textbox').locator(FIRST_PARAGRAPH).first().click();
        await page.keyboard.type(COMMAND_QUERY);

        await expect(page.getByRole('option', { name: BUTTON_NAME })).toHaveCount(1);
    });

    test('the slash menu has no column break entry once the break is in', async ({ mount, page }) => {
        const component = await mount(<ColumnBreakMaximumFrame columns={2} />);
        await page.getByRole('textbox').locator(FIRST_PARAGRAPH).first().click();
        await page.keyboard.type('a');
        await page.keyboard.press('Enter');
        await page.keyboard.press('ArrowUp');
        await component.getByRole('button', { name: BUTTON_NAME }).click();

        await expect(page.locator(COLUMN_BREAK)).toHaveCount(1);

        await page.keyboard.type(COMMAND_QUERY);

        await expect(page.getByRole('option', { name: BUTTON_NAME })).toHaveCount(0);
    });

    test('the shortcut inserts a break, then nothing more', async ({ mount, page }) => {
        await mount(<ColumnBreakMaximumFrame columns={2} />);
        await page.getByRole('textbox').locator(FIRST_PARAGRAPH).first().click();
        await page.keyboard.press(INSERT_HOTKEY);

        await expect(page.locator(COLUMN_BREAK)).toHaveCount(1);

        await page.keyboard.press(INSERT_HOTKEY);

        await expect(page.locator(COLUMN_BREAK)).toHaveCount(1);
    });
});

test.describe('in the floating toolbar', () => {
    test('with two columns the button is enabled', async ({ mount, page }) => {
        await mount(<ColumnBreakMaximumFrame columns={2} toolbarPlacement="floating" />);
        await page.getByRole('textbox').locator(FIRST_PARAGRAPH).first().click();
        await page.keyboard.type(TYPED_WORD);
        await page.keyboard.press(SELECT_LINE_HOTKEY);
        const button = page.getByRole('toolbar').getByRole('button', { name: BUTTON_NAME });

        await expect(button).toBeVisible();
        await expect(button).toBeEnabled();
    });

    test('with one column the button is disabled and says why', async ({ mount, page }) => {
        await mount(<ColumnBreakMaximumFrame columns={1} toolbarPlacement="floating" />);
        await page.getByRole('textbox').locator(FIRST_PARAGRAPH).first().click();
        await page.keyboard.type(TYPED_WORD);
        await page.keyboard.press(SELECT_LINE_HOTKEY);
        const button = page.getByRole('toolbar').getByRole('button', { name: BUTTON_NAME });

        await expect(button).toBeVisible();
        await expect(button).toBeDisabled();
        await expect(button).toHaveAccessibleDescription(MAXIMUM_REACHED);
    });

    test('a click inserts one column break and undo takes it back', async ({ mount, page }) => {
        await mount(<ColumnBreakMaximumFrame columns={2} toolbarPlacement="floating" />);
        await page.getByRole('textbox').locator(FIRST_PARAGRAPH).first().click();
        await page.keyboard.type(TYPED_WORD);
        await page.keyboard.press(SELECT_LINE_HOTKEY);
        await page.getByRole('toolbar').getByRole('button', { name: BUTTON_NAME }).click();

        await expect(page.locator(COLUMN_BREAK)).toHaveCount(1);
        await expect(page.getByRole('textbox')).toContainText(TYPED_WORD);

        await page.keyboard.press(UNDO_HOTKEY);

        await expect(page.locator(COLUMN_BREAK)).toHaveCount(0);
        await expect(page.getByRole('textbox')).toContainText(TYPED_WORD);
    });
});

test.describe('with the caret at the start of the first paragraph', () => {
    test.beforeEach(async ({ mount, page }) => {
        await mount(<ColumnBreakMaximumFrame columns={2} value={TWO_PARAGRAPHS} />);
        await placeCaretInFirst(page, 0);
    });

    test('the shortcut puts the break after the first paragraph', async ({ page }) => {
        await page.keyboard.press(INSERT_HOTKEY);

        await expectBreakDirectlyAfterFirst(page);
    });

    test('the button puts the break after the first paragraph', async ({ page }) => {
        await page.getByRole('button', { name: BUTTON_NAME }).click();

        await expectBreakDirectlyAfterFirst(page);
    });
});

test('the slash entry in an empty first paragraph puts the break after it', async ({ mount, page }) => {
    await mount(<ColumnBreakMaximumFrame columns={2} value={EMPTY_THEN_PARAGRAPH} />);
    await page.getByRole('textbox').locator(FIRST_PARAGRAPH).first().click();
    await page.keyboard.type(COMMAND_QUERY);
    await page.keyboard.press('Enter');

    await expectBreakDirectlyAfterFirst(page);
});

test('the shortcut in the middle item of a bulleted list splits the list', async ({ mount, page }) => {
    await mount(<ColumnBreakMaximumFrame columns={2} value={THREE_ITEM_LIST} />);
    await page.getByRole('textbox').getByText(SECOND).click();
    await waitForEditorToReadCaret(page);
    await page.keyboard.press(INSERT_HOTKEY);

    await expect(page.locator(COLUMN_BREAK)).toHaveCount(1);
    await expect
        .poll(() => readDocument(page))
        .toEqual({
            version: 1,
            blocks: [bulletListOf(FIRST, SECOND), { type: COLUMN_BREAK_TYPE }, bulletListOf(THIRD)],
        });
});

test('the slash entry in an empty paragraph between two paragraphs leaves no blank paragraph', async ({
    mount,
    page,
}) => {
    await mount(<ColumnBreakMaximumFrame columns={2} value={EMPTY_BETWEEN_PARAGRAPHS} />);
    await page.getByRole('textbox').locator(FIRST_PARAGRAPH).nth(1).click();
    await waitForEditorToReadCaret(page);
    await page.keyboard.type(COMMAND_QUERY);
    await page.keyboard.press(ENTER_KEY);

    await expectBreakDirectlyAfterFirst(page);
    await expect.poll(() => readDocument(page)).toEqual(BREAK_AFTER_FIRST);
});

test('a button pressed from the keyboard inserts the break and returns the caret to the paragraph', async ({
    mount,
    page,
}) => {
    await mount(<ColumnBreakMaximumFrame columns={2} value={TWO_PARAGRAPHS} />);
    await placeCaretInFirst(page, CARET_OFFSET_IN_FIRST);
    await page.getByRole('button', { name: BUTTON_NAME }).focus();
    await page.keyboard.press(ENTER_KEY);
    await page.keyboard.type(TYPED_CHARACTER);

    await expect(page.locator(COLUMN_BREAK)).toHaveCount(1);
    await expect
        .poll(() => readDocument(page))
        .toEqual({
            version: 1,
            blocks: [paragraph(FIRST_WITH_TYPED_CHARACTER), { type: COLUMN_BREAK_TYPE }, paragraph(SECOND)],
        });
});

test('with a break already after the block, the slash menu has no column break entry', async ({ mount, page }) => {
    await mount(<ColumnBreakMaximumFrame columns={3} value={BREAK_AFTER_EMPTY} />);
    await page.getByRole('textbox').locator(FIRST_PARAGRAPH).first().click();
    await page.keyboard.type(COMMAND_QUERY);

    await expect(page.getByRole('option', { name: BUTTON_NAME })).toHaveCount(0);
});

test('a caret in the middle of a paragraph does not split it', async ({ mount, page }) => {
    await mount(<ColumnBreakMaximumFrame columns={2} value={TWO_PARAGRAPHS} />);
    await placeCaretInFirst(page, CARET_OFFSET_IN_FIRST);
    await page.keyboard.press(INSERT_HOTKEY);

    await expectBreakDirectlyAfterFirst(page);

    await expect.poll(() => readDocument(page)).toEqual(BREAK_AFTER_FIRST);
});

test('with a break already after the block, the button is disabled and the shortcut adds nothing', async ({
    mount,
    page,
}) => {
    const component = await mount(<ColumnBreakMaximumFrame columns={3} value={BREAK_AFTER_FIRST} />);
    const button = component.getByRole('button', { name: BUTTON_NAME });
    await page.getByRole('textbox').locator(FIRST_PARAGRAPH).first().click();

    await expect(button).toBeDisabled();

    await expectKeyLeavesDocument(page, INSERT_HOTKEY);

    await expect(page.locator(COLUMN_BREAK)).toHaveCount(1);
});

test('with the break itself selected, the button is disabled and the shortcut adds nothing', async ({
    mount,
    page,
}) => {
    const component = await mount(<ColumnBreakMaximumFrame columns={3} value={BREAK_AFTER_FIRST} />);
    const button = component.getByRole('button', { name: BUTTON_NAME });
    await page.locator(COLUMN_BREAK).click();

    await expect(page.locator(COLUMN_BREAK)).toHaveClass(SELECTED_NODE_CLASS);
    await expect(button).toBeDisabled();

    await expectKeyLeavesDocument(page, INSERT_HOTKEY);

    await expect(page.locator(COLUMN_BREAK)).toHaveCount(1);
});

test('with everything selected after a break, the shortcut adds no second break', async ({ mount, page }) => {
    await mount(<ColumnBreakMaximumFrame columns={3} value={BREAK_AT_END} />);
    await page.getByRole('textbox').getByText(SECOND).click();
    await page.keyboard.press(SELECT_ALL_HOTKEY);
    await expectKeyLeavesDocument(page, INSERT_HOTKEY);

    await expect(page.locator(COLUMN_BREAK)).toHaveCount(1);

    await expect
        .poll(async () => {
            const result = toLegacyRichText(await readDocument(page), { columns: 3 });

            return result.diagnostics.map((diagnostic) => diagnostic.code);
        })
        .not.toContain(LOST_BLOCK);
});

test('with the caret at the end of the last paragraph, typing goes into a new paragraph after the break', async ({
    mount,
    page,
}) => {
    await mount(<ColumnBreakMaximumFrame columns={2} value={TWO_PARAGRAPHS} />);
    await placeCaretAtEndOfSecond(page);
    await page.keyboard.press(INSERT_HOTKEY);
    await page.keyboard.type(TYPED_CHARACTER);

    await expect(page.locator(COLUMN_BREAK)).toHaveCount(1);
    await expect
        .poll(() => readDocument(page))
        .toEqual({
            version: 1,
            blocks: [paragraph(FIRST), paragraph(SECOND), { type: COLUMN_BREAK_TYPE }, paragraph(TYPED_CHARACTER)],
        });

    const result = toLegacyRichText(await readDocument(page), { columns: 2 });
    const codes = result.diagnostics.map((diagnostic) => diagnostic.code);

    expect(codes).not.toContain(LOST_BLOCK);
});

test('one undo takes back a break inserted at the end of the document and returns the caret', async ({
    mount,
    page,
}) => {
    await mount(<ColumnBreakMaximumFrame columns={2} value={TWO_PARAGRAPHS} />);
    await placeCaretAtEndOfSecond(page);
    await page.keyboard.press(INSERT_HOTKEY);

    await expect(page.locator(COLUMN_BREAK)).toHaveCount(1);
    await expect(page.getByRole('textbox').locator(FIRST_PARAGRAPH)).toHaveCount(3);

    await page.keyboard.press(UNDO_HOTKEY);

    await expect(page.locator(COLUMN_BREAK)).toHaveCount(0);
    await expectCaretAt(page, SECOND, SECOND.length);
    await expect.poll(() => readDocument(page)).toEqual(TWO_PARAGRAPHS);
});

test('with a block after the break, Enter adds its paragraph before the break', async ({ mount, page }) => {
    await mount(<ColumnBreakMaximumFrame columns={2} value={TWO_PARAGRAPHS} />);
    await placeCaretInFirst(page, FIRST.length);
    await page.keyboard.press(INSERT_HOTKEY);
    await page.keyboard.press(ENTER_KEY);
    await page.keyboard.type(TYPED_CHARACTER);

    await expect(page.locator(COLUMN_BREAK)).toHaveCount(1);
    await expect
        .poll(() => readDocument(page))
        .toEqual({
            version: 1,
            blocks: [paragraph(FIRST), paragraph(TYPED_CHARACTER), { type: COLUMN_BREAK_TYPE }, paragraph(SECOND)],
        });
});

test('with a break already after the block, the button stays disabled after the shortcut', async ({ mount, page }) => {
    const component = await mount(<ColumnBreakMaximumFrame columns={3} value={BREAK_AFTER_FIRST} />);
    const button = component.getByRole('button', { name: BUTTON_NAME });
    await page.getByRole('textbox').locator(FIRST_PARAGRAPH).first().click();
    await page.keyboard.press(INSERT_HOTKEY);

    await expect(page.locator(COLUMN_BREAK)).toHaveCount(1);
    await expect(button).toBeDisabled();
});

test('with a break right after the block, the disabled button says one is already here', async ({ mount, page }) => {
    const component = await mount(<ColumnBreakMaximumFrame columns={3} value={BREAK_AFTER_FIRST} />);
    const button = component.getByRole('button', { name: BUTTON_NAME });
    await page.getByRole('textbox').locator(FIRST_PARAGRAPH).first().click();

    await expect(button).toBeDisabled();
    await expect(button).toHaveAccessibleDescription(NEXT_TO_BREAK);

    // Forced: the hover lands on the disabled button's box, which Playwright otherwise waits to be enabled.
    await button.hover({ force: true });

    await expect(page.getByRole('tooltip')).toHaveText(NEXT_TO_BREAK);
});

// Each test waits for the first list to show: Playwright drops an `update` sent before the mounted component has rendered.
test.describe('with a new plugin list under the same ids', () => {
    test('the shortcut inserts a break once the columns go from 1 to 2', async ({ mount, page }) => {
        const component = await mount(<ColumnBreakMaximumFrame columns={1} value={TWO_PARAGRAPHS} />);
        const button = component.getByRole('button', { name: BUTTON_NAME });
        await expect(button).toBeDisabled();
        await component.update(<ColumnBreakMaximumFrame columns={2} value={TWO_PARAGRAPHS} />);

        await expect(button).toBeEnabled();

        await placeCaretInFirst(page, 0);
        await page.keyboard.press(INSERT_HOTKEY);

        await expect(page.locator(COLUMN_BREAK)).toHaveCount(1);
    });

    test('the shortcut in the floating toolbar layout inserts a break once the columns go from 1 to 2', async ({
        mount,
        page,
    }) => {
        const component = await mount(
            <ColumnBreakMaximumFrame columns={1} toolbarPlacement="floating" value={TWO_PARAGRAPHS} />,
        );
        const editable = page.getByRole('textbox');
        await expect(editable).toHaveCSS(COLUMNS_PROPERTY, '1');
        await component.update(
            <ColumnBreakMaximumFrame columns={2} toolbarPlacement="floating" value={TWO_PARAGRAPHS} />,
        );

        await expect(editable).toHaveCSS(COLUMNS_PROPERTY, '2');

        await placeCaretInFirst(page, 0);
        await page.keyboard.press(INSERT_HOTKEY);

        await expect(page.locator(COLUMN_BREAK)).toHaveCount(1);
    });

    test('the shortcut leaves the document unchanged once the columns go from 3 to 2', async ({ mount, page }) => {
        const component = await mount(<ColumnBreakMaximumFrame columns={3} value={BREAK_AFTER_FIRST_OF_THREE} />);
        const button = component.getByRole('button', { name: BUTTON_NAME });
        await expect(page.locator(COLUMN_BREAK)).toHaveCount(1);
        await component.update(<ColumnBreakMaximumFrame columns={2} value={BREAK_AFTER_FIRST_OF_THREE} />);

        await expect(button).toHaveAccessibleDescription(MAXIMUM_REACHED);

        await page.getByRole('textbox').getByText(THIRD).click();
        await expectKeyLeavesDocument(page, INSERT_HOTKEY);

        await expect(page.locator(COLUMN_BREAK)).toHaveCount(1);
    });
});
