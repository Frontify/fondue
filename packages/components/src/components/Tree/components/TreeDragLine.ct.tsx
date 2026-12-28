/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';

import { Tree } from '../Tree';

import { DragLineHarness } from './testutils/DragLineHarness';

/**
 * `TreeDragLine` is a pure presentational component fed by `tree.getDragLineData()`.
 * It either renders nothing (when there is no active drag target) or an indicator line
 * positioned at the given `top`, starting under the chevron of the folder being dropped
 * into (`left` carries the drop level × 20px; the stylesheet adds the fixed row prefix)
 * and stretching to the tree's right edge.
 *
 * Mounting it directly here keeps the test independent of headless-tree's drag state
 * machine — drag execution itself is covered by `useTreeController` integration.
 */

test.describe('TreeDragLine', () => {
    test('renders nothing when given null data', async ({ mount }) => {
        const component = await mount(<DragLineHarness data={null} multiSelect={false} />);
        // The component returns null, so no element with `aria-hidden` (the dragline's
        // only static attribute) exists.
        await expect(component.locator('[aria-hidden="true"]')).toHaveCount(0);
    });

    test('renders a positioned line when given top and left offsets', async ({ mount }) => {
        const component = await mount(<DragLineHarness data={{ top: 42, left: 0 }} multiSelect={false} />);
        const line = component.locator('[aria-hidden="true"]');
        await expect(line).toHaveCount(1);
        await expect(line).toHaveCSS('top', '42px');
        // Root-level drop (left 0): no target folder to align with — no indent at all.
        await expect(line).toHaveCSS('left', '0px');
    });

    test('keeps root-level drops full-width in multi-select mode', async ({ mount }) => {
        const component = await mount(<DragLineHarness data={{ top: 42, left: 0 }} multiSelect={true} />);
        const line = component.locator('[aria-hidden="true"]');
        await expect(line).toHaveCSS('left', '0px');
    });

    test('aligns the line with the target chevron of a level-1 folder for a level-2 drop', async ({ mount }) => {
        const component = await mount(<DragLineHarness data={{ top: 42, left: 40 }} multiSelect={false} />);
        const line = component.locator('[aria-hidden="true"]');
        await expect(line).toHaveCSS('left', '40px');
        // The line still stretches to the tree's right edge.
        await expect(line).toHaveCSS('right', '0px');
    });

    test('shifts the line by the checkbox and handle columns in multi-select mode', async ({ mount }) => {
        const component = await mount(<DragLineHarness data={{ top: 42, left: 40 }} multiSelect={true} />);
        const line = component.locator('[aria-hidden="true"]');
        await expect(line).toHaveCSS('left', '76px');
    });

    test('starts under the chevron of the target folder while dragging in multi-select', async ({ mount, page }) => {
        const component = await mount(
            <Tree.Root multiSelect reorderable>
                <Tree.Folder id="f" isExpanded>
                    <Tree.FolderHeader>
                        <Tree.Label>Folder</Tree.Label>
                    </Tree.FolderHeader>
                    <Tree.Item id="1">
                        <Tree.Label>First</Tree.Label>
                    </Tree.Item>
                    <Tree.Item id="2">
                        <Tree.Label>Second</Tree.Label>
                    </Tree.Item>
                </Tree.Folder>
            </Tree.Root>,
        );
        const folder = component.getByRole('treeitem', { name: /Folder/ });
        const chevronBox = await folder.locator('span[class*="chevron"]').boundingBox();
        const firstBox = await component.getByRole('treeitem', { name: /First/ }).boundingBox();
        const secondBox = await component.getByRole('treeitem', { name: /Second/ }).boundingBox();
        if (chevronBox === null || firstBox === null || secondBox === null) {
            throw new Error('the tree did not render its rows');
        }

        await page.mouse.move(secondBox.x + secondBox.width / 2, secondBox.y + secondBox.height / 2);
        await page.mouse.down();
        await page.mouse.move(firstBox.x + firstBox.width / 2, firstBox.y + 2, { steps: 10 });

        const line = component.locator('div[class*="dragline"]');
        const lineStart = async () => {
            const box = await line.boundingBox();
            return box?.x;
        };
        await expect.poll(lineStart).toBeCloseTo(chevronBox.x);
        await page.mouse.up();
    });

    test('aligns the line from the inline start in RTL', async ({ mount }) => {
        const component = await mount(<DragLineHarness dir="rtl" data={{ top: 42, left: 40 }} multiSelect={false} />);
        const line = component.locator('[aria-hidden="true"]');
        await expect(line).toHaveCSS('right', '40px');
        await expect(line).toHaveCSS('left', '0px');
    });

    test('shifts the line by the leading columns from the inline start in RTL multi-select', async ({ mount }) => {
        const component = await mount(<DragLineHarness dir="rtl" data={{ top: 42, left: 40 }} multiSelect={true} />);
        const line = component.locator('[aria-hidden="true"]');
        await expect(line).toHaveCSS('right', '76px');
    });

    test('keeps root-level drops full-width in RTL', async ({ mount }) => {
        const component = await mount(<DragLineHarness dir="rtl" data={{ top: 42, left: 0 }} multiSelect={false} />);
        const line = component.locator('[aria-hidden="true"]');
        await expect(line).toHaveCSS('right', '0px');
        await expect(line).toHaveCSS('left', '0px');
    });
});
