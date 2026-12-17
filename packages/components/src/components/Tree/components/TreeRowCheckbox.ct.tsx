/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';

import {
    type CheckingAFolderWithNoLoadedChildrenFires,
    type ClickingTheCheckboxDoesNotBubble,
} from './TreeRowCheckbox.ct.fixtures';

/**
 * TreeRowCheckbox is rendered only in multiSelect mode. Verified through `<Tree.Root>`
 * because the checkbox depends on headless-tree's roving tabindex and CheckedState
 * derivation, which are wired by the controller.
 */

test.describe('TreeRowCheckbox', () => {
    test('renders one checkbox per row in multi-select mode', async ({ mount }) => {
        const component = await mount('TreeRowCheckbox/OneCheckboxPerRowInMultiSelectMode');
        await expect(component.getByRole('checkbox')).toHaveCount(2);
    });

    test('clicking the checkbox does not bubble to the row click handler', async ({ mount }) => {
        let rowClicks = 0;
        const component = await mount<typeof ClickingTheCheckboxDoesNotBubble>(
            'TreeRowCheckbox/ClickingTheCheckboxDoesNotBubble',
            {
                onClick: () => (rowClicks += 1),
            },
        );

        await component.getByRole('checkbox').click();
        expect(rowClicks).toBe(0);
    });

    test('a folder whose descendants are partially selected reports aria-checked="mixed"', async ({ mount }) => {
        const component = await mount('TreeRowCheckbox/AFolderWhoseDescendantsArePartiallySelectedReports');

        await expect(component.getByRole('treeitem', { name: /Folder/ })).toHaveAttribute('aria-checked', 'mixed');
    });

    test('a folder whose descendants are all selected reports aria-checked="true"', async ({ mount }) => {
        const component = await mount('TreeRowCheckbox/AFolderWhoseDescendantsAreAllSelectedReports');

        await expect(component.getByRole('treeitem', { name: /Folder/ })).toHaveAttribute('aria-checked', 'true');
    });

    test('checking a folder with no loaded children fires its own onSelectChange', async ({ mount }) => {
        const calls: boolean[] = [];
        const component = await mount<typeof CheckingAFolderWithNoLoadedChildrenFires>(
            'TreeRowCheckbox/CheckingAFolderWithNoLoadedChildrenFires',
            {
                onSelectChange: (isSelected) => calls.push(isSelected),
            },
        );

        await component.getByRole('checkbox').click();
        expect(calls).toEqual([true]);
    });

    test('a checked folder with no loaded children reports aria-checked="true"', async ({ mount }) => {
        const component = await mount('TreeRowCheckbox/ACheckedFolderWithNoLoadedChildrenReports');

        await expect(component.getByRole('treeitem', { name: /Lazy/ })).toHaveAttribute('aria-checked', 'true');
    });

    test('a checked collapsed subfolder counts toward its ancestor aria-checked="mixed"', async ({ mount }) => {
        const component = await mount('TreeRowCheckbox/ACheckedCollapsedSubfolderCountsTowardItsAncestor');

        await expect(component.getByRole('treeitem', { name: /Group/ })).toHaveAttribute('aria-checked', 'mixed');
    });
});
