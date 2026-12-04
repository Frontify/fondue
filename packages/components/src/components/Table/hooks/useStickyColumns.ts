/* (c) Copyright Frontify Ltd., all rights reserved. */

import { useLayoutEffect, type RefObject } from 'react';

const STICKY_ATTRIBUTE = 'data-sticky';
const COLUMN_SPAN_ATTRIBUTE = 'colspan';
const STICKY_OFFSET = '--table-cell-sticky-offset';
const TABLE_SELECTOR = 'table';
const TABLE_PART_SELECTOR = 'table, thead, tbody, tfoot, tr, th, td';

type MeasuredCell = [cell: HTMLTableCellElement, width: number];

const readOffsets = (table: HTMLTableElement, observer?: ResizeObserver) => {
    const offsets = new Map<HTMLTableCellElement, number>();
    const widths = new Map<string, number>();

    for (const row of table.rows) {
        const sides: { start: MeasuredCell[]; end: MeasuredCell[] } = { start: [], end: [] };
        const section = row.parentElement?.tagName;
        let column = 0;

        for (const cell of row.cells) {
            const side = cell.getAttribute(STICKY_ATTRIBUTE);
            const firstColumn = column;
            column += cell.colSpan;

            if (side !== 'start' && side !== 'end') {
                continue;
            }

            // A hidden header uses a separate layout from the body.
            const range = `${section}:${firstColumn}:${column}`;
            let width = widths.get(range);

            if (width === undefined) {
                observer?.observe(cell, { box: 'border-box' });
                width = cell.getBoundingClientRect().width;
                widths.set(range, width);
            }

            sides[side].push([cell, width]);
        }

        for (const cells of [sides.start, sides.end.reverse()]) {
            let offset = 0;

            for (const [cell, width] of cells) {
                offsets.set(cell, offset);
                offset += width;
            }
        }
    }

    return offsets;
};

export const useStickyColumnOffsets = (tableRef: RefObject<HTMLTableElement | null>): void => {
    useLayoutEffect(() => {
        const table = tableRef.current;

        if (!table) {
            return;
        }

        let offsets = new Map<HTMLTableCellElement, number>();

        const update = (observer?: ResizeObserver) => {
            offsets = readOffsets(table, observer);

            for (const [cell, offset] of offsets) {
                cell.style.setProperty(STICKY_OFFSET, `${offset}px`);
            }
        };

        const resizeObserver = new ResizeObserver(() => update());
        const reset = () => {
            resizeObserver.disconnect();

            for (const cell of offsets.keys()) {
                cell.style.removeProperty(STICKY_OFFSET);
            }
        };
        const mutationObserver = new MutationObserver((records) => {
            const columnsChanged = records.some(
                ({ target }) =>
                    target instanceof Element &&
                    target.matches(TABLE_PART_SELECTOR) &&
                    target.closest(TABLE_SELECTOR) === table,
            );

            if (columnsChanged) {
                reset();
                update(resizeObserver);
            }
        });

        mutationObserver.observe(table, {
            attributeFilter: [STICKY_ATTRIBUTE, COLUMN_SPAN_ATTRIBUTE],
            childList: true,
            subtree: true,
        });
        update(resizeObserver);

        return () => {
            mutationObserver.disconnect();
            reset();
        };
    }, [tableRef]);
};
