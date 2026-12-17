/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';

import { INDENT_STEP_PX } from '../constants';
import { type TreeChangeState } from '../Tree';

import {
    type ADisabledRowDoesNotFireOnDouble,
    type ADoubleClickFiresOnDoubleClick,
    type ADoubleClickOnAnUnselectedFolder,
    type AddsAndRemovesDragBehaviorWhenReorderableChanges,
    type BubblesClicksFromTheDecoratorToTheRow,
    type ClickingAnUnselectedFolderSelectsItWithoutToggling,
    type ClickingOutsideTheTreeCommitsWithoutStealingFocus,
    type ClickingTheSelectedFolderTogglesItOpen,
    type DoesNotBubbleClicksFromTheActionArea,
    type DoesNotBubbleClicksFromTheDecorator,
    type DoesNotSelectOrExpandAFolder,
    type EmitsOnChangeWithIndeterminateOnAPartially,
    type EmitsOnChangeWithToggledIsSelected,
    type FiresPerItemOnClickWhenTheRow,
    type FocusReturnsToTheRenamedRowOnCommit,
    type KeepsDOMFocusOnTheFocusedRow,
    type MovesDOMFocusAndTheTabStop,
    type MovesDOMFocusToTheCollapsedFolder,
    type MovesDOMFocusToTheNextRow,
    type MovesDOMFocusToThePreviousRow,
    type OnChangeCarriesTheNewNameOnCommit,
    type RemovingTheLastFocusedRowLeavesThePage,
    type RowDialog,
    type RowRemovedAfterActionVanished,
    type RowRemovedAfterFocusMovedOutside,
    type RowRemovedAfterMenuDismissed,
    type RowRemovedWhileItsActionHasFocus,
    type SelectionChangedWhileFocusInside,
    type SelectionChangedWhileFocusOutside,
    type SelectsAClickedRowWhenMultiSelect,
    type StartingARenameFromAnActionTyping,
    type TabLandsOnTheSelectedRow,
    type TabStopRowRemoved,
    type TabbingBackInAfterTheFocusedRow,
    type WithFolderClickTypeToggleTheFirstClick,
} from './TreeRoot.ct.fixtures';

