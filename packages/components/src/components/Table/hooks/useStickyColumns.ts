/* (c) Copyright Frontify Ltd., all rights reserved. */

import { useLayoutEffect, type RefObject } from 'react';

const STICKY_ATTRIBUTE = 'data-sticky';
const COLUMN_SPAN_ATTRIBUTE = 'colspan';
const STICKY_OFFSET = '--table-cell-sticky-offset';
const TABLE_SELECTOR = 'table';
const TABLE_PART_SELECTOR = 'table, thead, tbody, tfoot, tr, th, td';

type MeasuredCell = [cell: HTMLTableCellElement, width: number];
type CellOffsets = Map<HTMLTableCellElement, number>;

const updateOffsets = (table: HTMLTableElement, offsets: CellOffsets, observer?: ResizeObserver) => {
    const widths = new Map<string, number>();
    offsets.clear();

    for (const row of table.rows) {
        const sides: { start: MeasuredCell[]; end: MeasuredCell[] } = { start: [], end: [] };
        const section = row.parentElement?.tagName;
        let columnEnd = 0;

        for (const cell of row.cells) {
            const side = cell.getAttribute(STICKY_ATTRIBUTE);
            const span = cell.colSpan;
            columnEnd += span;

            if (side !== 'start' && side !== 'end') {
                continue;
            }

            // A hidden header uses a separate layout from the body.
            const range = `${section}:${columnEnd}:${span}`;
            let width = widths.get(range);

            if (width === undefined) {
                observer?.observe(cell, { box: 'border-box' });
                width = cell.getBoundingClientRect().width;
                widths.set(range, width);
            }

            sides[side].push([cell, width]);
        }

        sides.end.reverse();

        for (const cells of [sides.start, sides.end]) {
            let offset = 0;

            for (const [cell, width] of cells) {
                offsets.set(cell, offset);
                offset += width;
            }
        }
    }

    for (const [cell, offset] of offsets) {
        cell.style.setProperty(STICKY_OFFSET, `${offset}px`);
    }
};

export const useStickyColumnOffsets = (tableRef: RefObject<HTMLTableElement | null>): void =>
    useLayoutEffect(() => {
        const table = tableRef.current;

        if (!table) {
            return;
        }

        const offsets = new Map<HTMLTableCellElement, number>();
        const resizeObserver = new ResizeObserver(() => updateOffsets(table, offsets));

        const reset = () => {
            resizeObserver.disconnect();

            for (const cell of offsets.keys()) {
                cell.style.removeProperty(STICKY_OFFSET);
            }
        };
        const mutationObserver = new MutationObserver((records) => {
            for (const { target } of records) {
                if (!(target instanceof Element) || !target.matches(TABLE_PART_SELECTOR)) {
                    continue;
                }

                if (target.closest(TABLE_SELECTOR) === table) {
                    reset();
                    updateOffsets(table, offsets, resizeObserver);
                    return;
                }
            }
        });

        mutationObserver.observe(table, {
            attributeFilter: [STICKY_ATTRIBUTE, COLUMN_SPAN_ATTRIBUTE],
            childList: true,
            subtree: true,
        });
        updateOffsets(table, offsets, resizeObserver);

        return () => {
            mutationObserver.disconnect();
            reset();
        };
    }, [tableRef]);
