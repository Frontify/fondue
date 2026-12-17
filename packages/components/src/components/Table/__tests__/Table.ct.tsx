/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/test';
import sinon from 'sinon';

import {
    type CycleThroughSortDirections,
    type HandleAllHeaderCellConfigurations,
    type HandleAllRowStatesAndInteractions,
    type HandleSortingFunctionality,
    type PinnedColumnsTable,
} from './Table.ct.fixtures';

test('should render basic table structure', async ({ mount }) => {
    const wrapper = await mount('Table/BasicTableStructure');
    const component = wrapper.getByTestId('table-root');

    await expect(component).toBeVisible();
    await expect(component.getByRole('columnheader')).toHaveCount(2);
});

test('should handle table layout modes', async ({ mount }) => {
    const wrapper = await mount('Table/HandleTableLayoutModes');
    const component = wrapper.getByTestId('table-root');

    await expect(component).toHaveAttribute('data-layout', 'fixed');
    await expect(component.locator('caption')).toHaveText('Table Caption');
});

test('should handle table font size small', async ({ mount }) => {
    const wrapper = await mount('Table/HandleTableFontSizeSmall');
    const component = wrapper.getByTestId('table-root');

    await expect(component).toHaveAttribute('data-font-size', 'medium');
});

test('should handle table font size medium', async ({ mount }) => {
    const wrapper = await mount('Table/HandleTableFontSizeMedium');
    const component = wrapper.getByTestId('table-root');

    await expect(component).toHaveAttribute('data-font-size', 'small');
});

test('should handle ARIA attributes', async ({ mount }) => {
    const wrapper = await mount('Table/HandleARIAAttributes');
    const component = wrapper.getByTestId('table-root');

    await expect(component).toHaveAttribute('aria-label', 'Test Table');
    await expect(component).toHaveAttribute('aria-describedby', 'table-desc');
});

test('should handle sticky header and ARIA attributes', async ({ mount }) => {
    const wrapper = await mount('Table/HandleStickyHeaderAndARIAAttributes');
    const component = wrapper.getByTestId('table-root');

    await expect(component.locator('thead')).toHaveAttribute('data-sticky', 'true');
    await expect(component.locator('thead')).toHaveAttribute('aria-label', 'Header Section');
    await expect(component.locator('thead')).toHaveAttribute('aria-busy', 'true');
});

test('should handle header with loading state', async ({ mount }) => {
    const wrapper = await mount('Table/HandleHeaderWithLoadingState');
    const component = wrapper.getByTestId('table-root');

    await expect(component.locator('thead')).toHaveAttribute('data-sticky', 'true');
    await expect(component.locator('th').getByTestId('fondue-loading-circle')).toBeVisible();
});

test('should set aria-busy on the body', async ({ mount }) => {
    const wrapper = await mount('Table/SetAriaBusyOnTheBody');
    const component = wrapper.getByTestId('table-root');

    await expect(component.locator('tbody')).toHaveAttribute('aria-busy', 'true');
});

test('should handle all HeaderCell configurations', async ({ mount }) => {
    const onSortChange = sinon.spy();
    const wrapper = await mount<typeof HandleAllHeaderCellConfigurations>('Table/HandleAllHeaderCellConfigurations', {
        onSortChange,
    });
    const component = wrapper.getByTestId('table-root');

    const headerCell = component.locator('th');
    await expect(headerCell).toHaveAttribute('scope', 'col');
    await expect(headerCell).toHaveAttribute('style', /width: 100px/);
    await expect(headerCell).toHaveAttribute('data-align', 'right');
    await expect(headerCell).toHaveAttribute('data-truncate', 'true');
    await expect(headerCell).toHaveAttribute('data-no-shrink', 'true');
});