test.describe('TreeRoot rendering', () => {
    test('renders each item and folder as a treeitem with its label', async ({ mount }) => {
        const component = await mount('TreeRoot/EachItemAndFolderAsATreeitem');

        await expect(component.getByRole('treeitem', { name: /Alpha/ })).toBeVisible();
        await expect(component.getByRole('treeitem', { name: /Folder/ })).toBeVisible();
    });

    test('hides children of a collapsed folder', async ({ mount }) => {
        const component = await mount('TreeRoot/HidesChildrenOfACollapsedFolder');
        await expect(component.getByRole('treeitem', { name: /HiddenChild/ })).toHaveCount(0);
    });

    test('shows children of an expanded folder', async ({ mount }) => {
        const component = await mount('TreeRoot/ShowsChildrenOfAnExpandedFolder');
        await expect(component.getByRole('treeitem', { name: /VisibleChild/ })).toBeVisible();
    });

    test('moves the selected highlight to the clicked row in single-select mode', async ({ mount }) => {
        const component = await mount('TreeRoot/MovesTheSelectedHighlightToTheClickedRow');

        const first = component.getByRole('treeitem', { name: /First/ });
        const second = component.getByRole('treeitem', { name: /Second/ });
        await expect(first).toHaveAttribute('aria-selected', 'true');
        await expect(second).toHaveAttribute('aria-selected', 'false');

        await second.click();
        await expect(first).toHaveAttribute('aria-selected', 'false');
        await expect(second).toHaveAttribute('aria-selected', 'true');
    });

    test('moves DOM focus and the tab stop to the next row when the focused row is removed', async ({ mount }) => {
        const component = await mount<typeof MovesDOMFocusAndTheTabStop>('TreeRoot/MovesDOMFocusAndTheTabStop');

        await component.getByRole('treeitem', { name: /Second/ }).click();
        await component.update({ isUpdated: true });

        await expect(component.getByRole('treeitem', { name: /Third/ })).toHaveAttribute('tabindex', '0');
        await expect(component.getByRole('treeitem', { name: /Third/ })).toBeFocused();
    });

    test('removing the last focused row leaves the page without errors', async ({ mount, page }) => {
        const errors: Error[] = [];
        page.on('pageerror', (error) => errors.push(error));
        const component = await mount<typeof RemovingTheLastFocusedRowLeavesThePage>(
            'TreeRoot/RemovingTheLastFocusedRowLeavesThePage',
        );

        await component.getByRole('treeitem', { name: /Only/ }).click();
        await component.update({ isUpdated: true });

        await expect(component.getByRole('treeitem')).toHaveCount(0);
        expect(errors).toEqual([]);
    });

    test('moves DOM focus to the previous row when the focused last row is removed', async ({ mount }) => {
        const component = await mount<typeof MovesDOMFocusToThePreviousRow>('TreeRoot/MovesDOMFocusToThePreviousRow');

        await component.getByRole('treeitem', { name: /Second/ }).click();
        await component.update({ isUpdated: true });

        await expect(component.getByRole('treeitem', { name: /First/ })).toHaveAttribute('tabindex', '0');
        await expect(component.getByRole('treeitem', { name: /First/ })).toBeFocused();
    });

    test('keeps DOM focus on the focused row when another row is removed', async ({ mount }) => {
        const component = await mount<typeof KeepsDOMFocusOnTheFocusedRow>('TreeRoot/KeepsDOMFocusOnTheFocusedRow');

        await component.getByRole('treeitem', { name: /First/ }).click();
        await component.getByRole('treeitem', { name: /Third/ }).click();
        await component.update({ isUpdated: true });

        await expect(component.getByRole('treeitem', { name: /Third/ })).toBeFocused();
        await expect(component.getByRole('treeitem', { name: /Third/ })).toHaveAttribute('tabindex', '0');
    });

    test('moves DOM focus to the collapsed folder when a collapse hides the focused row', async ({ mount }) => {
        const component = await mount<typeof MovesDOMFocusToTheCollapsedFolder>(
            'TreeRoot/MovesDOMFocusToTheCollapsedFolder',
        );

        await component.getByRole('treeitem', { name: /Child/ }).click();
        await component.update({ isUpdated: true });

        await expect(component.getByRole('treeitem', { name: /Folder/ })).toBeFocused();
        await expect(component.getByRole('treeitem', { name: /Folder/ })).toHaveAttribute('tabindex', '0');
    });

    test('a row removed after its portalled menu was dismissed by an outside press does not pull focus into the tree', async ({
        mount,
        page,
    }) => {
        const component = await mount<typeof RowRemovedAfterMenuDismissed>('TreeRoot/RowRemovedAfterMenuDismissed', {
            withActionsRow: true,
        });

        await component.getByRole('button', { name: 'Row2 actions' }).click();
        await expect(page.getByRole('menuitem', { name: 'Do thing' })).toBeVisible();
        // Radix arms its outside-press dismissal a task after opening.
        await page.evaluate(
            () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );
        await page.mouse.click(5, 400);
        await expect(page.getByRole('menuitem', { name: 'Do thing' })).toHaveCount(0);

        await component.update({ withActionsRow: false });
        await page.evaluate(
            () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );

        await expect(page.locator('body')).toBeFocused();
    });

    test('a row removed after its dismissed menu, once focus has moved outside, does not pull focus into the tree', async ({
        mount,
        page,
    }) => {
        const component = await mount<typeof RowRemovedAfterFocusMovedOutside>(
            'TreeRoot/RowRemovedAfterFocusMovedOutside',
            { withActionsRow: true },
        );

        await component.getByRole('button', { name: 'Row2 actions' }).click();
        await expect(page.getByRole('menuitem', { name: 'Do thing' })).toBeVisible();
        // Radix arms its outside-press dismissal a task after opening.
        await page.evaluate(
            () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );
        await page.mouse.click(5, 400);
        await expect(page.getByRole('menuitem', { name: 'Do thing' })).toHaveCount(0);

        await component.getByRole('button', { name: 'Outside' }).focus();
        await component.update({ withActionsRow: false });
        await page.evaluate(
            () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );

        await expect(component.getByRole('button', { name: 'Outside' })).toBeFocused();
    });

    test('a row removed after its focused action vanished and focus moved outside by keyboard does not pull focus into the tree', async ({
        mount,
        page,
    }) => {
        const component = await mount<typeof RowRemovedAfterActionVanished>('TreeRoot/RowRemovedAfterActionVanished', {
            withActionsRow: true,
            withAction: true,
        });

        await component.getByRole('button', { name: 'Row2 action' }).focus();
        await component.update({ withActionsRow: true, withAction: false });
        await expect(page.locator('body')).toBeFocused();

        await component.getByRole('button', { name: 'Outside' }).focus();
        await component.update({ withActionsRow: false, withAction: false });
        await page.evaluate(
            () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );

        await expect(component.getByRole('button', { name: 'Outside' })).toBeFocused();
    });

    test('moves DOM focus into the tree when a row is removed while one of its actions has focus', async ({
        mount,
    }) => {
        const component = await mount<typeof RowRemovedWhileItsActionHasFocus>(
            'TreeRoot/RowRemovedWhileItsActionHasFocus',
        );

        await component.getByRole('button', { name: 'Delete Second' }).focus();
        await component.update({ isUpdated: true });

        await expect(component.getByRole('treeitem', { name: /Third/ })).toBeFocused();
    });

    test('removing the tab-stop row while focus is outside leaves focus outside', async ({ mount }) => {
        const component = await mount<typeof TabStopRowRemoved>('TreeRoot/TabStopRowRemoved');

        const outside = component.getByRole('button', { name: 'Outside' });
        await outside.focus();
        await component.update({ isUpdated: true });

        await expect(component.getByRole('treeitem', { name: /Second/ })).toHaveAttribute('tabindex', '0');
        await expect(outside).toBeFocused();
    });

    test('Tab lands on the selected row, then arrows navigate from there', async ({ mount, page }) => {
        const component = await mount('TreeRoot/TabLandsOnTheSelectedRowThenArrows');

        await component.getByRole('button', { name: 'Outside' }).focus();
        await page.keyboard.press('Tab');
        await expect(component.getByRole('treeitem', { name: /Third/ })).toBeFocused();

        await page.keyboard.press('ArrowDown');
        await expect(component.getByRole('treeitem', { name: /Fourth/ })).toBeFocused();
    });

    test('a prop-driven selection change moves the tab stop while focus is outside the tree', async ({
        mount,
        page,
    }) => {
        const component = await mount<typeof SelectionChangedWhileFocusOutside>(
            'TreeRoot/SelectionChangedWhileFocusOutside',
        );

        await component.getByRole('treeitem', { name: /First/ }).click();
        await component.getByRole('button', { name: 'Outside' }).focus();
        await component.update({ isUpdated: true });

        await page.keyboard.press('Tab');
        await expect(component.getByRole('treeitem', { name: /Fourth/ })).toBeFocused();
    });

    test('a prop-driven selection change does not move DOM focus while focus is inside the tree', async ({ mount }) => {
        const component = await mount<typeof SelectionChangedWhileFocusInside>(
            'TreeRoot/SelectionChangedWhileFocusInside',
        );

        await component.getByRole('treeitem', { name: /Second/ }).click();
        await expect(component.getByRole('treeitem', { name: /Second/ })).toBeFocused();

        await component.update({ isUpdated: true });

        await expect(component.getByRole('treeitem', { name: /Second/ })).toBeFocused();
        await expect(component.getByRole('treeitem', { name: /Second/ })).toHaveAttribute('tabindex', '0');
        await expect(component.getByRole('treeitem', { name: /Fourth/ })).toHaveAttribute('tabindex', '-1');
    });

    test('a selected row hidden in a collapsed folder does not take the tab stop', async ({ mount, page }) => {
        const component = await mount('TreeRoot/ASelectedRowHiddenInACollapsedFolder');

        await component.getByRole('button', { name: 'Outside' }).focus();
        await page.keyboard.press('Tab');
        await expect(component.getByRole('treeitem', { name: /First/ })).toBeFocused();
    });

    test('Tabbing back in after the focused row is removed returns to the selected row', async ({ mount, page }) => {
        const component = await mount<typeof TabbingBackInAfterTheFocusedRow>(
            'TreeRoot/TabbingBackInAfterTheFocusedRow',
        );

        await component.getByRole('button', { name: 'Outside' }).focus();
        await page.keyboard.press('Tab');
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('ArrowDown');
        await expect(component.getByRole('treeitem', { name: /Third/ })).toBeFocused();

        await component.update({ isUpdated: true });
        await expect(component.getByRole('treeitem', { name: /Second/ })).toBeFocused();

        await page.keyboard.press('Tab');
        await expect(component.getByRole('button', { name: 'After' })).toBeFocused();
        await page.keyboard.press('Shift+Tab');
        await expect(component.getByRole('treeitem', { name: /First/ })).toBeFocused();
    });

    test('Tabbing back in after leaving the tree returns to the selected row, not the last-focused one', async ({
        mount,
        page,
    }) => {
        const component = await mount('TreeRoot/TabbingBackInAfterLeavingTheTreeReturns');

        await component.getByRole('treeitem', { name: /C/ }).click();
        await expect(component.getByRole('treeitem', { name: /C/ })).toBeFocused();

        await page.keyboard.press('Tab');
        await expect(component.getByRole('button', { name: 'After' })).toBeFocused();

        await page.keyboard.press('Shift+Tab');
        await expect(component.getByRole('treeitem', { name: /B/ })).toBeFocused();
    });

    test('clicking empty page space after focusing a row returns the tab stop to the selected row', async ({
        mount,
    }) => {
        const component = await mount('TreeRoot/ClickingEmptyPageSpaceAfterFocusingARow');

        await component.getByRole('treeitem', { name: /C/ }).click();
        await expect(component.getByRole('treeitem', { name: /C/ })).toHaveAttribute('tabindex', '0');
        await component.locator('[data-testid="pad"]').click();

        await expect(component.getByRole('treeitem', { name: /B/ })).toHaveAttribute('tabindex', '0');
        await expect(component.getByRole('treeitem', { name: /C/ })).toHaveAttribute('tabindex', '-1');
    });

    test('a same-row DOM blur/focus round trip does not desync ArrowDown from the visibly focused row', async ({
        mount,
        page,
    }) => {
        const component = await mount('TreeRoot/ASameRowDOMBlurFocusRoundTrip');

        await component.getByRole('treeitem', { name: /Row0/ }).click();
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('ArrowDown');
        await expect(component.getByRole('treeitem', { name: /Row2/ })).toBeFocused();

        // No Tab in between: the window losing and regaining focus (or a browser
        // extension stealing focus) fires this same blur/focus pair on the same row.
        await page.evaluate(() => {
            const element = document.activeElement as HTMLElement | null;
            element?.blur();
            element?.focus();
        });

        await page.keyboard.press('ArrowDown');
        await expect(component.getByRole('treeitem', { name: /Row3/ })).toBeFocused();
    });

    test('Escape closing a portalled Dropdown does not desync ArrowDown from the row that regains focus', async ({
        mount,
        page,
    }) => {
        const component = await mount('TreeRoot/EscapeClosingAPortalledDropdownDoesNotDesync');

        await component.getByRole('button', { name: 'Row3 actions' }).click();
        // The menu portals to `document.body`, outside `component`'s scoped locator.
        await expect(page.getByRole('menuitem', { name: 'Do thing' })).toBeVisible();

        // Default Radix behaviour: Escape returns focus to the trigger, i.e. row 3.
        await page.keyboard.press('Escape');
        await expect(component.getByRole('button', { name: 'Row3 actions' })).toBeFocused();

        await page.keyboard.press('ArrowDown');
        await expect(component.getByRole('treeitem', { name: /Row4/ })).toBeFocused();
    });

    test('Tab lands on the selected row after the tree empties with focus inside and rows return', async ({
        mount,
        page,
    }) => {
        const component = await mount<typeof TabLandsOnTheSelectedRow>('TreeRoot/TabLandsOnTheSelectedRow');

        await component.getByRole('treeitem', { name: /Only/ }).click();
        await component.update({ step: 1 });
        await component.update({ step: 2 });

        await component.getByRole('button', { name: 'Outside' }).focus();
        await page.keyboard.press('Tab');
        await expect(component.getByRole('treeitem', { name: /Second/ })).toBeFocused();
    });

    test('clicking away from an open portalled Dropdown does not pull focus back into the tree', async ({
        mount,
        page,
    }) => {
        const component = await mount('TreeRoot/ClickingAwayFromAnOpenPortalledDropdown');

        await component.getByRole('button', { name: 'Row3 actions' }).click();
        await expect(page.getByRole('menuitem', { name: 'Do thing' })).toBeVisible();
        // Radix arms its outside-press dismissal a task after opening.
        await page.evaluate(
            () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );

        await page.mouse.click(5, 400);
        await expect(page.getByRole('menuitem', { name: 'Do thing' })).toHaveCount(0);
        await component.update({});

        // Let the commit's passive effects run before asserting that nothing pulled focus.
        await page.evaluate(
            () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );
        await expect(page.locator('body')).toBeFocused();
        await expect(component.getByRole('treeitem', { name: /Row1/ })).toHaveAttribute('tabindex', '0');
    });

    test('moves DOM focus to the next row when a row is removed while its portalled menu has focus', async ({
        mount,
        page,
    }) => {
        const component = await mount<typeof MovesDOMFocusToTheNextRow>('TreeRoot/MovesDOMFocusToTheNextRow');

        await component.getByRole('button', { name: 'Second actions' }).press('Enter');
        await expect(page.getByRole('menuitem', { name: 'Delete' })).toBeFocused();
        await component.update({ isUpdated: true });

        await expect(component.getByRole('treeitem', { name: /Third/ })).toBeFocused();
    });

    for (const modal of [false, true]) {
        test(`a row's ${modal ? 'modal' : 'non-modal'} Dialog keeps focus when its focused control unmounts`, async ({
            mount,
            page,
        }) => {
            const component = await mount<typeof RowDialog>('TreeRoot/RowDialog', { modal });

            await component.getByRole('button', { name: 'Row2 settings' }).click();
            await page.getByRole('button', { name: 'Save' }).click();
            await expect(page.getByText('Saving')).toBeVisible();
            // Let the commit's passive effects run before asserting that nothing pulled focus.
            await page.evaluate(
                () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
            );

            await expect(component.locator(':focus')).toHaveCount(0);
            await expect(page.getByRole('dialog')).toBeVisible();
        });
    }
});

