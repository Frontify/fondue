/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Locator, type Page } from '@playwright/test';

import { HostFocusOutlineFrame } from './HostFocusOutlineFrame';
import { LINK_DESTINATION } from './hostFocusOutlineValues';

// A host focus rule on inputs and buttons that skips `data-show-focus-ring` does not repaint the editor's own controls.

const HOST_OUTLINE_COLOR = 'rgb(255, 0, 0)';
const HOST_OUTLINE_WIDTH = '4px';
const HOST_OUTLINE_OFFSET = '2px';
const HOST_NEGATED_CLASSES = ['a', 'b', 'c', 'd', 'e', 'f'].map((name) => `:not(.${name})`).join('');
const HOST_SKIPPED_CONTROLS = ':not([data-show-focus-ring])';
const HOST_FOCUS_RULE = ['input', 'button']
    .map(
        (tag) =>
            `${tag}${HOST_NEGATED_CLASSES}${HOST_SKIPPED_CONTROLS}:focus-visible { outline: ${HOST_OUTLINE_WIDTH} solid ${HOST_OUTLINE_COLOR}; outline-offset: ${HOST_OUTLINE_OFFSET}; }`,
    )
    .join('\n');

const EDITABLE = '[contenteditable="true"]';
const MENTION_COMBOBOX_NAME = 'Mention someone';
const EMOJI_COMBOBOX_NAME = 'Emoji shortcode';
const EMOJI_BUTTON_NAME = 'Emoji';
const COLOR_BUTTON_NAME = 'Text color';
const COLOR_PRESETS_NAME = 'Suggested colors';
const LINK_BUTTON_NAME = 'Add link';
const LINK_URL_LABEL = 'Link to';
const MENTION_TRIGGER = '@j';
const EMOJI_TRIGGER = ':sm';
const DESTINATION_QUERY = 'b';
const SEARCH_KEY = 'a';
const FOCUS_COLOR_TOKEN = 'var(--color-focus-default)';

/** More than the controls between the opened flyout and the control under test. */
const MAX_TABS = 30;

type Outline = { style: string; width: string; color: string; offset: string };

/** The outline of an input that draws none of its own but a transparent one, which its underline replaces. */
const TRANSPARENT_OUTLINE: Outline = { style: 'solid', width: '2px', color: 'rgba(0, 0, 0, 0)', offset: '0px' };

/** The colour the focus token resolves to on the page. */
const focusColorOf = (page: Page): Promise<string> =>
    page.evaluate((token) => {
        const probe = document.createElement('span');
        probe.style.color = token;
        document.body.append(probe);
        const { color } = getComputedStyle(probe);
        probe.remove();

        return color;
    }, FOCUS_COLOR_TOKEN);

/** Presses Tab until the control has focus, as a keyboard user reaches it. */
const tabTo = async (page: Page, control: Locator): Promise<void> => {
    for (let count = 0; count < MAX_TABS; count++) {
        const reached = await control.evaluate((node) => node === document.activeElement);
        if (reached) {
            return;
        }
        await page.keyboard.press('Tab');
    }

    throw new Error(`${control.toString()} was not reached in ${MAX_TABS} presses of Tab`);
};

/** A control that draws its focus another way: the width and colour of an outline of style none mean nothing. */
const expectNoOutline = async (control: Locator): Promise<void> => {
    await expect(control).toBeFocused();
    await expect(control).toHaveCSS('outline-style', 'none');
    await expect(control).toHaveCSS('outline-offset', '0px');
};

const expectOutline = async (control: Locator, outline: Outline): Promise<void> => {
    await expect(control).toBeFocused();
    await expect(control).toHaveCSS('outline-style', outline.style);
    await expect(control).toHaveCSS('outline-width', outline.width);
    await expect(control).toHaveCSS('outline-color', outline.color);
    await expect(control).toHaveCSS('outline-offset', outline.offset);
};

test.describe('with a host focus outline that skips controls carrying data-show-focus-ring', () => {
    test.beforeEach(async ({ mount, page }) => {
        await mount(<HostFocusOutlineFrame />);
        await page.addStyleTag({ content: HOST_FOCUS_RULE });
    });

    test('keeps the mention query field its own outline', async ({ page }) => {
        await page.locator(EDITABLE).click();
        await page.keyboard.type(MENTION_TRIGGER);

        await expectOutline(page.getByRole('combobox', { name: MENTION_COMBOBOX_NAME }), TRANSPARENT_OUTLINE);
    });

    test('keeps the emoji shortcode field its own outline', async ({ page }) => {
        await page.locator(EDITABLE).click();
        await page.keyboard.type(EMOJI_TRIGGER);

        await expectOutline(page.getByRole('combobox', { name: EMOJI_COMBOBOX_NAME }), TRANSPARENT_OUTLINE);
    });

    test('keeps an emoji in the picker without an outline', async ({ page }) => {
        await page.getByRole('button', { name: EMOJI_BUTTON_NAME, exact: true }).click();
        const cell = page.getByRole('dialog', { name: EMOJI_BUTTON_NAME }).getByRole('button').first();
        // WebKit's Tab leaves the search field for the flyout's edge, past the emoji, so the cell is focused after a key press.
        await page.keyboard.press(SEARCH_KEY);
        await cell.focus();

        await expectNoOutline(cell);
    });

    test('keeps a suggested colour without an outline', async ({ page }) => {
        await page.getByRole('button', { name: COLOR_BUTTON_NAME }).click();
        const preset = page.getByRole('group', { name: COLOR_PRESETS_NAME }).getByRole('button').first();
        await tabTo(page, preset);

        await expectNoOutline(preset);
    });

    test('keeps a found link destination its own outline', async ({ page }) => {
        await page.getByRole('button', { name: LINK_BUTTON_NAME, exact: true }).click();
        await page.getByRole('textbox', { name: LINK_URL_LABEL, exact: true }).fill(DESTINATION_QUERY);
        const destination = page.getByRole('button', { name: LINK_DESTINATION.label });
        await expect(destination).toBeVisible();
        await page.keyboard.press('ArrowDown');

        await expectOutline(destination, {
            style: 'solid',
            width: '2px',
            color: await focusColorOf(page),
            offset: '-2px',
        });
    });
});