test('should handle all row states and interactions', async ({ mount }) => {
    const onClick = sinon.spy();
    const onButtonClick = sinon.spy();
    const wrapper = await mount<typeof HandleAllRowStatesAndInteractions>('Table/HandleAllRowStatesAndInteractions', {
        onClick,
        onButtonClick,
    });
    const component = wrapper.getByTestId('table-root');

    const firstRow = component.locator('tr').nth(0);
    await expect(firstRow).toHaveAttribute('data-disabled', 'true');
    await expect(firstRow).toHaveAttribute('aria-label', 'Test Row');

    const secondRow = component.locator('tr').nth(1);
    await expect(secondRow).toHaveAttribute('data-selected', 'true');

    const thirdRow = component.locator('tr').nth(2);
    await expect(thirdRow).toHaveAttribute('role', 'button');
    await thirdRow.click();
    sinon.assert.calledOnce(onClick);

    const fourthRow = component.locator('tr').nth(3);
    const button = fourthRow.locator('button');
    await button.click();
    sinon.assert.calledOnce(onClick);
    sinon.assert.calledOnce(onButtonClick);

    const fifthRow = component.locator('tr').nth(4);
    const input = fifthRow.locator('input');
    await input.click();
    await input.press('Space');
    await input.press('Enter');
    sinon.assert.calledOnce(onClick);
});

test('should handle all cell configurations', async ({ mount }) => {
    const wrapper = await mount('Table/HandleAllCellConfigurations');
    const component = wrapper.getByTestId('table-root');

    const cell = component.locator('td');
    await expect(cell).toHaveAttribute('data-truncate', 'true');
    await expect(cell).toHaveAttribute('data-align', 'center');
    await expect(cell).toHaveAttribute('aria-label', 'Test Cell');
});

test('should cycle through sort directions', async ({ mount }) => {
    const onSortChange = sinon.spy();

    const wrapper = await mount<typeof CycleThroughSortDirections>('Table/CycleThroughSortDirections', {
        onSortChange,
    });
    const component = wrapper.getByTestId('table-root');

    const sortButton = component.getByRole('button');

    await sortButton.click();
    sinon.assert.calledWith(onSortChange, 'ascending');
});

test('should handle sorting functionality', async ({ mount }) => {
    const onSortChange = sinon.spy();
    const wrapper = await mount<typeof HandleSortingFunctionality>('Table/HandleSortingFunctionality', {
        onSortChange,
    });
    const component = wrapper.getByTestId('table-root');

    await component.getByRole('button').click();
    sinon.assert.calledOnceWithExactly(onSortChange, 'descending');
});

test('should handle keyboard navigation', async ({ mount, page }) => {
    const wrapper = await mount('Table/HandleKeyboardNavigation');
    const component = wrapper.getByTestId('table-root');

    await page.keyboard.press('Tab');
    await expect(component.getByRole('row').first()).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(component.getByRole('button').first()).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(component.getByRole('row').nth(1)).toBeFocused();

    await page.keyboard.press('ArrowUp');
    await expect(component.getByRole('row').nth(0)).toBeFocused();

    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(component.getByRole('row').nth(2)).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(component.getByTestId('action-btn-2')).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(component.getByTestId('action-btn-3')).toBeFocused();
});

test('should skip rows that are not focusable when tabbing', async ({ mount, page }) => {
    const wrapper = await mount('Table/SkipRowsThatAreNotFocusableWhenTabbing');

    await expect(wrapper.getByTestId('row-1')).not.toHaveAttribute('tabindex');

    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(wrapper.getByTestId('checkbox-1')).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(wrapper.getByTestId('checkbox-2')).toBeFocused();
});

test('should set title when content is truncated', async ({ mount }) => {
    const wrapper = await mount('Table/SetTitleWhenContentIsTruncated');
    const component = wrapper.getByTestId('table-root');

    const headerCell = component.locator('th');
    await expect(headerCell).toHaveAttribute(
        'title',
        'This is a very long header cell content that should definitely get truncated',
    );

    const rowCell = component.locator('td');
    await expect(rowCell).toHaveAttribute(
        'title',
        'This is a very long row cell content that should definitely get truncated',
    );
});

test('should set title on sortable header cell when content is truncated', async ({ mount }) => {
    const wrapper = await mount('Table/SetTitleOnSortableHeaderCellWhenContent');
    const component = wrapper.getByTestId('table-root');

    const headerCellText = component.locator('th button span');
    await expect(headerCellText).toHaveAttribute(
        'title',
        'This is a very long header cell content that should definitely get truncated',
    );
});