test.describe('TreeRoot row click', () => {
    test('fires per-item onClick when the row is clicked', async ({ mount }) => {
        let clickCount = 0;
        const component = await mount<typeof FiresPerItemOnClickWhenTheRow>('TreeRoot/FiresPerItemOnClickWhenTheRow', {
            onClick: () => (clickCount += 1),
        });

        await component.getByRole('treeitem', { name: /Row/ }).click();
        expect(clickCount).toBe(1);
    });

    test('a double-click fires onDoubleClick once and onClick only for the first click', async ({ mount }) => {
        const calls: string[] = [];
        const component = await mount<typeof ADoubleClickFiresOnDoubleClick>(
            'TreeRoot/ADoubleClickFiresOnDoubleClick',
            {
                onClick: () => calls.push('click'),
                onDoubleClick: () => calls.push('double'),
                onClick2: () => calls.push('sentinel'),
            },
        );

        await component.getByRole('treeitem', { name: /Row/ }).dblclick();
        // Callbacks report back in order, so the sentinel landing proves no later click from the double-click is pending.
        await component.getByRole('treeitem', { name: /Other/ }).click();
        await expect.poll(() => calls).toEqual(['click', 'double', 'sentinel']);
    });

    test('a double-click on an unselected folder with onDoubleClick does not expand it', async ({ mount }) => {
        const doubleClicked: string[] = [];
        const component = await mount<typeof ADoubleClickOnAnUnselectedFolder>(
            'TreeRoot/ADoubleClickOnAnUnselectedFolder',
            {
                onDoubleClick: (id) => doubleClicked.push(id),
            },
        );

        await component.getByRole('treeitem', { name: /Folder/ }).dblclick();

        await expect(component.getByRole('treeitem', { name: /Folder/ })).toHaveAttribute('aria-expanded', 'false');
        await expect(component.getByRole('treeitem', { name: /Child/ })).toHaveCount(0);
        await expect.poll(() => doubleClicked).toEqual(['f']);
    });

    test('a disabled row does not fire onDoubleClick', async ({ mount }) => {
        const doubleClicked: string[] = [];
        const component = await mount<typeof ADisabledRowDoesNotFireOnDouble>(
            'TreeRoot/ADisabledRowDoesNotFireOnDouble',
            {
                onDoubleClick: () => doubleClicked.push('off'),
                onDoubleClick2: () => doubleClicked.push('on'),
            },
        );

        // `aria-disabled` makes Playwright refuse the click, though the row still receives real clicks.
        await component.getByRole('treeitem', { name: /Off/ }).dblclick({ force: true });
        // Callbacks report back in order, so once the enabled row's call lands, any call from the disabled row has too.
        await component.getByRole('treeitem', { name: /On/ }).dblclick();
        await expect.poll(() => doubleClicked).toEqual(['on']);
    });
});

