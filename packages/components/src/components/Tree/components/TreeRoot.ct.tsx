/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Locator, type Page } from '@playwright/test';

import { Dropdown } from '#/index';

import { Flyout } from '../../Flyout/Flyout';
import { INDENT_STEP_PX } from '../constants';
import { Tree, type TreeChangeState } from '../Tree';

import { ControlledExpansionHarness } from './testutils/ControlledExpansionHarness';
import { RowDialogHarness } from './testutils/RowDialogHarness';
import { TestHarness } from './testutils/TestHarness';

test.describe('TreeRoot rendering', () => {
    test('renders each item and folder as a treeitem with its label', async ({ mount }) => {
        const component = await mount(
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>Alpha</Tree.Label>
                </Tree.Item>
                <Tree.Folder id="f">
                    <Tree.FolderHeader>
                        <Tree.Label>Folder</Tree.Label>
                    </Tree.FolderHeader>
                    <Tree.Item id="2">
                        <Tree.Label>Beta</Tree.Label>
                    </Tree.Item>
                </Tree.Folder>
            </Tree.Root>,
        );

        await expect(component.getByRole('treeitem', { name: /Alpha/ })).toBeVisible();
        await expect(component.getByRole('treeitem', { name: /Folder/ })).toBeVisible();
    });

    test('hides children of a collapsed folder', async ({ mount }) => {
        const component = await mount(
            <Tree.Root>
                <Tree.Folder id="f">
                    <Tree.FolderHeader>
                        <Tree.Label>Folder</Tree.Label>
                    </Tree.FolderHeader>
                    <Tree.Item id="hidden">
                        <Tree.Label>HiddenChild</Tree.Label>
                    </Tree.Item>
                </Tree.Folder>
            </Tree.Root>,
        );
        await expect(component.getByRole('treeitem', { name: /HiddenChild/ })).toHaveCount(0);
    });

    test('shows children of an expanded folder', async ({ mount }) => {
        const component = await mount(
            <Tree.Root>
                <Tree.Folder id="f" isExpanded>
                    <Tree.FolderHeader>
                        <Tree.Label>Folder</Tree.Label>
                    </Tree.FolderHeader>
                    <Tree.Item id="visible">
                        <Tree.Label>VisibleChild</Tree.Label>
                    </Tree.Item>
                </Tree.Folder>
            </Tree.Root>,
        );
        await expect(component.getByRole('treeitem', { name: /VisibleChild/ })).toBeVisible();
    });

    test('moves the selected highlight to the clicked row in single-select mode', async ({ mount }) => {
        const component = await mount(
            <TestHarness
                initial={[
                    { id: '1', name: 'First', isFolder: false, isSelected: true },
                    { id: '2', name: 'Second', isFolder: false },
                ]}
            />,
        );

        const first = component.getByRole('treeitem', { name: /First/ });
        const second = component.getByRole('treeitem', { name: /Second/ });
        await expect(first).toHaveAttribute('aria-selected', 'true');
        await expect(second).toHaveAttribute('aria-selected', 'false');

        await second.click();
        await expect(first).toHaveAttribute('aria-selected', 'false');
        await expect(second).toHaveAttribute('aria-selected', 'true');
    });

    test('moves DOM focus and the tab stop to the next row when the focused row is removed', async ({ mount }) => {
        const component = await mount(
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>First</Tree.Label>
                </Tree.Item>
                <Tree.Item id="2">
                    <Tree.Label>Second</Tree.Label>
                </Tree.Item>
                <Tree.Item id="3">
                    <Tree.Label>Third</Tree.Label>
                </Tree.Item>
            </Tree.Root>,
        );

        await component.getByRole('treeitem', { name: /Second/ }).click();
        await component.update(
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>First</Tree.Label>
                </Tree.Item>
                <Tree.Item id="3">
                    <Tree.Label>Third</Tree.Label>
                </Tree.Item>
            </Tree.Root>,
        );

        await expect(component.getByRole('treeitem', { name: /Third/ })).toHaveAttribute('tabindex', '0');
        await expect(component.getByRole('treeitem', { name: /Third/ })).toBeFocused();
    });

    test('removing the last focused row leaves the page without errors', async ({ mount, page }) => {
        const errors: Error[] = [];
        page.on('pageerror', (error) => errors.push(error));
        const component = await mount(
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>Only</Tree.Label>
                </Tree.Item>
            </Tree.Root>,
        );

        await component.getByRole('treeitem', { name: /Only/ }).click();
        await component.update(<Tree.Root>{[]}</Tree.Root>);

        await expect(component.getByRole('treeitem')).toHaveCount(0);
        expect(errors).toEqual([]);
    });

    test('moves DOM focus to the previous row when the focused last row is removed', async ({ mount }) => {
        const component = await mount(
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>First</Tree.Label>
                </Tree.Item>
                <Tree.Item id="2">
                    <Tree.Label>Second</Tree.Label>
                </Tree.Item>
            </Tree.Root>,
        );

        await component.getByRole('treeitem', { name: /Second/ }).click();
        await component.update(
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>First</Tree.Label>
                </Tree.Item>
            </Tree.Root>,
        );

        await expect(component.getByRole('treeitem', { name: /First/ })).toHaveAttribute('tabindex', '0');
        await expect(component.getByRole('treeitem', { name: /First/ })).toBeFocused();
    });

    test('keeps DOM focus on the focused row when another row is removed', async ({ mount }) => {
        const component = await mount(
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>First</Tree.Label>
                </Tree.Item>
                <Tree.Item id="2">
                    <Tree.Label>Second</Tree.Label>
                </Tree.Item>
                <Tree.Item id="3">
                    <Tree.Label>Third</Tree.Label>
                </Tree.Item>
            </Tree.Root>,
        );

        await component.getByRole('treeitem', { name: /First/ }).click();
        await component.getByRole('treeitem', { name: /Third/ }).click();
        await component.update(
            <Tree.Root>
                <Tree.Item id="2">
                    <Tree.Label>Second</Tree.Label>
                </Tree.Item>
                <Tree.Item id="3">
                    <Tree.Label>Third</Tree.Label>
                </Tree.Item>
            </Tree.Root>,
        );

        await expect(component.getByRole('treeitem', { name: /Third/ })).toBeFocused();
        await expect(component.getByRole('treeitem', { name: /Third/ })).toHaveAttribute('tabindex', '0');
    });

    test('moves DOM focus to the collapsed folder when a collapse hides the focused row', async ({ mount }) => {
        const component = await mount(
            <Tree.Root>
                <Tree.Folder id="f" isExpanded>
                    <Tree.FolderHeader>
                        <Tree.Label>Folder</Tree.Label>
                    </Tree.FolderHeader>
                    <Tree.Item id="child">
                        <Tree.Label>Child</Tree.Label>
                    </Tree.Item>
                </Tree.Folder>
            </Tree.Root>,
        );

        await component.getByRole('treeitem', { name: /Child/ }).click();
        await component.update(
            <Tree.Root>
                <Tree.Folder id="f" isExpanded={false}>
                    <Tree.FolderHeader>
                        <Tree.Label>Folder</Tree.Label>
                    </Tree.FolderHeader>
                    <Tree.Item id="child">
                        <Tree.Label>Child</Tree.Label>
                    </Tree.Item>
                </Tree.Folder>
            </Tree.Root>,
        );

        await expect(component.getByRole('treeitem', { name: /Folder/ })).toBeFocused();
        await expect(component.getByRole('treeitem', { name: /Folder/ })).toHaveAttribute('tabindex', '0');
    });

    test('a row removed after its portalled menu was dismissed by an outside press does not pull focus into the tree', async ({
        mount,
        page,
    }) => {
        const rows = (withActionsRow: boolean) => (
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>Row1</Tree.Label>
                </Tree.Item>
                {withActionsRow && (
                    <Tree.Item id="2">
                        <Tree.Label>Row2</Tree.Label>
                        <Tree.Action>
                            <Dropdown.Root>
                                <Dropdown.Trigger>
                                    <button type="button">Row2 actions</button>
                                </Dropdown.Trigger>
                                <Dropdown.Content>
                                    <Dropdown.Item onSelect={() => {}}>Do thing</Dropdown.Item>
                                </Dropdown.Content>
                            </Dropdown.Root>
                        </Tree.Action>
                    </Tree.Item>
                )}
            </Tree.Root>
        );
        const component = await mount(rows(true));

        await component.getByRole('button', { name: 'Row2 actions' }).click();
        await expect(page.getByRole('menuitem', { name: 'Do thing' })).toBeVisible();
        // Radix arms its outside-press dismissal a task after opening.
        await page.evaluate(
            () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );
        await page.mouse.click(5, 400);
        await expect(page.getByRole('menuitem', { name: 'Do thing' })).toHaveCount(0);

        await component.update(rows(false));
        await page.evaluate(
            () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );

        await expect(page.locator('body')).toBeFocused();
    });

    test('a row removed after its dismissed menu, once focus has moved outside, does not pull focus into the tree', async ({
        mount,
        page,
    }) => {
        const rows = (withActionsRow: boolean) => (
            <div>
                <button type="button">Outside</button>
                <Tree.Root>
                    <Tree.Item id="1">
                        <Tree.Label>Row1</Tree.Label>
                    </Tree.Item>
                    {withActionsRow && (
                        <Tree.Item id="2">
                            <Tree.Label>Row2</Tree.Label>
                            <Tree.Action>
                                <Dropdown.Root>
                                    <Dropdown.Trigger>
                                        <button type="button">Row2 actions</button>
                                    </Dropdown.Trigger>
                                    <Dropdown.Content>
                                        <Dropdown.Item onSelect={() => {}}>Do thing</Dropdown.Item>
                                    </Dropdown.Content>
                                </Dropdown.Root>
                            </Tree.Action>
                        </Tree.Item>
                    )}
                    <Tree.Item id="3">
                        <Tree.Label>Row3</Tree.Label>
                    </Tree.Item>
                </Tree.Root>
            </div>
        );
        const component = await mount(rows(true));

        await component.getByRole('button', { name: 'Row2 actions' }).click();
        await expect(page.getByRole('menuitem', { name: 'Do thing' })).toBeVisible();
        // Radix arms its outside-press dismissal a task after opening.
        await page.evaluate(
            () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );
        await page.mouse.click(5, 400);
        await expect(page.getByRole('menuitem', { name: 'Do thing' })).toHaveCount(0);

        await component.getByRole('button', { name: 'Outside' }).focus();
        await component.update(rows(false));
        await page.evaluate(
            () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );

        await expect(component.getByRole('button', { name: 'Outside' })).toBeFocused();
    });

    test('a row removed after its focused action vanished and focus moved outside by keyboard does not pull focus into the tree', async ({
        mount,
        page,
    }) => {
        const rows = (withActionsRow: boolean, withAction: boolean) => (
            <div>
                <button type="button">Outside</button>
                <Tree.Root>
                    <Tree.Item id="1">
                        <Tree.Label>Row1</Tree.Label>
                    </Tree.Item>
                    {withActionsRow && (
                        <Tree.Item id="2">
                            <Tree.Label>Row2</Tree.Label>
                            {withAction && (
                                <Tree.Action>
                                    <button type="button">Row2 action</button>
                                </Tree.Action>
                            )}
                        </Tree.Item>
                    )}
                    <Tree.Item id="3">
                        <Tree.Label>Row3</Tree.Label>
                    </Tree.Item>
                </Tree.Root>
            </div>
        );
        const component = await mount(rows(true, true));

        await component.getByRole('button', { name: 'Row2 action' }).focus();
        await component.update(rows(true, false));
        await expect(page.locator('body')).toBeFocused();

        await component.getByRole('button', { name: 'Outside' }).focus();
        await component.update(rows(false, false));
        await page.evaluate(
            () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );

        await expect(component.getByRole('button', { name: 'Outside' })).toBeFocused();
    });

    test('moves DOM focus into the tree when a row is removed while one of its actions has focus', async ({
        mount,
    }) => {
        const component = await mount(
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>First</Tree.Label>
                </Tree.Item>
                <Tree.Item id="2">
                    <Tree.Label>Second</Tree.Label>
                    <Tree.Action>
                        <button type="button">Delete Second</button>
                    </Tree.Action>
                </Tree.Item>
                <Tree.Item id="3">
                    <Tree.Label>Third</Tree.Label>
                </Tree.Item>
            </Tree.Root>,
        );

        await component.getByRole('button', { name: 'Delete Second' }).focus();
        await component.update(
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>First</Tree.Label>
                </Tree.Item>
                <Tree.Item id="3">
                    <Tree.Label>Third</Tree.Label>
                </Tree.Item>
            </Tree.Root>,
        );

        await expect(component.getByRole('treeitem', { name: /Third/ })).toBeFocused();
    });

    test('removing the tab-stop row while focus is outside leaves focus outside', async ({ mount }) => {
        const component = await mount(
            <div>
                <button type="button">Outside</button>
                <Tree.Root>
                    <Tree.Item id="1">
                        <Tree.Label>First</Tree.Label>
                    </Tree.Item>
                    <Tree.Item id="2">
                        <Tree.Label>Second</Tree.Label>
                    </Tree.Item>
                </Tree.Root>
            </div>,
        );

        const outside = component.getByRole('button', { name: 'Outside' });
        await outside.focus();
        await component.update(
            <div>
                <button type="button">Outside</button>
                <Tree.Root>
                    <Tree.Item id="2">
                        <Tree.Label>Second</Tree.Label>
                    </Tree.Item>
                </Tree.Root>
            </div>,
        );

        await expect(component.getByRole('treeitem', { name: /Second/ })).toHaveAttribute('tabindex', '0');
        await expect(outside).toBeFocused();
    });

    test('Tab lands on the selected row, then arrows navigate from there', async ({ mount, page }) => {
        const component = await mount(
            <div>
                <button type="button">Outside</button>
                <Tree.Root>
                    <Tree.Item id="1">
                        <Tree.Label>First</Tree.Label>
                    </Tree.Item>
                    <Tree.Item id="2">
                        <Tree.Label>Second</Tree.Label>
                    </Tree.Item>
                    <Tree.Item id="3" isSelected>
                        <Tree.Label>Third</Tree.Label>
                    </Tree.Item>
                    <Tree.Item id="4">
                        <Tree.Label>Fourth</Tree.Label>
                    </Tree.Item>
                    <Tree.Item id="5">
                        <Tree.Label>Fifth</Tree.Label>
                    </Tree.Item>
                </Tree.Root>
            </div>,
        );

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
        const component = await mount(
            <div>
                <button type="button">Outside</button>
                <Tree.Root>
                    <Tree.Item id="1">
                        <Tree.Label>First</Tree.Label>
                    </Tree.Item>
                    <Tree.Item id="2">
                        <Tree.Label>Second</Tree.Label>
                    </Tree.Item>
                    <Tree.Item id="3">
                        <Tree.Label>Third</Tree.Label>
                    </Tree.Item>
                    <Tree.Item id="4">
                        <Tree.Label>Fourth</Tree.Label>
                    </Tree.Item>
                </Tree.Root>
            </div>,
        );

        await component.getByRole('treeitem', { name: /First/ }).click();
        await component.getByRole('button', { name: 'Outside' }).focus();
        await component.update(
            <div>
                <button type="button">Outside</button>
                <Tree.Root>
                    <Tree.Item id="1">
                        <Tree.Label>First</Tree.Label>
                    </Tree.Item>
                    <Tree.Item id="2">
                        <Tree.Label>Second</Tree.Label>
                    </Tree.Item>
                    <Tree.Item id="3">
                        <Tree.Label>Third</Tree.Label>
                    </Tree.Item>
                    <Tree.Item id="4" isSelected>
                        <Tree.Label>Fourth</Tree.Label>
                    </Tree.Item>
                </Tree.Root>
            </div>,
        );

        await page.keyboard.press('Tab');
        await expect(component.getByRole('treeitem', { name: /Fourth/ })).toBeFocused();
    });

    test('a prop-driven selection change does not move DOM focus while focus is inside the tree', async ({ mount }) => {
        const component = await mount(
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>First</Tree.Label>
                </Tree.Item>
                <Tree.Item id="2" isSelected>
                    <Tree.Label>Second</Tree.Label>
                </Tree.Item>
                <Tree.Item id="3">
                    <Tree.Label>Third</Tree.Label>
                </Tree.Item>
                <Tree.Item id="4">
                    <Tree.Label>Fourth</Tree.Label>
                </Tree.Item>
            </Tree.Root>,
        );

        await component.getByRole('treeitem', { name: /Second/ }).click();
        await expect(component.getByRole('treeitem', { name: /Second/ })).toBeFocused();

        await component.update(
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>First</Tree.Label>
                </Tree.Item>
                <Tree.Item id="2">
                    <Tree.Label>Second</Tree.Label>
                </Tree.Item>
                <Tree.Item id="3">
                    <Tree.Label>Third</Tree.Label>
                </Tree.Item>
                <Tree.Item id="4" isSelected>
                    <Tree.Label>Fourth</Tree.Label>
                </Tree.Item>
            </Tree.Root>,
        );

        await expect(component.getByRole('treeitem', { name: /Second/ })).toBeFocused();
        await expect(component.getByRole('treeitem', { name: /Second/ })).toHaveAttribute('tabindex', '0');
        await expect(component.getByRole('treeitem', { name: /Fourth/ })).toHaveAttribute('tabindex', '-1');
    });

    test('a selected row hidden in a collapsed folder does not take the tab stop', async ({ mount, page }) => {
        const component = await mount(
            <div>
                <button type="button">Outside</button>
                <Tree.Root>
                    <Tree.Item id="1">
                        <Tree.Label>First</Tree.Label>
                    </Tree.Item>
                    <Tree.Folder id="f">
                        <Tree.FolderHeader>
                            <Tree.Label>Folder</Tree.Label>
                        </Tree.FolderHeader>
                        <Tree.Item id="hidden" isSelected>
                            <Tree.Label>HiddenChild</Tree.Label>
                        </Tree.Item>
                    </Tree.Folder>
                </Tree.Root>
            </div>,
        );

        await component.getByRole('button', { name: 'Outside' }).focus();
        await page.keyboard.press('Tab');
        await expect(component.getByRole('treeitem', { name: /First/ })).toBeFocused();
    });

    test('Tabbing back in after the focused row is removed returns to the selected row', async ({ mount, page }) => {
        const component = await mount(
            <div>
                <button type="button">Outside</button>
                <Tree.Root>
                    <Tree.Item id="1" isSelected>
                        <Tree.Label>First</Tree.Label>
                    </Tree.Item>
                    <Tree.Item id="2">
                        <Tree.Label>Second</Tree.Label>
                    </Tree.Item>
                    <Tree.Item id="3">
                        <Tree.Label>Third</Tree.Label>
                    </Tree.Item>
                </Tree.Root>
                <button type="button">After</button>
            </div>,
        );

        await component.getByRole('button', { name: 'Outside' }).focus();
        await page.keyboard.press('Tab');
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('ArrowDown');
        await expect(component.getByRole('treeitem', { name: /Third/ })).toBeFocused();

        await component.update(
            <div>
                <button type="button">Outside</button>
                <Tree.Root>
                    <Tree.Item id="1" isSelected>
                        <Tree.Label>First</Tree.Label>
                    </Tree.Item>
                    <Tree.Item id="2">
                        <Tree.Label>Second</Tree.Label>
                    </Tree.Item>
                </Tree.Root>
                <button type="button">After</button>
            </div>,
        );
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
        const component = await mount(
            <div>
                <Tree.Root>
                    <Tree.Item id="a">
                        <Tree.Label>A</Tree.Label>
                    </Tree.Item>
                    <Tree.Item id="b" isSelected>
                        <Tree.Label>B</Tree.Label>
                    </Tree.Item>
                    <Tree.Item id="c">
                        <Tree.Label>C</Tree.Label>
                    </Tree.Item>
                </Tree.Root>
                <button type="button">After</button>
            </div>,
        );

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
        const component = await mount(
            <div>
                <div data-testid="pad" style={{ height: 40 }} />
                <Tree.Root>
                    <Tree.Item id="a">
                        <Tree.Label>A</Tree.Label>
                    </Tree.Item>
                    <Tree.Item id="b" isSelected>
                        <Tree.Label>B</Tree.Label>
                    </Tree.Item>
                    <Tree.Item id="c">
                        <Tree.Label>C</Tree.Label>
                    </Tree.Item>
                </Tree.Root>
            </div>,
        );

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
        const component = await mount(
            <Tree.Root>
                <Tree.Item id="0" isSelected>
                    <Tree.Label>Row0</Tree.Label>
                </Tree.Item>
                <Tree.Item id="1">
                    <Tree.Label>Row1</Tree.Label>
                </Tree.Item>
                <Tree.Item id="2">
                    <Tree.Label>Row2</Tree.Label>
                </Tree.Item>
                <Tree.Item id="3">
                    <Tree.Label>Row3</Tree.Label>
                </Tree.Item>
            </Tree.Root>,
        );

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
        const component = await mount(
            <Tree.Root>
                <Tree.Item id="1" isSelected>
                    <Tree.Label>Row1</Tree.Label>
                </Tree.Item>
                <Tree.Item id="2">
                    <Tree.Label>Row2</Tree.Label>
                </Tree.Item>
                <Tree.Item id="3">
                    <Tree.Label>Row3</Tree.Label>
                    <Tree.Action>
                        <Dropdown.Root>
                            <Dropdown.Trigger>
                                <button type="button">Row3 actions</button>
                            </Dropdown.Trigger>
                            <Dropdown.Content>
                                <Dropdown.Item onSelect={() => {}}>Do thing</Dropdown.Item>
                            </Dropdown.Content>
                        </Dropdown.Root>
                    </Tree.Action>
                </Tree.Item>
                <Tree.Item id="4">
                    <Tree.Label>Row4</Tree.Label>
                </Tree.Item>
                <Tree.Item id="5">
                    <Tree.Label>Row5</Tree.Label>
                </Tree.Item>
            </Tree.Root>,
        );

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
        const component = await mount(
            <div>
                <button type="button">Outside</button>
                <Tree.Root>
                    <Tree.Item id="1">
                        <Tree.Label>Only</Tree.Label>
                    </Tree.Item>
                </Tree.Root>
            </div>,
        );

        await component.getByRole('treeitem', { name: /Only/ }).click();
        await component.update(
            <div>
                <button type="button">Outside</button>
                <Tree.Root>{[]}</Tree.Root>
            </div>,
        );
        await component.update(
            <div>
                <button type="button">Outside</button>
                <Tree.Root>
                    <Tree.Item id="a">
                        <Tree.Label>First</Tree.Label>
                    </Tree.Item>
                    <Tree.Item id="b" isSelected>
                        <Tree.Label>Second</Tree.Label>
                    </Tree.Item>
                </Tree.Root>
            </div>,
        );

        await component.getByRole('button', { name: 'Outside' }).focus();
        await page.keyboard.press('Tab');
        await expect(component.getByRole('treeitem', { name: /Second/ })).toBeFocused();
    });

    test('clicking away from an open portalled Dropdown does not pull focus back into the tree', async ({
        mount,
        page,
    }) => {
        const component = await mount(
            <Tree.Root>
                <Tree.Item id="1" isSelected>
                    <Tree.Label>Row1</Tree.Label>
                </Tree.Item>
                <Tree.Item id="2">
                    <Tree.Label>Row2</Tree.Label>
                </Tree.Item>
                <Tree.Item id="3">
                    <Tree.Label>Row3</Tree.Label>
                    <Tree.Action>
                        <Dropdown.Root>
                            <Dropdown.Trigger>
                                <button type="button">Row3 actions</button>
                            </Dropdown.Trigger>
                            <Dropdown.Content>
                                <Dropdown.Item onSelect={() => {}}>Do thing</Dropdown.Item>
                            </Dropdown.Content>
                        </Dropdown.Root>
                    </Tree.Action>
                </Tree.Item>
                <Tree.Item id="4">
                    <Tree.Label>Row4</Tree.Label>
                </Tree.Item>
                <Tree.Item id="5">
                    <Tree.Label>Row5</Tree.Label>
                </Tree.Item>
            </Tree.Root>,
        );

        await component.getByRole('button', { name: 'Row3 actions' }).click();
        await expect(page.getByRole('menuitem', { name: 'Do thing' })).toBeVisible();
        // Radix arms its outside-press dismissal a task after opening.
        await page.evaluate(
            () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );

        await page.mouse.click(5, 400);
        await expect(page.getByRole('menuitem', { name: 'Do thing' })).toHaveCount(0);
        await component.update(
            <Tree.Root>
                <Tree.Item id="1" isSelected>
                    <Tree.Label>Row1</Tree.Label>
                </Tree.Item>
                <Tree.Item id="2">
                    <Tree.Label>Row2</Tree.Label>
                </Tree.Item>
                <Tree.Item id="3">
                    <Tree.Label>Row3</Tree.Label>
                    <Tree.Action>
                        <Dropdown.Root>
                            <Dropdown.Trigger>
                                <button type="button">Row3 actions</button>
                            </Dropdown.Trigger>
                            <Dropdown.Content>
                                <Dropdown.Item onSelect={() => {}}>Do thing</Dropdown.Item>
                            </Dropdown.Content>
                        </Dropdown.Root>
                    </Tree.Action>
                </Tree.Item>
                <Tree.Item id="4">
                    <Tree.Label>Row4</Tree.Label>
                </Tree.Item>
                <Tree.Item id="5">
                    <Tree.Label>Row5</Tree.Label>
                </Tree.Item>
            </Tree.Root>,
        );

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
        const component = await mount(
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>First</Tree.Label>
                </Tree.Item>
                <Tree.Item id="2">
                    <Tree.Label>Second</Tree.Label>
                    <Tree.Action>
                        <Dropdown.Root>
                            <Dropdown.Trigger>
                                <button type="button">Second actions</button>
                            </Dropdown.Trigger>
                            <Dropdown.Content>
                                <Dropdown.Item onSelect={() => {}}>Delete</Dropdown.Item>
                            </Dropdown.Content>
                        </Dropdown.Root>
                    </Tree.Action>
                </Tree.Item>
                <Tree.Item id="3">
                    <Tree.Label>Third</Tree.Label>
                </Tree.Item>
            </Tree.Root>,
        );

        await component.getByRole('button', { name: 'Second actions' }).press('Enter');
        await expect(page.getByRole('menuitem', { name: 'Delete' })).toBeFocused();
        await component.update(
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>First</Tree.Label>
                </Tree.Item>
                <Tree.Item id="3">
                    <Tree.Label>Third</Tree.Label>
                </Tree.Item>
            </Tree.Root>,
        );

        await expect(component.getByRole('treeitem', { name: /Third/ })).toBeFocused();
    });

    for (const modal of [false, true]) {
        test(`a row's ${modal ? 'modal' : 'non-modal'} Dialog keeps focus when its focused control unmounts`, async ({
            mount,
            page,
        }) => {
            const component = await mount(<RowDialogHarness modal={modal} />);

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
        const component = await mount(
            <Tree.Root>
                <Tree.Item id="1" onClick={() => (clickCount += 1)}>
                    <Tree.Label>Row</Tree.Label>
                </Tree.Item>
            </Tree.Root>,
        );

        await component.getByRole('treeitem', { name: /Row/ }).click();
        expect(clickCount).toBe(1);
    });

    test('a double-click fires onDoubleClick once and onClick only for the first click', async ({ mount }) => {
        const calls: string[] = [];
        const component = await mount(
            <Tree.Root>
                <Tree.Item id="1" onClick={() => calls.push('click')} onDoubleClick={() => calls.push('double')}>
                    <Tree.Label>Row</Tree.Label>
                </Tree.Item>
                <Tree.Item id="2" onClick={() => calls.push('sentinel')}>
                    <Tree.Label>Other</Tree.Label>
                </Tree.Item>
            </Tree.Root>,
        );

        await component.getByRole('treeitem', { name: /Row/ }).dblclick();
        // Callbacks report back in order, so the sentinel landing proves no later click from the double-click is pending.
        await component.getByRole('treeitem', { name: /Other/ }).click();
        await expect.poll(() => calls).toEqual(['click', 'double', 'sentinel']);
    });

    test('a double-click on an unselected folder with onDoubleClick does not expand it', async ({ mount }) => {
        const doubleClicked: string[] = [];
        const component = await mount(
            <TestHarness
                initial={[
                    {
                        id: 'f',
                        name: 'Folder',
                        isFolder: true,
                        isExpanded: false,
                        children: [{ id: 'c', name: 'Child', isFolder: false }],
                    },
                ]}
                onDoubleClick={(id) => doubleClicked.push(id)}
            />,
        );

        await component.getByRole('treeitem', { name: /Folder/ }).dblclick();

        await expect(component.getByRole('treeitem', { name: /Folder/ })).toHaveAttribute('aria-expanded', 'false');
        await expect(component.getByRole('treeitem', { name: /Child/ })).toHaveCount(0);
        await expect.poll(() => doubleClicked).toEqual(['f']);
    });

    test('a disabled row does not fire onDoubleClick', async ({ mount }) => {
        const doubleClicked: string[] = [];
        const component = await mount(
            <Tree.Root>
                <Tree.Item id="off" isDisabled onDoubleClick={() => doubleClicked.push('off')}>
                    <Tree.Label>Off</Tree.Label>
                </Tree.Item>
                <Tree.Item id="on" onDoubleClick={() => doubleClicked.push('on')}>
                    <Tree.Label>On</Tree.Label>
                </Tree.Item>
            </Tree.Root>,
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
        const off = await mount(
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>One</Tree.Label>
                </Tree.Item>
                <Tree.Item id="2">
                    <Tree.Label>Two</Tree.Label>
                </Tree.Item>
            </Tree.Root>,
        );
        await expect(off.getByRole('checkbox')).toHaveCount(0);
        await off.unmount();

        const on = await mount(
            <Tree.Root multiSelect>
                <Tree.Item id="1">
                    <Tree.Label>One</Tree.Label>
                </Tree.Item>
                <Tree.Item id="2">
                    <Tree.Label>Two</Tree.Label>
                </Tree.Item>
            </Tree.Root>,
        );
        await expect(on.getByRole('checkbox')).toHaveCount(2);
    });

    test('selects a clicked row when multiSelect is turned off after mount', async ({ mount }) => {
        const changes: Array<Array<{ id: string; isSelected?: boolean | 'indeterminate' }>> = [];
        const handleChange = (state: Array<{ id: string; isSelected?: boolean | 'indeterminate' }>) => {
            changes.push(state.map((node) => ({ id: node.id, isSelected: node.isSelected })));
        };
        const rows = (
            <Tree.Item id="1">
                <Tree.Label>One</Tree.Label>
            </Tree.Item>
        );
        const component = await mount(
            <Tree.Root multiSelect onChange={handleChange}>
                {rows}
            </Tree.Root>,
        );
        await expect(component.getByRole('checkbox')).toHaveCount(1);

        await component.update(<Tree.Root onChange={handleChange}>{rows}</Tree.Root>);
        await expect(component.getByRole('checkbox')).toHaveCount(0);
        await component.getByRole('treeitem', { name: /One/ }).click();

        const last = changes[changes.length - 1] ?? [];
        expect(last.find((node) => node.id === '1')?.isSelected).toBe(true);
    });

    test('toggles aria-checked when a checkbox is clicked', async ({ mount }) => {
        const component = await mount(
            <TestHarness
                multiSelect
                initial={[
                    { id: '1', name: 'One', isFolder: false },
                    { id: '2', name: 'Two', isFolder: false },
                ]}
            />,
        );

        const firstCheckbox = component.getByRole('checkbox').first();
        await expect(firstCheckbox).toHaveAttribute('aria-checked', 'false');
        await firstCheckbox.click();
        await expect(firstCheckbox).toHaveAttribute('aria-checked', 'true');
    });

    test('emits onChange with toggled isSelected', async ({ mount }) => {
        const onChange: Array<{ id: string; isSelected?: boolean | 'indeterminate' }[]> = [];
        const component = await mount(
            <TestHarness
                multiSelect
                initial={[
                    { id: '1', name: 'One', isFolder: false },
                    { id: '2', name: 'Two', isFolder: false },
                ]}
                onChange={(state) => {
                    onChange.push(state.map((node) => ({ id: node.id, isSelected: node.isSelected })));
                }}
            />,
        );

        await component.getByRole('checkbox').first().click();

        const last = onChange[onChange.length - 1] ?? [];
        expect(last.find((node) => node.id === '1')?.isSelected).toBe(true);
        expect(last.find((node) => node.id === '2')?.isSelected).toBe(false);
    });

    test("emits onChange with 'indeterminate' on a partially checked folder", async ({ mount }) => {
        const folderStates: Array<boolean | 'indeterminate' | undefined> = [];
        const component = await mount(
            <TestHarness
                multiSelect
                initial={[
                    {
                        id: 'f',
                        name: 'Folder',
                        isFolder: true,
                        isExpanded: true,
                        children: [
                            { id: 'a', name: 'A', isFolder: false },
                            { id: 'b', name: 'B', isFolder: false },
                        ],
                    },
                ]}
                onChange={(state) => {
                    folderStates.push(state.find((node) => node.id === 'f')?.isSelected);
                }}
            />,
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
        const component = await mount(
            <TestHarness
                multiSelect
                initial={[
                    {
                        id: 'f',
                        name: 'Folder',
                        isFolder: true,
                        isExpanded: true,
                        children: [
                            { id: 'a', name: 'A', isFolder: false },
                            { id: 'b', name: 'B', isFolder: false },
                        ],
                    },
                ]}
            />,
        );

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
        const component = await mount(
            <Tree.Root>
                <Tree.Folder
                    id="f"
                    onExpandChange={(v) => expandCalls.push(v)}
                    onSelectChange={(v) => selectCalls.push(v)}
                >
                    <Tree.FolderHeader>
                        <Tree.Label>Folder</Tree.Label>
                    </Tree.FolderHeader>
                    <Tree.Item id="child">
                        <Tree.Label>Child</Tree.Label>
                    </Tree.Item>
                </Tree.Folder>
            </Tree.Root>,
        );

        await component.getByRole('treeitem', { name: /Folder/ }).click();
        expect(selectCalls).toEqual([true]);
        expect(expandCalls).toEqual([]);
    });

    test('clicking the selected folder toggles it open and fires onExpandChange', async ({ mount }) => {
        const calls: boolean[] = [];
        const component = await mount(
            <Tree.Root>
                <Tree.Folder id="f" isSelected onExpandChange={(v) => calls.push(v)}>
                    <Tree.FolderHeader>
                        <Tree.Label>Folder</Tree.Label>
                    </Tree.FolderHeader>
                    <Tree.Item id="child">
                        <Tree.Label>Child</Tree.Label>
                    </Tree.Item>
                </Tree.Folder>
            </Tree.Root>,
        );

        await expect(component.getByRole('treeitem', { name: /Child/ })).toHaveCount(0);
        await component.getByRole('treeitem', { name: /Folder/ }).click();
        expect(calls).toEqual([true]);
    });

    test('with folderClickType="toggle", every click on a folder toggles it, even when it never becomes selected', async ({
        mount,
    }) => {
        const component = await mount(<ControlledExpansionHarness folderClickType="toggle" />);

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
        const component = await mount(
            <Tree.Root folderClickType="toggle">
                <Tree.Folder
                    id="f"
                    onExpandChange={(v) => expandCalls.push(v)}
                    onSelectChange={(v) => selectCalls.push(v)}
                >
                    <Tree.FolderHeader>
                        <Tree.Label>Folder</Tree.Label>
                    </Tree.FolderHeader>
                    <Tree.Item id="child">
                        <Tree.Label>Child</Tree.Label>
                    </Tree.Item>
                </Tree.Folder>
            </Tree.Root>,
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
        const component = await mount(
            <Tree.Root folderClickType="toggle">
                <Tree.Folder
                    id="f"
                    onExpandChange={(v) => expandCalls.push(v)}
                    onSelectChange={(v) => selectCalls.push(v)}
                >
                    <Tree.FolderHeader>
                        <Tree.Label>Folder</Tree.Label>
                    </Tree.FolderHeader>
                    <Tree.Item id="child">
                        <Tree.Label>Child</Tree.Label>
                    </Tree.Item>
                </Tree.Folder>
            </Tree.Root>,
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
        const component = await mount(
            <Tree.Root>
                <Tree.Folder
                    id="f"
                    onExpandChange={(v) => expandCalls.push(v)}
                    onSelectChange={(v) => selectCalls.push(v)}
                >
                    <Tree.FolderHeader>
                        <Tree.Label>Folder</Tree.Label>
                    </Tree.FolderHeader>
                    <Tree.Item id="child">
                        <Tree.Label>Child</Tree.Label>
                    </Tree.Item>
                </Tree.Folder>
            </Tree.Root>,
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
        const component = await mount(
            <Tree.Root>
                <Tree.Folder id="f" isExpanded>
                    <Tree.FolderHeader>
                        <Tree.Label>Folder</Tree.Label>
                    </Tree.FolderHeader>
                    <Tree.Loading />
                </Tree.Folder>
            </Tree.Root>,
        );
        await expect(component.getByText('Loading', { exact: false })).toBeVisible();
    });

    test('does not render a loading row when the folder is collapsed', async ({ mount }) => {
        const component = await mount(
            <Tree.Root>
                <Tree.Folder id="f">
                    <Tree.FolderHeader>
                        <Tree.Label>Folder</Tree.Label>
                    </Tree.FolderHeader>
                    <Tree.Loading />
                </Tree.Folder>
            </Tree.Root>,
        );
        await expect(component.getByText('Loading', { exact: false })).toHaveCount(0);
    });

    test('renders a root-level loading row when <Tree.Loading> is a direct child', async ({ mount }) => {
        const component = await mount(
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>Existing</Tree.Label>
                </Tree.Item>
                <Tree.Loading />
            </Tree.Root>,
        );
        await expect(component.getByText('Loading', { exact: false })).toBeVisible();
    });
});

test.describe('TreeRoot item actions', () => {
    test('renders <Tree.Action> content', async ({ mount }) => {
        const component = await mount(
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>Row</Tree.Label>
                    <Tree.Action>
                        <button type="button" data-test-id="row-action">
                            do-thing
                        </button>
                    </Tree.Action>
                </Tree.Item>
            </Tree.Root>,
        );
        await expect(component.getByTestId('row-action')).toBeVisible();
    });

    test('renders <Tree.Action> from a folder header', async ({ mount }) => {
        const component = await mount(
            <Tree.Root>
                <Tree.Folder id="f">
                    <Tree.FolderHeader>
                        <Tree.Label>Folder</Tree.Label>
                        <Tree.Action>
                            <button type="button" data-test-id="folder-action">
                                do-thing
                            </button>
                        </Tree.Action>
                    </Tree.FolderHeader>
                    <Tree.Item id="x">
                        <Tree.Label>X</Tree.Label>
                    </Tree.Item>
                </Tree.Folder>
            </Tree.Root>,
        );
        await expect(component.getByTestId('folder-action')).toBeVisible();
    });

    test('does not bubble clicks from the action area to the row', async ({ mount }) => {
        let rowClicks = 0;
        const component = await mount(
            <Tree.Root>
                <Tree.Item id="1" onClick={() => (rowClicks += 1)}>
                    <Tree.Label>Row</Tree.Label>
                    <Tree.Action>
                        <button type="button" data-test-id="row-action">
                            go
                        </button>
                    </Tree.Action>
                </Tree.Item>
            </Tree.Root>,
        );

        await component.getByTestId('row-action').click();
        expect(rowClicks).toBe(0);
    });
});

test.describe('TreeRoot item decorators', () => {
    test('renders <Tree.Decorator> content after the label', async ({ mount }) => {
        const component = await mount(
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>Row</Tree.Label>
                    <Tree.Decorator>
                        <span data-test-id="row-decorator">hidden</span>
                    </Tree.Decorator>
                </Tree.Item>
            </Tree.Root>,
        );
        await expect(component.getByTestId('row-decorator')).toBeVisible();
    });

    test('renders <Tree.Decorator> from a folder header', async ({ mount }) => {
        const component = await mount(
            <Tree.Root>
                <Tree.Folder id="f">
                    <Tree.FolderHeader>
                        <Tree.Label>Folder</Tree.Label>
                        <Tree.Decorator>
                            <span data-test-id="folder-decorator">hidden</span>
                        </Tree.Decorator>
                    </Tree.FolderHeader>
                    <Tree.Item id="x">
                        <Tree.Label>X</Tree.Label>
                    </Tree.Item>
                </Tree.Folder>
            </Tree.Root>,
        );
        await expect(component.getByTestId('folder-decorator')).toBeVisible();
    });

    test('does not bubble clicks from the decorator to the row', async ({ mount }) => {
        let rowClicks = 0;
        const component = await mount(
            <Tree.Root>
                <Tree.Item id="1" onClick={() => (rowClicks += 1)}>
                    <Tree.Label>Row</Tree.Label>
                    <Tree.Decorator>
                        <span data-test-id="row-decorator">hidden</span>
                    </Tree.Decorator>
                </Tree.Item>
            </Tree.Root>,
        );

        await component.getByTestId('row-decorator').click();
        expect(rowClicks).toBe(0);
        await expect(component.getByRole('treeitem')).toHaveAttribute('aria-selected', 'false');
    });

    test('bubbles clicks from the decorator to the row with propagateClicks', async ({ mount }) => {
        let rowClicks = 0;
        const component = await mount(
            <Tree.Root>
                <Tree.Item id="1" onClick={() => (rowClicks += 1)}>
                    <Tree.Label>Row</Tree.Label>
                    <Tree.Decorator propagateClicks>
                        <span data-test-id="row-decorator">hidden</span>
                    </Tree.Decorator>
                </Tree.Item>
            </Tree.Root>,
        );

        await component.getByTestId('row-decorator').click();
        expect(rowClicks).toBe(1);
    });

    test('does not select or expand a folder from clicks in portaled decorator content', async ({ mount, page }) => {
        let rowClicks = 0;
        let expandChanges = 0;
        const component = await mount(
            <Tree.Root>
                <Tree.Folder id="f" onClick={() => (rowClicks += 1)} onExpandChange={() => (expandChanges += 1)}>
                    <Tree.FolderHeader>
                        <Tree.Label>Folder</Tree.Label>
                        <Tree.Decorator>
                            <Flyout.Root open>
                                <Flyout.Trigger>
                                    <button type="button">targets</button>
                                </Flyout.Trigger>
                                <Flyout.Content>
                                    <Flyout.Body>
                                        <button type="button" data-test-id="flyout-option">
                                            All viewers
                                        </button>
                                    </Flyout.Body>
                                </Flyout.Content>
                            </Flyout.Root>
                        </Tree.Decorator>
                    </Tree.FolderHeader>
                    <Tree.Item id="x">
                        <Tree.Label>X</Tree.Label>
                    </Tree.Item>
                </Tree.Folder>
            </Tree.Root>,
        );

        await page.getByTestId('flyout-option').click();
        await page.getByTestId('flyout-option').click();
        expect(rowClicks).toBe(0);
        expect(expandChanges).toBe(0);
        await expect(component.getByRole('treeitem', { name: /Folder/ })).toHaveAttribute('aria-selected', 'false');
    });

    test('hides the decorator while the row is renaming', async ({ mount }) => {
        const component = await mount(
            <Tree.Root>
                <Tree.Item id="1" isRenaming onRename={() => {}}>
                    <Tree.Label>Row</Tree.Label>
                    <Tree.Decorator>
                        <span data-test-id="row-decorator">hidden</span>
                    </Tree.Decorator>
                </Tree.Item>
            </Tree.Root>,
        );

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
        const component = await mount(
            <TestHarness
                renameable
                initial={initial}
                onRename={(id, newName) => renames.push([id, newName])}
                onRenamingChange={(id, isRenaming) => renamingChanges.push([id, isRenaming])}
            />,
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
        const component = await mount(<TestHarness renameable initial={initial} onRename={() => {}} />);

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
        const component = await mount(<TestHarness renameable initial={initial} onRename={() => {}} />);

        await component.getByRole('button', { name: 'Rename Second' }).click();
        await component.getByRole('textbox').press('Escape');

        await expect(component.getByRole('textbox')).toHaveCount(0);
        await expect(component.getByRole('treeitem', { name: /Second/ })).toBeFocused();
    });

    test('clicking outside the tree commits without stealing focus back', async ({ mount, page }) => {
        const renames: Array<[string, string]> = [];
        const component = await mount(
            <TestHarness renameable initial={initial} onRename={(id, newName) => renames.push([id, newName])} />,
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
        const component = await mount(
            <TestHarness
                renameable
                initial={[
                    { id: '1', name: 'First', isFolder: false, isSelected: true },
                    { id: '2', name: 'Second', isFolder: false },
                ]}
                onRename={() => {}}
            />,
        );

        await component.getByRole('button', { name: 'Rename Second' }).click();
        await component.getByRole('textbox').fill('Renamed');
        await page.mouse.click(5, 400);

        await expect(component.getByRole('textbox')).toHaveCount(0);
        await page.waitForTimeout(600);
        await expect(component.getByRole('treeitem', { name: /First/ })).not.toBeFocused();
    });

    test('onChange carries the new name on commit', async ({ mount }) => {
        const names: string[][] = [];
        const component = await mount(
            <TestHarness renameable initial={initial} onChange={(state) => names.push(state.map((n) => n.name))} />,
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
        const component = await mount(
            <TestHarness renameable initial={initial} onRename={(id, newName) => renames.push([id, newName])} />,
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
        const component = await mount(
            <TestHarness renameable initial={initial} onRename={(id, newName) => renames.push([id, newName])} />,
        );

        await component.getByRole('button', { name: 'Rename First' }).click();
        const input = component.getByRole('textbox');
        await input.fill('Blurred');
        await component.getByRole('treeitem', { name: /Second/ }).click();

        await expect(component.getByRole('textbox')).toHaveCount(0);
        expect(renames).toEqual([['1', 'Blurred']]);
    });

    test('clicking another row while renaming leaves focus on the clicked row', async ({ mount, page }) => {
        const component = await mount(<TestHarness renameable initial={initial} onRename={() => {}} />);

        await component.getByRole('button', { name: 'Rename First' }).click();
        await component.getByRole('treeitem', { name: /Second/ }).click();

        await expect(component.getByRole('textbox')).toHaveCount(0);
        await page.waitForTimeout(600);
        await expect(component.getByRole('treeitem', { name: /Second/ })).toBeFocused();
    });

    test('committing an unchanged name fires no onRename', async ({ mount }) => {
        const renames: Array<[string, string]> = [];
        const component = await mount(
            <TestHarness renameable initial={initial} onRename={(id, newName) => renames.push([id, newName])} />,
        );

        await component.getByRole('button', { name: 'Rename First' }).click();
        await component.getByRole('textbox').press('Enter');

        await expect(component.getByRole('textbox')).toHaveCount(0);
        expect(renames).toEqual([]);
    });
});

test.describe('TreeRoot reorderable mode', () => {
    test('renders draggable rows only when reorderable', async ({ mount, page }) => {
        const without = await mount(
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>Row</Tree.Label>
                </Tree.Item>
            </Tree.Root>,
        );
        await expect(without.locator('[draggable="true"]')).toHaveCount(0);
        await without.unmount();

        const reorderable = await mount(
            <Tree.Root reorderable>
                <Tree.Item id="1">
                    <Tree.Label>Row</Tree.Label>
                </Tree.Item>
            </Tree.Root>,
        );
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
        const rows = (
            <Tree.Item id="1">
                <Tree.Label>Row</Tree.Label>
            </Tree.Item>
        );
        const component = await mount(<Tree.Root>{rows}</Tree.Root>);
        await expect(component.locator('[draggable="true"]')).toHaveCount(0);

        await component.update(<Tree.Root reorderable>{rows}</Tree.Root>);
        await expect(component.locator('[draggable="true"]')).toHaveCount(1);

        await component.update(<Tree.Root>{rows}</Tree.Root>);
        await expect(component.locator('[draggable="true"]')).toHaveCount(0);
        expect(errors).toEqual([]);
    });

    test('aligns reorderable and static rows, with the handle inside the row before the chevron', async ({ mount }) => {
        const component = await mount(
            <div>
                <Tree.Root>
                    <Tree.Item id="static-1">
                        <Tree.Label>Static row</Tree.Label>
                    </Tree.Item>
                </Tree.Root>
                <Tree.Root reorderable>
                    <Tree.Item id="reorderable-1">
                        <Tree.Label>Reorderable row</Tree.Label>
                    </Tree.Item>
                </Tree.Root>
            </div>,
        );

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
        const component = await mount(
            <Tree.Root multiSelect reorderable>
                <Tree.Item id="1">
                    <Tree.Label>Row</Tree.Label>
                </Tree.Item>
            </Tree.Root>,
        );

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
        const component = await mount(
            <Tree.Root>
                <Tree.Folder id="f" isExpanded>
                    <Tree.FolderHeader>
                        <Tree.Label>Folder</Tree.Label>
                    </Tree.FolderHeader>
                    <Tree.Item id="1">
                        <Tree.Label>Child</Tree.Label>
                    </Tree.Item>
                </Tree.Folder>
            </Tree.Root>,
        );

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
        const component = await mount(
            <Tree.Root reorderable accepts={() => false}>
                <Tree.Item id="1">
                    <Tree.Label>Row</Tree.Label>
                </Tree.Item>
            </Tree.Root>,
        );
        await expect(component.getByRole('treeitem', { name: /Row/ })).toBeVisible();
    });
});

const dropTree: TreeChangeState = [
    { id: 'x', name: 'X', isFolder: false },
    {
        id: 'a',
        name: 'A',
        isFolder: true,
        isExpanded: true,
        children: [
            { id: 'a1', name: 'a1', isFolder: false },
            { id: 'a2', name: 'a2', isFolder: false },
        ],
    },
];
const HARNESS_WIDTH_PX = 400;
const EDGE_INSET_PX = 4;
const LOWER_HALF_Y_RATIO = 0.75;
const CHEVRON_SELECTOR = '[class*="chevron"]';
const dropTopology = (state: TreeChangeState) =>
    state.map((node) => {
        if (node.children) {
            return `${node.id}[${node.children.map((child) => child.id).join(',')}]`;
        }
        return node.id;
    });

test.describe('TreeRoot drop level by text direction', () => {
    // Dropping on the lower half of the last child in a group: near the row's inline start outdents
    // to the parent level, near its inline end keeps the child level.
    for (const dir of ['ltr', 'rtl'] as const) {
        for (const edge of ['start', 'end'] as const) {
            let expected = ['a[a1,a2,x]'];
            if (edge === 'start') {
                expected = ['a[a1,a2]', 'x'];
            }
            test(`${dir}: dropping near the inline ${edge} of the last child gives ${expected.join(' ')}`, async ({
                mount,
            }) => {
                const states: string[][] = [];
                const component = await mount(
                    <div dir={dir} style={{ width: HARNESS_WIDTH_PX }}>
                        <TestHarness
                            reorderable
                            initial={dropTree}
                            onChange={(state) => states.push(dropTopology(state))}
                        />
                    </div>,
                );
                const source = component.getByRole('treeitem', { name: 'X' });
                const target = component.getByRole('treeitem', { name: 'a2' });
                const box = await target.boundingBox();
                if (!box) {
                    throw new Error('a2 row has no box');
                }
                const atPhysicalLeft = (dir === 'ltr') === (edge === 'start');
                let x = box.width - EDGE_INSET_PX;
                if (atPhysicalLeft) {
                    x = EDGE_INSET_PX;
                }
                await source.dragTo(target, { targetPosition: { x, y: box.height * LOWER_HALF_Y_RATIO } });
                await expect.poll(() => states[states.length - 1]).toEqual(expected);
            });
        }
    }
});

const deepDropTree: TreeChangeState = [
    { id: 'x', name: 'X', isFolder: false },
    {
        id: 'grand',
        name: 'Grand',
        isFolder: true,
        isExpanded: true,
        children: [
            {
                id: 'parent',
                name: 'Parent',
                isFolder: true,
                isExpanded: true,
                children: [
                    { id: 'c1', name: 'c1', isFolder: false },
                    { id: 'c2', name: 'c2', isFolder: false },
                ],
            },
        ],
    },
];

type ChevronDropCase = {
    tree: TreeChangeState;
    target: string;
    over: string;
    expected: string[];
};

const chevronDropCases: ChevronDropCase[] = [
    { tree: dropTree, target: 'a2', over: 'A', expected: ['a[a1,a2]', 'x'] },
    { tree: dropTree, target: 'a2', over: 'a2', expected: ['a[a1,a2,x]'] },
    // Two levels deep, the leading columns shift the raw cursor, so only the corrected measure reaches Grand's level.
    { tree: deepDropTree, target: 'c2', over: 'Grand', expected: ['grand[parent]', 'x'] },
    { tree: deepDropTree, target: 'c2', over: 'Parent', expected: ['grand[parent,x]'] },
];

test.describe('TreeRoot drop level follows the indent columns', () => {
    // The cursor sits over a chevron centre: A's chevron is the outdent target, a2's own keeps the child level.
    for (const dir of ['ltr', 'rtl'] as const) {
        for (const multiSelect of [false, true]) {
            for (const { tree, target: targetName, over, expected } of chevronDropCases) {
                let mode = 'single-select';
                if (multiSelect) {
                    mode = 'multi-select';
                }
                test(`${dir} ${mode}: dropping over the chevron of ${over} gives ${expected.join(' ')}`, async ({
                    mount,
                }) => {
                    const states: string[][] = [];
                    const component = await mount(
                        <div dir={dir} style={{ width: HARNESS_WIDTH_PX }}>
                            <TestHarness
                                reorderable
                                multiSelect={multiSelect}
                                initial={tree}
                                onChange={(state) => states.push(dropTopology(state))}
                            />
                        </div>,
                    );
                    const source = component.getByRole('treeitem', { name: 'X' });
                    const target = component.getByRole('treeitem', { name: targetName, exact: true });
                    const chevron = component
                        .getByRole('treeitem', { name: over, exact: true })
                        .locator(CHEVRON_SELECTOR)
                        .first();
                    const targetBox = await target.boundingBox();
                    const chevronBox = await chevron.boundingBox();
                    if (!targetBox || !chevronBox) {
                        throw new Error('missing row or chevron box');
                    }
                    const x = chevronBox.x + chevronBox.width / 2 - targetBox.x;
                    await source.dragTo(target, { targetPosition: { x, y: targetBox.height * LOWER_HALF_Y_RATIO } });
                    await expect.poll(() => states[states.length - 1]).toEqual(expected);
                });
            }
        }
    }
});

const collapsedLastFolderTree: TreeChangeState = [
    { id: 'x', name: 'X', isFolder: false },
    {
        id: 'f',
        name: 'F',
        isFolder: true,
        isExpanded: false,
        children: [{ id: 'f1', name: 'f1', isFolder: false }],
    },
];
const INSIDE_DROP_Y_RATIO = 0.6;
const LEADING_SPACE_CURSOR_INSET_PX = 2;

test.describe('TreeRoot drop level clamp', () => {
    // A cursor over the leading space maps below the row edge, which would outdent and refuse a drop into the last top-level folder.
    for (const dir of ['ltr', 'rtl'] as const) {
        test(`${dir}: dropping in the middle of a collapsed last folder at its inline start edge reparents into it`, async ({
            mount,
        }) => {
            const states: string[][] = [];
            const component = await mount(
                <div dir={dir} style={{ width: HARNESS_WIDTH_PX }}>
                    <TestHarness
                        reorderable
                        initial={collapsedLastFolderTree}
                        onChange={(state) => states.push(dropTopology(state))}
                    />
                </div>,
            );
            const source = component.getByRole('treeitem', { name: 'X' });
            const target = component.getByRole('treeitem', { name: 'F', exact: true });
            const box = await target.boundingBox();
            if (!box) {
                throw new Error('F row has no box');
            }
            let x = LEADING_SPACE_CURSOR_INSET_PX;
            if (dir === 'rtl') {
                x = box.width - LEADING_SPACE_CURSOR_INSET_PX;
            }
            await source.dragTo(target, { targetPosition: { x, y: box.height * INSIDE_DROP_Y_RATIO } });
            await expect.poll(() => states[states.length - 1]).toEqual(['f[f1,x]']);
        });
    }
});

type DragOverA2Params = {
    component: Locator;
    page: Page;
};

const dragOverA2AtChevronOfA = async ({ component, page }: DragOverA2Params) => {
    const source = await component.getByRole('treeitem', { name: 'X' }).boundingBox();
    const target = await component.getByRole('treeitem', { name: 'a2', exact: true }).boundingBox();
    const chevronA = await component
        .getByRole('treeitem', { name: 'A', exact: true })
        .locator(CHEVRON_SELECTOR)
        .first()
        .boundingBox();
    const chevronA2 = await component
        .getByRole('treeitem', { name: 'a2', exact: true })
        .locator(CHEVRON_SELECTOR)
        .first()
        .boundingBox();
    if (!source || !target || !chevronA || !chevronA2) {
        throw new Error('missing row or chevron box');
    }
    const y = target.y + target.height * LOWER_HALF_Y_RATIO;

    await page.mouse.move(source.x + source.width / 2, source.y + source.height / 2);
    await page.mouse.down();
    await page.mouse.move(source.x + source.width / 2, source.y + source.height, { steps: 4 });
    await page.mouse.move(chevronA.x + chevronA.width / 2, y, { steps: 8 });
    // The browser reports the last move of a native drag late, so a second move settles the dragover.
    await page.mouse.move(chevronA.x + chevronA.width / 2, y);

    return async () => {
        await page.mouse.move(chevronA2.x + chevronA2.width / 2, y, { steps: 4 });
    };
};

test.describe('TreeRoot drag line follows the indent columns', () => {
    // The line reads the drop level while the cursor is still dragging, before any drop.
    for (const dir of ['ltr', 'rtl'] as const) {
        test(`${dir}: dragging over the chevron of A shows the drag line at indent 0px`, async ({ mount, page }) => {
            const component = await mount(
                <div dir={dir} style={{ width: HARNESS_WIDTH_PX }}>
                    <TestHarness reorderable initial={dropTree} />
                </div>,
            );

            await dragOverA2AtChevronOfA({ component, page });

            await expect(component.locator('[data-root-drop]')).toHaveCSS('--tree-drag-line-indent', '0px');
        });

        test(`${dir}: dragging from the chevron of A to the chevron of a2 moves the drag line from 0px to ${INDENT_STEP_PX}px`, async ({
            mount,
            page,
        }) => {
            const component = await mount(
                <div dir={dir} style={{ width: HARNESS_WIDTH_PX }}>
                    <TestHarness reorderable initial={dropTree} />
                </div>,
            );
            const dragLine = component.locator('[data-root-drop]');
            const moveToChevronOfA2 = await dragOverA2AtChevronOfA({ component, page });
            await expect(dragLine).toHaveCSS('--tree-drag-line-indent', '0px');

            await moveToChevronOfA2();

            await expect(dragLine).toHaveCSS('--tree-drag-line-indent', `${INDENT_STEP_PX}px`);
        });
    }
});