test('should set data-has-horizontal-overflow when content overflows', async ({ mount }) => {
    const wrapper = await mount('Table/SetDataHasHorizontalOverflowWhenContentOverflows');
    const component = wrapper.getByTestId('table-root');

    await expect(component).toHaveAttribute('data-has-horizontal-overflow', 'true');
});

test('should not set data-has-horizontal-overflow when content does not overflow', async ({ mount }) => {
    const wrapper = await mount('Table/NotSetDataHasHorizontalOverflowWhenContent');
    const component = wrapper.getByTestId('table-root');

    await expect(component).toHaveAttribute('data-has-horizontal-overflow', 'false');
});

test('should repeat the selected row highlight on sticky cells', async ({ mount }) => {
    const wrapper = await mount('Table/RepeatTheSelectedRowHighlightOnStickyCells');
    const rows = wrapper.getByTestId('table-root').locator('tbody tr');
    const highlight = /245, 204, 255/;

    await expect(rows.nth(0).locator('td').first()).toHaveCSS('background-image', highlight);
    await expect(rows.nth(0).locator('td').last()).toHaveCSS('background-image', highlight);
    await expect(rows.nth(1).locator('td').first()).not.toHaveCSS('background-image', highlight);
});

test('should repeat the hover highlight of an interactive row on sticky cells', async ({ mount }) => {
    const wrapper = await mount('Table/RepeatTheHoverHighlightOfAnInteractiveRow');
    const row = wrapper.getByTestId('table-root').locator('tbody tr');
    const dim = /248, 248, 245/;

    await expect(row.locator('td').first()).not.toHaveCSS('background-image', dim);
    await row.locator('td').last().hover();
    await expect(row.locator('td').first()).toHaveCSS('background-image', dim);
});

test('should keep several pinned columns in place when scrolling horizontally', async ({ mount }) => {
    const wrapper = await mount('Table/PinnedColumnsTable');
    const scroller = wrapper.getByTestId('scroller');
    const cells = wrapper.getByTestId('table-root').locator('tbody td');
    const scrollerBox = await scroller.boundingBox();

    await scroller.evaluate((element) => element.scrollTo({ left: 300 }));

    const selectBox = await cells.nth(0).boundingBox();
    const nameBox = await cells.nth(1).boundingBox();
    const actionsBox = await cells.nth(6).boundingBox();

    expect(selectBox?.x).toBeCloseTo(scrollerBox?.x ?? 0, 0);
    expect(nameBox?.x).toBeCloseTo((scrollerBox?.x ?? 0) + 80, 0);
    expect((actionsBox?.x ?? 0) + (actionsBox?.width ?? 0)).toBeLessThanOrEqual(
        (scrollerBox?.x ?? 0) + (scrollerBox?.width ?? 0),
    );
    await expect(cells.nth(2)).toHaveCSS('position', 'static');
});

test('should move the next pinned column when a pinned column changes width', async ({ mount }) => {
    const wrapper = await mount<typeof PinnedColumnsTable>('Table/PinnedColumnsTable');
    const scroller = wrapper.getByTestId('scroller');
    const cells = wrapper.getByTestId('table-root').locator('tbody td');
    const scrollerBox = await scroller.boundingBox();

    await wrapper.update({ selectWidth: '120px' });
    await scroller.evaluate((element) => element.scrollTo({ left: 300 }));

    await expect(cells.nth(1)).toHaveCSS('inset-inline-start', '120px');
    const nameBox = await cells.nth(1).boundingBox();

    expect(nameBox?.x).toBeCloseTo((scrollerBox?.x ?? 0) + 120, 0);
});

test('should draw the divider only next to the scrolling columns', async ({ mount }) => {
    const wrapper = await mount('Table/PinnedColumnsTable');
    const cells = wrapper.getByTestId('table-root').locator('tbody td');

    await expect(wrapper.getByTestId('table-root')).toHaveAttribute('data-has-horizontal-overflow', 'true');
    await expect(cells.nth(0)).toHaveCSS('border-inline-end-width', '0px');
    await expect(cells.nth(1)).toHaveCSS('border-inline-end-width', '1px');
    await expect(cells.nth(6)).toHaveCSS('border-inline-start-width', '1px');
});