test.describe('TreeRoot multi-select', () => {
    test('renders a checkbox per row only when multiSelect is set', async ({ mount }) => {
        const off = await mount('TreeRoot/CheckboxPerRowOnlyWhenMultiSelect');
        await expect(off.getByRole('checkbox')).toHaveCount(0);
        await off.unmount();

        const on = await mount('TreeRoot/CheckboxPerRowOnlyWhenMultiSelectIs');
        await expect(on.getByRole('checkbox')).toHaveCount(2);
    });

    test('selects a clicked row when multiSelect is turned off after mount', async ({ mount }) => {
        const changes: Array<Array<{ id: string; isSelected?: boolean | 'indeterminate' }>> = [];
        const handleChange = (state: TreeChangeState) => {
            changes.push(state.map((node) => ({ id: node.id, isSelected: node.isSelected })));
        };
        const component = await mount<typeof SelectsAClickedRowWhenMultiSelect>(
            'TreeRoot/SelectsAClickedRowWhenMultiSelect',
            { onChange: handleChange },
        );
        await expect(component.getByRole('checkbox')).toHaveCount(1);

        await component.update({ onChange: handleChange, isUpdated: true });
        await expect(component.getByRole('checkbox')).toHaveCount(0);
        await component.getByRole('treeitem', { name: /One/ }).click();

        const last = changes[changes.length - 1] ?? [];
        expect(last.find((node) => node.id === '1')?.isSelected).toBe(true);
    });

    test('toggles aria-checked when a checkbox is clicked', async ({ mount }) => {
        const component = await mount('TreeRoot/TogglesAriaCheckedWhenACheckboxIsClicked');

        const firstCheckbox = component.getByRole('checkbox').first();
        await expect(firstCheckbox).toHaveAttribute('aria-checked', 'false');
        await firstCheckbox.click();
        await expect(firstCheckbox).toHaveAttribute('aria-checked', 'true');
    });

    test('emits onChange with toggled isSelected', async ({ mount }) => {
        const onChange: Array<{ id: string; isSelected?: boolean | 'indeterminate' }[]> = [];
        const component = await mount<typeof EmitsOnChangeWithToggledIsSelected>(
            'TreeRoot/EmitsOnChangeWithToggledIsSelected',
            {
                onChange: (state) => {
                    onChange.push(state.map((node) => ({ id: node.id, isSelected: node.isSelected })));
                },
            },
        );

        await component.getByRole('checkbox').first().click();

        const last = onChange[onChange.length - 1] ?? [];
        expect(last.find((node) => node.id === '1')?.isSelected).toBe(true);
        expect(last.find((node) => node.id === '2')?.isSelected).toBe(false);
    });

    test("emits onChange with 'indeterminate' on a partially checked folder", async ({ mount }) => {
        const folderStates: Array<boolean | 'indeterminate' | undefined> = [];
        const component = await mount<typeof EmitsOnChangeWithIndeterminateOnAPartially>(
            'TreeRoot/EmitsOnChangeWithIndeterminateOnAPartially',
            {
                onChange: (state) => {
                    folderStates.push(state.find((node) => node.id === 'f')?.isSelected);
                },
            },
        );

        const checkboxes = component.getByRole('checkbox');
        // Check one of the folder's two leaves: the folder renders mixed and is reported as such.
        await checkboxes.nth(1).click();
        await expect(checkboxes.first()).toHaveAttribute('aria-checked', 'mixed');
        expect(folderStates[folderStates.length - 1]).toBe('indeterminate');

        // Checking the second leaf completes the set: the folder is reported as selected.
        await checkboxes.nth(2).click();
        await expect(checkboxes.first()).toHaveAttribute('aria-checked', 'true');
        expect(folderStates[folderStates.length - 1]).toBe(true);
    });

    test('folder checkbox cascades to descendants', async ({ mount }) => {
        const component = await mount('TreeRoot/FolderCheckboxCascadesToDescendants');

        const checkboxes = component.getByRole('checkbox');
        await expect(checkboxes).toHaveCount(3);

        await checkboxes.first().click();
        await expect(checkboxes.nth(1)).toHaveAttribute('aria-checked', 'true');
        await expect(checkboxes.nth(2)).toHaveAttribute('aria-checked', 'true');
    });
});

