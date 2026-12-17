/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';

import {
    type ClickingIntoTheInputDoesNotSelect,
    type OpeningAnotherRowsActionMenuCommitsWithoutClosing,
} from './TreeRowRenameInput.ct.fixtures';

/**
 * TreeRowRenameInput is internal — exercised through `<Tree.Root>` with a row whose
 * controlled `isRenaming` is set. Commit/cancel flows that need the consumer round-trip
 * live in `TreeRoot.ct.tsx` (via `TestHarness`); these tests pin the input element's
 * own contract.
 */

test.describe('TreeRowRenameInput', () => {
    test('is focused with the full label pre-selected on mount', async ({ mount }) => {
        const component = await mount('TreeRowRenameInput/IsFocusedWithTheFullLabelPreSelected');

        const input = component.getByRole('textbox');
        await expect(input).toBeFocused();
        await expect(input).toHaveValue('Document');
        const selection = await input.evaluate((element: HTMLInputElement) => ({
            start: element.selectionStart,
            end: element.selectionEnd,
        }));
        expect(selection).toEqual({ start: 0, end: 'Document'.length });
    });

    test('the programmatic focus on mount does not show the TextInput focus ring', async ({ mount }) => {
        const component = await mount('TreeRowRenameInput/IsFocusedWithTheFullLabelPreSelected');

        const input = component.getByRole('textbox');
        await expect(input).toBeFocused();
        await expect(input).toHaveAttribute('data-show-focus-ring', 'false');
    });

    test('carries a translated aria-label', async ({ mount }) => {
        const component = await mount('TreeRowRenameInput/IsFocusedWithTheFullLabelPreSelected');
        await expect(component.getByRole('textbox')).toHaveAttribute('aria-label', 'New name');
    });

    test('typing replaces the selected text', async ({ mount }) => {
        const component = await mount('TreeRowRenameInput/IsFocusedWithTheFullLabelPreSelected');

        const input = component.getByRole('textbox');
        await input.pressSequentially('New');
        await expect(input).toHaveValue('New');
    });

    test('clicking into the input does not select or toggle the row', async ({ mount }) => {
        let rowClicks = 0;
        const component = await mount<typeof ClickingIntoTheInputDoesNotSelect>(
            'TreeRowRenameInput/ClickingIntoTheInputDoesNotSelect',
            {
                onClick: () => (rowClicks += 1),
            },
        );

        await component.getByRole('textbox').click();
        expect(rowClicks).toBe(0);
    });

    test("opening another row's action menu commits without closing the menu", async ({ mount, page }) => {
        const renames: string[] = [];
        const component = await mount<typeof OpeningAnotherRowsActionMenuCommitsWithoutClosing>(
            'TreeRowRenameInput/OpeningAnotherRowsActionMenuCommitsWithoutClosing',
            {
                onRename: (newName) => renames.push(newName),
            },
        );

        await component.getByRole('textbox').fill('Renamed');
        await component.getByRole('button', { name: 'Other actions' }).click();
        await expect(page.getByRole('menuitem', { name: 'Edit' })).toBeVisible();

        // Outlast the tree's focus restore, which polls for up to 500ms.
        await page.waitForTimeout(600);
        await expect(page.getByRole('menuitem', { name: 'Edit' })).toBeVisible();
        expect(await page.evaluate(() => Boolean(document.activeElement?.closest('[role="menu"]')))).toBe(true);
        expect(renames).toEqual(['Renamed']);
    });

    test("Tab from the input leaves focus on the row's action", async ({ mount, page, browserName }) => {
        test.skip(browserName === 'webkit', 'WebKit does not move Tab focus to buttons by default');
        const component = await mount('TreeRowRenameInput/TabFromTheInputLeavesFocus');

        await component.getByRole('textbox').press('Tab');

        // Outlast the tree's focus restore, which polls for up to 500ms.
        await page.waitForTimeout(600);
        await expect(component.getByRole('button', { name: 'Document actions' })).toBeFocused();
    });

    test('the row is not draggable while renaming', async ({ mount }) => {
        const component = await mount('TreeRowRenameInput/TheRowIsNotDraggableWhileRenaming');

        await expect(component.getByRole('treeitem', { name: /Other/ })).toHaveAttribute('draggable', 'true');
        await expect(component.locator('[role="treeitem"][draggable="false"]')).toHaveCount(1);
    });
});
