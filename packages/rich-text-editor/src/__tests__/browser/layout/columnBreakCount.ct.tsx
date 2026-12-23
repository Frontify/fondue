/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Locator } from '@playwright/test';

import { ColumnBreakCountFrame, type ColumnBreakCountDocument } from './ColumnBreakCountFrame';

// Only the first `columns - 1` column breaks start a column, as in the legacy editor: later breaks stay in the document and start none.

const SURFACES = ['renderer', 'renderer-content', 'editor'] as const;

const HOST_WIDTH = 900;
const ROOMY_WIDTH = 900;

/** How far two paragraphs of one row may differ in top, in pixels. */
const SAME_ROW_TOLERANCE = 2;

type Box = NonNullable<Awaited<ReturnType<Locator['boundingBox']>>>;

const boxOf = async (locator: Locator): Promise<Box> => {
    const box = await locator.boundingBox();
    if (box === null) {
        throw new Error(`${locator.toString()} has no box on the page`);
    }

    return box;
};

/** Which paragraphs sit in the same column as the one before them. */
type Placement = {
    columns: number;
    collapse: boolean;
    width: number;
    /** The paragraphs, by name, that start a new column to the right of the one before. */
    startsColumn: { second: boolean; third: boolean; fourth: boolean };
};

const CASES: readonly Placement[] = [
    { columns: 1, collapse: false, width: HOST_WIDTH, startsColumn: { second: false, third: false, fourth: false } },
    { columns: 2, collapse: false, width: HOST_WIDTH, startsColumn: { second: true, third: false, fourth: false } },
    { columns: 3, collapse: false, width: HOST_WIDTH, startsColumn: { second: true, third: true, fourth: false } },
    { columns: 4, collapse: false, width: HOST_WIDTH, startsColumn: { second: true, third: true, fourth: true } },
    { columns: 2, collapse: true, width: ROOMY_WIDTH, startsColumn: { second: true, third: false, fourth: false } },
];

const collapseSuffix = (collapse: boolean): string => {
    if (collapse) {
        return 'with collapse';
    }

    return 'without collapse';
};

const expectNextColumn = (previous: Box, next: Box): void => {
    expect(next.x).toBeGreaterThan(previous.x);
    expect(Math.abs(next.y - previous.y)).toBeLessThanOrEqual(SAME_ROW_TOLERANCE);
};

const expectSameColumnBelow = (previous: Box, next: Box): void => {
    expect(next.x).toBe(previous.x);
    expect(next.y).toBeGreaterThan(previous.y);
};

const expectPlacement = (previous: Box, next: Box, startsColumn: boolean): void => {
    if (startsColumn) {
        expectNextColumn(previous, next);
        return;
    }

    expectSameColumnBelow(previous, next);
};

const hasNoSidewaysOverflow = (element: Locator): Promise<boolean> =>
    element.evaluate((host) => {
        const root = host.firstElementChild;
        if (root === null) {
            throw new Error('The host has no root element');
        }

        return host.scrollWidth <= host.clientWidth && root.scrollWidth <= root.clientWidth;
    });

for (const surface of SURFACES) {
    test.describe(`the column breaks in the ${surface}`, () => {
        for (const { columns, collapse, width, startsColumn } of CASES) {
            test(`of ${columns} columns in ${width}px start the columns they should ${collapseSuffix(collapse)}`, async ({
                mount,
            }) => {
                const component = await mount(
                    <ColumnBreakCountFrame columns={columns} collapse={collapse} width={width} />,
                );
                const host = component.getByTestId(surface);
                const first = await boxOf(host.getByText('First', { exact: true }));
                const second = await boxOf(host.getByText('Second', { exact: true }));
                const third = await boxOf(host.getByText('Third', { exact: true }));
                const fourth = await boxOf(host.getByText('Fourth', { exact: true }));

                expectPlacement(first, second, startsColumn.second);
                expectPlacement(second, third, startsColumn.third);
                expectPlacement(third, fourth, startsColumn.fourth);
                expect(await hasNoSidewaysOverflow(host)).toBe(true);
            });
        }
    });
}

const BREAK_AFTER_LAST_BLOCK: ColumnBreakCountDocument = {
    version: 1,
    blocks: [
        { type: 'paragraph', children: [{ text: 'First' }] },
        { type: 'columnBreak' },
        { type: 'paragraph', children: [{ text: 'Second' }] },
        { type: 'columnBreak' },
    ],
};

/** The columns of the break after the last block: the count 2 leaves that break inactive, the count 3 makes it the last active one. */
const TRAILING_BREAK_COLUMNS = [2, 3] as const;

for (const surface of SURFACES) {
    for (const columns of TRAILING_BREAK_COLUMNS) {
        test(`a column break after the last block of ${columns} columns adds no empty trailing column in the ${surface}`, async ({
            mount,
        }) => {
            const component = await mount(
                <ColumnBreakCountFrame
                    columns={columns}
                    collapse={false}
                    width={HOST_WIDTH}
                    value={BREAK_AFTER_LAST_BLOCK}
                />,
            );
            const host = component.getByTestId(surface);
            const first = await boxOf(host.getByText('First', { exact: true }));
            const second = await boxOf(host.getByText('Second', { exact: true }));
            const hostBox = await boxOf(host);

            expectNextColumn(first, second);
            expect(second.x + second.width).toBeLessThanOrEqual(hostBox.x + hostBox.width);
            expect(await hasNoSidewaysOverflow(host)).toBe(true);
        });
    }
}

const PUBLISHED_SURFACES = ['renderer', 'renderer-content'] as const;

test('a column break past the count is a dotted line in the editor', async ({ mount }) => {
    const component = await mount(<ColumnBreakCountFrame columns={2} collapse={false} width={HOST_WIDTH} />);
    const breaks = component.getByTestId('editor').getByRole('separator');

    await expect(breaks).toHaveCount(3);
    await expect(breaks.nth(0)).toHaveCSS('border-top-style', 'dashed');
    await expect(breaks.nth(1)).toHaveCSS('border-top-style', 'dotted');
    await expect(breaks.nth(1)).toBeVisible();
    await expect(breaks.nth(2)).toHaveCSS('border-top-style', 'dotted');
    await expect(breaks.nth(2)).toBeVisible();
});

for (const surface of PUBLISHED_SURFACES) {
    test(`a column break past the count draws nothing in the ${surface}`, async ({ mount }) => {
        const component = await mount(<ColumnBreakCountFrame columns={2} collapse={false} width={HOST_WIDTH} />);
        const breaks = component.getByTestId(surface).getByRole('separator', { includeHidden: true });

        await expect(breaks).toHaveCount(3);
        await expect(breaks.nth(0)).toHaveCSS('display', 'block');
        await expect(breaks.nth(1)).toHaveCSS('display', 'none');
        await expect(breaks.nth(2)).toHaveCSS('display', 'none');
    });
}

for (const surface of PUBLISHED_SURFACES) {
    test(`an active column break draws no line in the ${surface}`, async ({ mount }) => {
        const component = await mount(<ColumnBreakCountFrame columns={2} collapse={false} width={HOST_WIDTH} />);
        const breaks = component.getByTestId(surface).getByRole('separator', { includeHidden: true });

        await expect(breaks.nth(0)).toHaveCSS('border-top-style', 'none');
    });
}