test.describe('TreeRoot expansion', () => {
    test('clicking an unselected folder selects it without toggling', async ({ mount }) => {
        const expandCalls: boolean[] = [];
        const selectCalls: boolean[] = [];
        const component = await mount<typeof ClickingAnUnselectedFolderSelectsItWithoutToggling>(
            'TreeRoot/ClickingAnUnselectedFolderSelectsItWithoutToggling',
            {
                onExpandChange: (v) => expandCalls.push(v),
                onSelectChange: (v) => selectCalls.push(v),
            },
        );

        await component.getByRole('treeitem', { name: /Folder/ }).click();
        expect(selectCalls).toEqual([true]);
        expect(expandCalls).toEqual([]);
    });

    test('clicking the selected folder toggles it open and fires onExpandChange', async ({ mount }) => {
        const calls: boolean[] = [];
        const component = await mount<typeof ClickingTheSelectedFolderTogglesItOpen>(
            'TreeRoot/ClickingTheSelectedFolderTogglesItOpen',
            {
                onExpandChange: (v) => calls.push(v),
            },
        );

        await expect(component.getByRole('treeitem', { name: /Child/ })).toHaveCount(0);
        await component.getByRole('treeitem', { name: /Folder/ }).click();
        expect(calls).toEqual([true]);
    });

    test('with folderClickType="toggle", every click on a folder toggles it, even when it never becomes selected', async ({
        mount,
    }) => {
        const component = await mount('TreeRoot/WithFolderClickTypeToggleEveryClick');

        const row = component.getByRole('treeitem', { name: /Folder/ });
        await row.click();
        await expect(row).toHaveAttribute('aria-expanded', 'true');
        await row.click();
        await expect(row).toHaveAttribute('aria-expanded', 'false');
        await expect(row).toHaveAttribute('aria-selected', 'false');
    });

    test('with folderClickType="toggle", the first click on an unselected folder selects and toggles it', async ({
        mount,
    }) => {
        const expandCalls: boolean[] = [];
        const selectCalls: boolean[] = [];
        const component = await mount<typeof WithFolderClickTypeToggleTheFirstClick>(
            'TreeRoot/WithFolderClickTypeToggleTheFirstClick',
            {
                onExpandChange: (v) => expandCalls.push(v),
                onSelectChange: (v) => selectCalls.push(v),
            },
        );

        await component.getByRole('treeitem', { name: /Folder/ }).click();
        expect(expandCalls).toEqual([true]);
        expect(selectCalls).toEqual([true]);
    });

    test('with folderClickType="toggle", clicking the chevron toggles a folder without selecting it', async ({
        mount,
    }) => {
        const expandCalls: boolean[] = [];
        const selectCalls: boolean[] = [];
        const component = await mount<typeof WithFolderClickTypeToggleTheFirstClick>(
            'TreeRoot/WithFolderClickTypeToggleTheFirstClick',
            {
                onExpandChange: (v) => expandCalls.push(v),
                onSelectChange: (v) => selectCalls.push(v),
            },
        );

        const row = component.getByRole('treeitem', { name: /Folder/ });
        await row.locator('[aria-hidden] svg').first().click();
        expect(expandCalls).toEqual([true]);
        expect(selectCalls).toEqual([]);
        await expect(row).toHaveAttribute('aria-selected', 'false');
    });

    test('clicking the chevron toggles a folder without selecting it', async ({ mount }) => {
        const expandCalls: boolean[] = [];
        const selectCalls: boolean[] = [];
        const component = await mount<typeof ClickingAnUnselectedFolderSelectsItWithoutToggling>(
            'TreeRoot/ClickingAnUnselectedFolderSelectsItWithoutToggling',
            {
                onExpandChange: (v) => expandCalls.push(v),
                onSelectChange: (v) => selectCalls.push(v),
            },
        );

        const row = component.getByRole('treeitem', { name: /Folder/ });
        await row.locator('[aria-hidden] svg').first().click();
        expect(expandCalls).toEqual([true]);
        expect(selectCalls).toEqual([]);
        await expect(row).toHaveAttribute('aria-selected', 'false');
    });
});

