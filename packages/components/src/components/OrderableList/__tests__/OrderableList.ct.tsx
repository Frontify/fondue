/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';

import {
    type CallOnSelectOnClick,
    type NotBeDraggableFromContentAreaWhenDisabled,
    type NotLeaveStaleAccessibilityAttributesOnTheItem,
    type ToggleSelectionOnClickWhenAlreadySelected,
} from './OrderableList.ct.fixtures';

const LIST_TEST_ID = 'fondue-orderable-list';
const ITEM_TEST_ID = 'fondue-orderable-list-item';

test.describe('OrderableList', () => {
    test.describe('rendering', () => {
        test('should render all items', async ({ mount }) => {
            const component = await mount('OrderableList/AllItems');

            await expect(component.getByText('Item 1')).toBeVisible();
            await expect(component.getByText('Item 2')).toBeVisible();
            await expect(component.getByText('Item 3')).toBeVisible();
        });

        test('should render items in the given order', async ({ mount }) => {
            const component = await mount('OrderableList/ItemsInTheGivenOrder');

            const items = component.locator(`[data-test-id="${ITEM_TEST_ID}"]`);
            await expect(items.nth(0)).toContainText('Item 3');
            await expect(items.nth(1)).toContainText('Item 1');
            await expect(items.nth(2)).toContainText('Item 2');
        });

        test('should render descriptions', async ({ mount }) => {
            const component = await mount('OrderableList/Descriptions');

            await expect(component.getByText('Description 1')).toBeVisible();
        });

        test('should render drag handles', async ({ mount }) => {
            const component = await mount('OrderableList/DragHandles');

            const handles = component.getByRole('button', { name: /Reorder/ });
            await expect(handles).toHaveCount(2);
        });

        test('should render decorator content', async ({ mount }) => {
            const component = await mount('OrderableList/DecoratorContent');

            await expect(component.getByText('A')).toBeVisible();
        });

        test('should render action items', async ({ mount }) => {
            const component = await mount('OrderableList/ActionItems');

            await expect(component.getByRole('button', { name: 'Delete' })).toBeVisible();
        });
    });

    test.describe('accessibility', () => {
        test('should have sortable list role description', async ({ mount }) => {
            const component = await mount('OrderableList/HaveSortableListRoleDescription');

            const list = component.locator(`[data-test-id="${LIST_TEST_ID}"]`);
            await expect(list).toHaveAttribute('aria-roledescription', 'sortable list');
            await expect(list).toHaveAttribute('aria-label', 'Sortable list');
        });

        test('should have sortable item role description', async ({ mount }) => {
            const component = await mount('OrderableList/HaveSortableItemRoleDescription');

            const items = component.locator(`[data-test-id="${ITEM_TEST_ID}"]`);
            await expect(items.nth(0)).toHaveAttribute('aria-roledescription', 'sortable item');
            await expect(items.nth(1)).toHaveAttribute('aria-roledescription', 'sortable item');
        });

        test('should label drag handles with item title', async ({ mount }) => {
            const component = await mount('OrderableList/LabelDragHandlesWithItemTitle');

            const handle = component.getByRole('button', { name: /Reorder/ });
            await expect(handle).toHaveAccessibleName('Reorder Item 1');
        });

        test('should set title and description ids for aria references', async ({ mount }) => {
            const component = await mount('OrderableList/Descriptions');

            const title = component.locator('#orderable-item-1-title');
            const description = component.locator('#orderable-item-1-description');
            await expect(title).toHaveText('Item 1');
            await expect(description).toHaveText('Description 1');
        });
    });

    test.describe('selection', () => {
        test('should render content as a button when selectable', async ({ mount }) => {
            const component = await mount('OrderableList/ContentAsAButtonWhenSelectable');

            const contentButton = component.locator('div[role="button"]');
            await expect(contentButton).toBeVisible();
            await expect(contentButton).toHaveAttribute('aria-pressed', 'false');
        });

        test('should call onSelect on click', async ({ mount }) => {
            let selectValue: boolean | null = null;
            const component = await mount<typeof CallOnSelectOnClick>('OrderableList/CallOnSelectOnClick', {
                onSelect: (v) => (selectValue = v),
            });

            await component.locator('div[role="button"]').click();
            expect(selectValue).toBe(true);
        });

        test('should call onSelect on Enter key', async ({ mount }) => {
            let selectValue: boolean | null = null;
            const component = await mount<typeof CallOnSelectOnClick>('OrderableList/CallOnSelectOnClick', {
                onSelect: (v) => (selectValue = v),
            });

            const contentButton = component.locator('div[role="button"]');
            await contentButton.focus();
            await contentButton.press('Enter');
            expect(selectValue).toBe(true);
        });

        test('should call onSelect on Space key', async ({ mount }) => {
            let selectValue: boolean | null = null;
            const component = await mount<typeof CallOnSelectOnClick>('OrderableList/CallOnSelectOnClick', {
                onSelect: (v) => (selectValue = v),
            });

            const contentButton = component.locator('div[role="button"]');
            await contentButton.focus();
            await contentButton.press('Space');
            expect(selectValue).toBe(true);
        });

        test('should show selected state', async ({ mount }) => {
            const component = await mount('OrderableList/ShowSelectedState');

            const item = component.locator(`[data-test-id="${ITEM_TEST_ID}"]`);
            await expect(item).toHaveAttribute('data-selected', 'true');
            await expect(item.locator('div[role="button"]')).toHaveAttribute('aria-pressed', 'true');
        });
    });

    test.describe('disabled', () => {
        test('should render disabled state', async ({ mount }) => {
            const component = await mount('OrderableList/DisabledState');

            const item = component.locator(`[data-test-id="${ITEM_TEST_ID}"]`);
            await expect(item).toHaveAttribute('data-disabled', 'true');
        });

        test('should apply disabled visual styles', async ({ mount }) => {
            const component = await mount('OrderableList/DisabledState');

            const content = component.locator(`[data-test-id="${ITEM_TEST_ID}"] > div`).first();
            await expect(content).toHaveCSS('opacity', '0.5');
        });

        test('should not be draggable from content area when disabled', async ({ mount, page }) => {
            const orderChanges: string[][] = [];
            const component = await mount<typeof NotBeDraggableFromContentAreaWhenDisabled>(
                'OrderableList/NotBeDraggableFromContentAreaWhenDisabled',
                {
                    onOrderChange: (order) => orderChanges.push(order),
                },
            );

            const disabledItem = component.locator(`[data-test-id="${ITEM_TEST_ID}"]`).nth(0);
            const targetItem = component.locator(`[data-test-id="${ITEM_TEST_ID}"]`).nth(2);

            const disabledBox = await disabledItem.boundingBox();
            const targetBox = await targetItem.boundingBox();

            if (!disabledBox || !targetBox) {
                throw new Error('Could not get bounding boxes');
            }

            // Attempt to drag the disabled item's content area
            await page.mouse.move(disabledBox.x + disabledBox.width / 2, disabledBox.y + disabledBox.height / 2);
            await page.mouse.down();
            await page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + targetBox.height / 2, {
                steps: 10,
            });
            await page.mouse.up();

            expect(orderChanges).toHaveLength(0);
        });

        test('should not be draggable from the drag handle when disabled', async ({ mount, page }) => {
            const orderChanges: string[][] = [];
            const component = await mount<typeof NotBeDraggableFromContentAreaWhenDisabled>(
                'OrderableList/NotBeDraggableFromContentAreaWhenDisabled',
                {
                    onOrderChange: (order) => orderChanges.push(order),
                },
            );

            const handle = component
                .locator(`[data-test-id="${ITEM_TEST_ID}"]`)
                .nth(0)
                .getByRole('button', {
                    name: /Reorder/,
                });
            const targetItem = component.locator(`[data-test-id="${ITEM_TEST_ID}"]`).nth(2);

            await expect(handle).toHaveAttribute('aria-disabled', 'true');

            const handleBox = await handle.boundingBox();
            const targetBox = await targetItem.boundingBox();

            if (!handleBox || !targetBox) {
                throw new Error('Could not get bounding boxes');
            }

            await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2);
            await page.mouse.down();
            await page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + targetBox.height / 2, {
                steps: 10,
            });
            await page.mouse.up();

            expect(orderChanges).toHaveLength(0);
        });

        test('should not leave stale accessibility attributes on the item after re-enabling', async ({ mount }) => {
            const component = await mount<typeof NotLeaveStaleAccessibilityAttributesOnTheItem>(
                'OrderableList/NotLeaveStaleAccessibilityAttributesOnTheItem',
                {
                    disabled: false,
                },
            );
            const item = component.locator(`[data-test-id="${ITEM_TEST_ID}"]`);
            const handle = item.getByRole('button', { name: /Reorder/ });

            await component.update({ disabled: true });
            await expect(item).toHaveAttribute('data-disabled', 'true');
            await expect(handle).toHaveAttribute('aria-disabled', 'true');

            await component.update({ disabled: false });
            await expect(item).not.toHaveAttribute('data-disabled');
            await expect(handle).toHaveAttribute('aria-disabled', 'false');
            await expect(item).not.toHaveAttribute('role');
            await expect(item).not.toHaveAttribute('aria-disabled');
            await expect(item).not.toHaveAttribute('tabindex');
        });
    });

    test.describe('spacing', () => {
        test('should set tight spacing', async ({ mount }) => {
            const component = await mount('OrderableList/SetTightSpacing');

            await expect(component.locator(`[data-test-id="${LIST_TEST_ID}"]`)).toHaveAttribute(
                'data-spacing',
                'tight',
            );
        });

        test('should set compact spacing', async ({ mount }) => {
            const component = await mount('OrderableList/SetCompactSpacing');

            await expect(component.locator(`[data-test-id="${LIST_TEST_ID}"]`)).toHaveAttribute(
                'data-spacing',
                'compact',
            );
        });

        test('should set comfortable spacing', async ({ mount }) => {
            const component = await mount('OrderableList/SetComfortableSpacing');

            await expect(component.locator(`[data-test-id="${LIST_TEST_ID}"]`)).toHaveAttribute(
                'data-spacing',
                'comfortable',
            );
        });
    });

    test.describe('direction', () => {
        test('should default to vertical', async ({ mount }) => {
            const component = await mount('OrderableList/HaveSortableListRoleDescription');

            await expect(component.locator(`[data-test-id="${LIST_TEST_ID}"]`)).toHaveAttribute(
                'data-direction',
                'vertical',
            );
        });

        test('should support horizontal direction', async ({ mount }) => {
            const component = await mount('OrderableList/SupportHorizontalDirection');

            await expect(component.locator(`[data-test-id="${LIST_TEST_ID}"]`)).toHaveAttribute(
                'data-direction',
                'horizontal',
            );
        });
    });

    test.describe('keyboard navigation', () => {
        test('should not add a tab stop for the content area of non-selectable items with a drag handle', async ({
            mount,
            page,
        }) => {
            const component = await mount('OrderableList/LabelDragHandlesWithItemTitle');

            await expect(component.locator(`[data-test-id="${ITEM_TEST_ID}"] > div[tabindex]`)).toHaveCount(0);
            await page.keyboard.press('Tab');
            await expect(component.getByRole('button')).toBeFocused();
        });

        test('should not double-focus when no drag handle is present', async ({ mount }) => {
            const component = await mount('OrderableList/HaveSortableListRoleDescription');

            const content = component.locator(`[data-test-id="${ITEM_TEST_ID}"] > div[tabindex="0"]`);
            await expect(content).toHaveCount(0);
        });
    });

    test.describe('custom handle', () => {
        test('should render custom handle content', async ({ mount }) => {
            const component = await mount('OrderableList/CustomHandleContent');

            await expect(component.getByText('Drag here')).toBeVisible();
        });

        test('should not render default drag handle when custom handle is used', async ({ mount }) => {
            const component = await mount('OrderableList/CustomHandleContent');

            const defaultHandles = component.getByRole('button', { name: /Reorder/ });
            await expect(defaultHandles).toHaveCount(0);
        });

        test('should render custom handle with asChild', async ({ mount }) => {
            const component = await mount('OrderableList/CustomHandleWithAsChild');

            await expect(component.getByRole('button', { name: 'Custom drag' })).toBeVisible();
        });
    });

    test.describe('live region announcements', () => {
        test('should render a live region for screen reader announcements', async ({ mount }) => {
            const component = await mount('OrderableList/HaveSortableListRoleDescription');

            const liveRegion = component.locator('[aria-live="polite"]');
            await expect(liveRegion).toHaveCount(1);
            await expect(liveRegion).toHaveAttribute('aria-atomic', 'true');
        });
    });

    test.describe('aria-label', () => {
        test('should use default aria-label', async ({ mount }) => {
            const component = await mount('OrderableList/HaveSortableListRoleDescription');

            const list = component.locator(`[data-test-id="${LIST_TEST_ID}"]`);
            await expect(list).toHaveAttribute('aria-label', 'Sortable list');
        });

        test('should support custom aria-label', async ({ mount }) => {
            const component = await mount('OrderableList/SupportCustomAriaLabel');

            const list = component.locator(`[data-test-id="${LIST_TEST_ID}"]`);
            await expect(list).toHaveAttribute('aria-label', 'Reorder layers');
        });
    });

    test.describe('selection state', () => {
        test('should not have data-selected attribute when item is not selectable', async ({ mount }) => {
            const component = await mount('OrderableList/HaveSortableListRoleDescription');

            const item = component.locator(`[data-test-id="${ITEM_TEST_ID}"]`);
            await expect(item).not.toHaveAttribute('data-selected');
        });

        test('should not render role="button" when item is not selectable', async ({ mount }) => {
            const component = await mount('OrderableList/HaveSortableListRoleDescription');

            const contentButton = component.locator('div[role="button"]');
            await expect(contentButton).toHaveCount(0);
        });

        test('should toggle selection on click when already selected', async ({ mount }) => {
            let selectValue: boolean | null = null;
            const component = await mount<typeof ToggleSelectionOnClickWhenAlreadySelected>(
                'OrderableList/ToggleSelectionOnClickWhenAlreadySelected',
                {
                    onSelect: (v) => (selectValue = v),
                },
            );

            await component.locator('div[role="button"]').click();
            expect(selectValue).toBe(false);
        });
    });
});
