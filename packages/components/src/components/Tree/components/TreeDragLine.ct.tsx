/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';

/**
 * `TreeDragLine` is a pure presentational component fed by `tree.getDragLineData()`.
 * It either renders nothing (when there is no active drag target) or an indicator line
 * positioned at the given `top`, starting under the chevron of the folder being dropped
 * into (`left` carries the drop level × 16px; the stylesheet adds the fixed row prefix)
 * and stretching to the tree's right edge.
 *
 * Mounting it directly here keeps the test independent of headless-tree's drag state
 * machine — drag execution itself is covered by `useTreeController` integration.
 */

test.describe('TreeDragLine', () => {
    test('renders nothing when given null data', async ({ mount }) => {
        const component = await mount('TreeDragLine/NothingWhenGivenNullData');
        // The component returns null, so no element with `aria-hidden` (the dragline's
        // only static attribute) exists.
        await expect(component.locator('[aria-hidden="true"]')).toHaveCount(0);
    });

    test('renders a positioned line when given top and left offsets', async ({ mount }) => {
        const component = await mount('TreeDragLine/PositionedLineWhenGivenTopAndLeftOffsets');
        const line = component.locator('[aria-hidden="true"]');
        await expect(line).toHaveCount(1);
        await expect(line).toHaveCSS('top', '42px');
        // Root-level drop (left 0): no target folder to align with — no indent at all.
        await expect(line).toHaveCSS('left', '0px');
    });

    test('keeps root-level drops full-width in multi-select mode', async ({ mount }) => {
        const component = await mount('TreeDragLine/KeepsRootLevelDropsFullWidthInMulti');
        const line = component.locator('[aria-hidden="true"]');
        await expect(line).toHaveCSS('left', '0px');
    });

    test('aligns the line with the target chevron: 32px drop level plus the 4px chevron offset', async ({ mount }) => {
        const component = await mount('TreeDragLine/AlignsTheLineWithTheTargetChevron32px');
        const line = component.locator('[aria-hidden="true"]');
        await expect(line).toHaveCSS('left', '36px');
        // The line still stretches to the tree's right edge.
        await expect(line).toHaveCSS('right', '0px');
    });

    test('shifts the line by the checkbox and handle columns in multi-select mode', async ({ mount }) => {
        const component = await mount('TreeDragLine/ShiftsTheLineByTheCheckboxAndHandle');
        const line = component.locator('[aria-hidden="true"]');
        await expect(line).toHaveCSS('left', '76px');
    });

    test('aligns the line from the inline start in RTL', async ({ mount }) => {
        const component = await mount('TreeDragLine/AlignsTheLineFromTheInlineStart');
        const line = component.locator('[aria-hidden="true"]');
        await expect(line).toHaveCSS('right', '36px');
        await expect(line).toHaveCSS('left', '0px');
    });

    test('shifts the line by the leading columns from the inline start in RTL multi-select', async ({ mount }) => {
        const component = await mount('TreeDragLine/ShiftsTheLineByTheLeadingColumns');
        const line = component.locator('[aria-hidden="true"]');
        await expect(line).toHaveCSS('right', '76px');
    });

    test('keeps root-level drops full-width in RTL', async ({ mount }) => {
        const component = await mount('TreeDragLine/KeepsRootLevelDropsFullWidthInRTL');
        const line = component.locator('[aria-hidden="true"]');
        await expect(line).toHaveCSS('right', '0px');
        await expect(line).toHaveCSS('left', '0px');
    });
});