test.describe('TreeRoot loading rows', () => {
    test('renders a loading row inside an expanded folder that contains <Tree.Loading>', async ({ mount }) => {
        const component = await mount('TreeRoot/LoadingRowInsideAnExpandedFolderThatContains');
        await expect(component.getByText('Loading', { exact: false })).toBeVisible();
    });

    test('does not render a loading row when the folder is collapsed', async ({ mount }) => {
        const component = await mount('TreeRoot/DoesNotRenderALoadingRow');
        await expect(component.getByText('Loading', { exact: false })).toHaveCount(0);
    });

    test('renders a root-level loading row when <Tree.Loading> is a direct child', async ({ mount }) => {
        const component = await mount('TreeRoot/RootLevelLoadingRowWhenTreeLoading');
        await expect(component.getByText('Loading', { exact: false })).toBeVisible();
    });
});

test.describe('TreeRoot item actions', () => {
    test('renders <Tree.Action> content', async ({ mount }) => {
        const component = await mount('TreeRoot/TreeActionContent');
        await expect(component.getByTestId('row-action')).toBeVisible();
    });

    test('renders <Tree.Action> from a folder header', async ({ mount }) => {
        const component = await mount('TreeRoot/TreeActionFromAFolderHeader');
        await expect(component.getByTestId('folder-action')).toBeVisible();
    });

    test('does not bubble clicks from the action area to the row', async ({ mount }) => {
        let rowClicks = 0;
        const component = await mount<typeof DoesNotBubbleClicksFromTheActionArea>(
            'TreeRoot/DoesNotBubbleClicksFromTheActionArea',
            {
                onClick: () => (rowClicks += 1),
            },
        );

        await component.getByTestId('row-action').click();
        expect(rowClicks).toBe(0);
    });
});

test.describe('TreeRoot item decorators', () => {
    test('renders <Tree.Decorator> content after the label', async ({ mount }) => {
        const component = await mount('TreeRoot/TreeDecoratorContentAfterTheLabel');
        await expect(component.getByTestId('row-decorator')).toBeVisible();
    });

    test('renders <Tree.Decorator> from a folder header', async ({ mount }) => {
        const component = await mount('TreeRoot/TreeDecoratorFromAFolderHeader');
        await expect(component.getByTestId('folder-decorator')).toBeVisible();
    });

    test('does not bubble clicks from the decorator to the row', async ({ mount }) => {
        let rowClicks = 0;
        const component = await mount<typeof DoesNotBubbleClicksFromTheDecorator>(
            'TreeRoot/DoesNotBubbleClicksFromTheDecorator',
            {
                onClick: () => (rowClicks += 1),
            },
        );

        await component.getByTestId('row-decorator').click();
        expect(rowClicks).toBe(0);
        await expect(component.getByRole('treeitem')).toHaveAttribute('aria-selected', 'false');
    });

    test('bubbles clicks from the decorator to the row with propagateClicks', async ({ mount }) => {
        let rowClicks = 0;
        const component = await mount<typeof BubblesClicksFromTheDecoratorToTheRow>(
            'TreeRoot/BubblesClicksFromTheDecoratorToTheRow',
            {
                onClick: () => (rowClicks += 1),
            },
        );

        await component.getByTestId('row-decorator').click();
        expect(rowClicks).toBe(1);
    });

    test('does not select or expand a folder from clicks in portaled decorator content', async ({ mount, page }) => {
        let rowClicks = 0;
        let expandChanges = 0;
        const component = await mount<typeof DoesNotSelectOrExpandAFolder>('TreeRoot/DoesNotSelectOrExpandAFolder', {
            onClick: () => (rowClicks += 1),
            onExpandChange: () => (expandChanges += 1),
        });

        await page.getByTestId('flyout-option').click();
        await page.getByTestId('flyout-option').click();
        expect(rowClicks).toBe(0);
        expect(expandChanges).toBe(0);
        await expect(component.getByRole('treeitem', { name: /Folder/ })).toHaveAttribute('aria-selected', 'false');
    });

    test('hides the decorator while the row is renaming', async ({ mount }) => {
        const component = await mount('TreeRoot/HidesTheDecoratorWhileTheRowIsRenaming');

        await expect(component.getByRole('textbox')).toBeVisible();
        await expect(component.getByTestId('row-decorator')).toBeHidden();
    });
});

test.describe('TreeRoot renaming', () => {
    const initial = [
        { id: '1', name: 'First', isFolder: false },
        { id: '2', name: 'Second', isFolder: false },
    ];

    test('starting a rename from an action, typing, and pressing Enter commits', async ({ mount }) => {
        const renames: Array<[string, string]> = [];
        const renamingChanges: Array<[string, boolean]> = [];
        const component = await mount<typeof StartingARenameFromAnActionTyping>(
            'TreeRoot/StartingARenameFromAnActionTyping',
            {
                initial,
                onRename: (id, newName) => renames.push([id, newName]),
                onRenamingChange: (id, isRenaming) => renamingChanges.push([id, isRenaming]),
            },
        );

        await component.getByRole('button', { name: 'Rename First' }).click();
        const input = component.getByRole('textbox');
        await expect(input).toBeFocused();
        await input.fill('Renamed');
        await input.press('Enter');

        await expect(component.getByRole('textbox')).toHaveCount(0);
        await expect(component.getByRole('treeitem', { name: /Renamed/ })).toBeVisible();
        expect(renames).toEqual([['1', 'Renamed']]);
        expect(renamingChanges).toEqual([['1', false]]);
    });

    test('focus returns to the renamed row on commit, not the first row', async ({ mount }) => {
        const component = await mount<typeof FocusReturnsToTheRenamedRowOnCommit>(
            'TreeRoot/FocusReturnsToTheRenamedRowOnCommit',
            { initial },
        );

        await component.getByRole('button', { name: 'Rename Second' }).click();
        const input = component.getByRole('textbox');
        await input.fill('Renamed');
        await input.press('Enter');

        await expect(component.getByRole('textbox')).toHaveCount(0);
        const row = component.getByRole('treeitem', { name: /Renamed/ });
        await expect(row).toBeFocused();
        // The restored focus is programmatic, not user navigation — the row carries the
        // suppression marker so no focus ring is drawn.
        await expect(row).toHaveAttribute('data-show-focus-ring', 'false');
    });

    test('focus returns to the renamed row on Escape', async ({ mount }) => {
        const component = await mount<typeof FocusReturnsToTheRenamedRowOnCommit>(
            'TreeRoot/FocusReturnsToTheRenamedRowOnCommit',
            { initial },
        );

        await component.getByRole('button', { name: 'Rename Second' }).click();
        await component.getByRole('textbox').press('Escape');

        await expect(component.getByRole('textbox')).toHaveCount(0);
        await expect(component.getByRole('treeitem', { name: /Second/ })).toBeFocused();
    });

    test('clicking outside the tree commits without stealing focus back', async ({ mount, page }) => {
        const renames: Array<[string, string]> = [];
        const component = await mount<typeof ClickingOutsideTheTreeCommitsWithoutStealingFocus>(
            'TreeRoot/ClickingOutsideTheTreeCommitsWithoutStealingFocus',
            {
                initial,
                onRename: (id, newName) => renames.push([id, newName]),
            },
        );

        await component.getByRole('button', { name: 'Rename First' }).click();
        await component.getByRole('textbox').fill('Outside');
        // Raw coordinates well below the two rendered rows — clicking empty page space
        // outside the tree (body click targeting would fail: the body only wraps the
        // component, so the point would land on <html>).
        await page.mouse.click(5, 400);

        await expect(component.getByRole('textbox')).toHaveCount(0);
        expect(renames).toEqual([['1', 'Outside']]);
        // The focus restore polls for up to 500ms — wait it out before asserting that
        // focus was not pulled back into the tree.
        await page.waitForTimeout(600);
        await expect(component.getByRole('treeitem', { name: /Outside/ })).not.toBeFocused();
    });

    test('clicking outside while renaming a non-selected row does not pull focus to the selected row', async ({
        mount,
        page,
    }) => {
        const component = await mount('TreeRoot/ClickingOutsideWhileRenamingANonSelectedRow');

        await component.getByRole('button', { name: 'Rename Second' }).click();
        await component.getByRole('textbox').fill('Renamed');
        await page.mouse.click(5, 400);

        await expect(component.getByRole('textbox')).toHaveCount(0);
        await page.waitForTimeout(600);
        await expect(component.getByRole('treeitem', { name: /First/ })).not.toBeFocused();
    });

    test('onChange carries the new name on commit', async ({ mount }) => {
        const names: string[][] = [];
        const component = await mount<typeof OnChangeCarriesTheNewNameOnCommit>(
            'TreeRoot/OnChangeCarriesTheNewNameOnCommit',
            {
                initial,
                onChange: (state) => names.push(state.map((n) => n.name)),
            },
        );

        await component.getByRole('button', { name: 'Rename Second' }).click();
        const input = component.getByRole('textbox');
        await input.fill('Updated');
        await input.press('Enter');

        await expect(component.getByRole('textbox')).toHaveCount(0);
        expect(names[names.length - 1]).toEqual(['First', 'Updated']);
    });

    test('Escape cancels without firing onRename', async ({ mount }) => {
        const renames: Array<[string, string]> = [];
        const component = await mount<typeof ClickingOutsideTheTreeCommitsWithoutStealingFocus>(
            'TreeRoot/ClickingOutsideTheTreeCommitsWithoutStealingFocus',
            {
                initial,
                onRename: (id, newName) => renames.push([id, newName]),
            },
        );

        await component.getByRole('button', { name: 'Rename First' }).click();
        const input = component.getByRole('textbox');
        await input.fill('Discarded');
        await input.press('Escape');

        await expect(component.getByRole('textbox')).toHaveCount(0);
        await expect(component.getByRole('treeitem', { name: /First/ })).toBeVisible();
        expect(renames).toEqual([]);
    });

    test('blur commits the edit', async ({ mount }) => {
        const renames: Array<[string, string]> = [];
        const component = await mount<typeof ClickingOutsideTheTreeCommitsWithoutStealingFocus>(
            'TreeRoot/ClickingOutsideTheTreeCommitsWithoutStealingFocus',
            {
                initial,
                onRename: (id, newName) => renames.push([id, newName]),
            },
        );

        await component.getByRole('button', { name: 'Rename First' }).click();
        const input = component.getByRole('textbox');
        await input.fill('Blurred');
        await component.getByRole('treeitem', { name: /Second/ }).click();

        await expect(component.getByRole('textbox')).toHaveCount(0);
        expect(renames).toEqual([['1', 'Blurred']]);
    });

    test('clicking another row while renaming leaves focus on the clicked row', async ({ mount, page }) => {
        const component = await mount<typeof FocusReturnsToTheRenamedRowOnCommit>(
            'TreeRoot/FocusReturnsToTheRenamedRowOnCommit',
            { initial },
        );

        await component.getByRole('button', { name: 'Rename First' }).click();
        await component.getByRole('treeitem', { name: /Second/ }).click();

        await expect(component.getByRole('textbox')).toHaveCount(0);
        await page.waitForTimeout(600);
        await expect(component.getByRole('treeitem', { name: /Second/ })).toBeFocused();
    });

    test('committing an unchanged name fires no onRename', async ({ mount }) => {
        const renames: Array<[string, string]> = [];
        const component = await mount<typeof ClickingOutsideTheTreeCommitsWithoutStealingFocus>(
            'TreeRoot/ClickingOutsideTheTreeCommitsWithoutStealingFocus',
            {
                initial,
                onRename: (id, newName) => renames.push([id, newName]),
            },
        );

        await component.getByRole('button', { name: 'Rename First' }).click();
        await component.getByRole('textbox').press('Enter');

        await expect(component.getByRole('textbox')).toHaveCount(0);
        expect(renames).toEqual([]);
    });
});

test.describe('TreeRoot reorderable mode', () => {
    test('renders draggable rows only when reorderable', async ({ mount, page }) => {
        const without = await mount('TreeRoot/DraggableRowsOnlyWhenReorderable');
        await expect(without.locator('[draggable="true"]')).toHaveCount(0);
        await without.unmount();

        const reorderable = await mount('TreeRoot/DraggableRowsOnlyWhenReorderable2');
        await expect(reorderable.locator('[draggable="true"]')).toHaveCount(1);
        const handle = reorderable.locator('span[class*="handle"]');
        await expect(handle).toHaveCSS('visibility', 'hidden');
        await reorderable.getByRole('treeitem', { name: /Row/ }).hover();
        await expect(handle).toHaveCSS('visibility', 'visible');
        await page.mouse.move(0, 0);
        await expect(handle).toHaveCSS('visibility', 'hidden');
        await reorderable.getByRole('treeitem', { name: /Row/ }).focus();
        await expect(handle).toHaveCSS('visibility', 'visible');
    });

    test('adds and removes drag behavior when reorderable changes after mount', async ({ mount, page }) => {
        const errors: string[] = [];
        page.on('pageerror', (error) => errors.push(error.message));
        const component = await mount<typeof AddsAndRemovesDragBehaviorWhenReorderableChanges>(
            'TreeRoot/AddsAndRemovesDragBehaviorWhenReorderableChanges',
        );
        await expect(component.locator('[draggable="true"]')).toHaveCount(0);

        await component.update({ isUpdated: true });
        await expect(component.locator('[draggable="true"]')).toHaveCount(1);

        await component.update({});
        await expect(component.locator('[draggable="true"]')).toHaveCount(0);
        expect(errors).toEqual([]);
    });

    test('aligns reorderable and static rows, with the handle inside the row before the chevron', async ({ mount }) => {
        const component = await mount('TreeRoot/AlignsReorderableAndStaticRowsWithTheHandle');

        const row = component.getByRole('treeitem', { name: /Reorderable row/ });
        await row.hover();
        const staticLabelBox = await component.getByText('Static row').boundingBox();
        const reorderableLabelBox = await component.getByText('Reorderable row').boundingBox();
        const handleBox = await component.locator('span[class*="handle"]').boundingBox();
        const rowBox = await row.boundingBox();
        const chevronBox = await row.locator('span[class*="chevron"]').boundingBox();
        if (
            staticLabelBox === null ||
            reorderableLabelBox === null ||
            handleBox === null ||
            rowBox === null ||
            chevronBox === null
        ) {
            throw new Error('the rows did not render their label, handle and chevron boxes');
        }

        expect(Math.abs(staticLabelBox.x - reorderableLabelBox.x)).toBeLessThan(0.5);
        expect(handleBox.x).toBeGreaterThanOrEqual(rowBox.x);
        expect(handleBox.x + handleBox.width).toBeLessThanOrEqual(chevronBox.x + 0.5);
    });

    test('exposes a screen-reader hint announcing checkbox / reorder shortcuts', async ({ mount }) => {
        const component = await mount('TreeRoot/ExposesAScreenReaderHintAnnouncingCheckboxReorder');

        const row = component.getByRole('treeitem', { name: /Row/ });
        const hintId = await row.getAttribute('aria-describedby');
        expect(hintId).toBeTruthy();
        const hint = component.locator(`[id="${hintId ?? ''}"]`);
        await expect(hint).toBeAttached();
    });
});

test.describe('TreeRoot indentation', () => {
    test('indents each level by the step headless-tree uses for drop hit-testing', async ({ mount, page }) => {
        // A non-default root font size separates the pixel step from a `rem` one.
        await page.evaluate(() => {
            document.documentElement.style.fontSize = '24px';
        });
        const component = await mount('TreeRoot/IndentsEachLevelByTheStepHeadlessTree');

        const folderChevronBox = await component
            .getByRole('treeitem', { name: /Folder/ })
            .locator('span[class*="chevron"]')
            .boundingBox();
        const childChevronBox = await component
            .getByRole('treeitem', { name: /Child/ })
            .locator('span[class*="chevron"]')
            .boundingBox();
        if (folderChevronBox === null || childChevronBox === null) {
            throw new Error('the rows did not render their chevron boxes');
        }

        expect(childChevronBox.x - folderChevronBox.x).toBeCloseTo(INDENT_STEP_PX);
    });
});

test.describe('TreeRoot accepts predicate', () => {
    test('mounts without crashing when a custom root `accepts` predicate is provided', async ({ mount }) => {
        const component = await mount('TreeRoot/MountsWithoutCrashingWhenACustomRootAccepts');
        await expect(component.getByRole('treeitem', { name: /Row/ })).toBeVisible();
    });
});
