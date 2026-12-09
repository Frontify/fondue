/* (c) Copyright Frontify Ltd., all rights reserved. */

import { useLayoutEffect, type RefObject } from 'react';

const STICKY_ATTRIBUTE = 'data-sticky';
const COLUMN_SPAN_ATTRIBUTE = 'colspan';
const STICKY_OFFSET = '--table-cell-sticky-offset';
const TABLE_SELECTOR = 'table';
const TABLE_PART_SELECTOR = 'table, thead, tbody, tfoot, tr, th, td';

type MeasuredCell = [cell: HTMLTableCellElement, width: number];
type CellOffsets = Map<HTMLTableCellElement, number>;

type StickyState = {
    offsets: CellOffsets;
    observedCells: Set<HTMLTableCellElement>;
};

const syncObservedCells = (
    observer: ResizeObserver,
    observedCells: Set<HTMLTableCellElement>,
    measuredCells: Set<HTMLTableCellElement>,
) => {
    for (const cell of observedCells) {
        if (!measuredCells.has(cell)) {
            observer.unobserve(cell);
            observedCells.delete(cell);
        }
    }

    // Observing a cell queues a resize notification, so only cells that are new to the observer are observed.
    for (const cell of measuredCells) {
        if (!observedCells.has(cell)) {
            observer.observe(cell, { box: 'border-box' });
            observedCells.add(cell);
        }
    }
};

const writeOffsets = (previousOffsets: CellOffsets, nextOffsets: CellOffsets) => {
    for (const cell of previousOffsets.keys()) {
        if (!nextOffsets.has(cell)) {
            cell.style.removeProperty(STICKY_OFFSET);
        }
    }

    for (const [cell, offset] of nextOffsets) {
        if (previousOffsets.get(cell) !== offset) {
            cell.style.setProperty(STICKY_OFFSET, `${offset}px`);
        }
    }
};

const updateOffsets = (table: HTMLTableElement, state: StickyState, observer: ResizeObserver) => {
    const widths = new Map<string, number>();
    const measuredCells = new Set<HTMLTableCellElement>();
    const offsets: CellOffsets = new Map();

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
                measuredCells.add(cell);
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

    syncObservedCells(observer, state.observedCells, measuredCells);
    writeOffsets(state.offsets, offsets);
    state.offsets = offsets;
};

export const useStickyColumnOffsets = (tableRef: RefObject<HTMLTableElement | null>): void =>
    useLayoutEffect(() => {
        const table = tableRef.current;

        if (!table) {
            return;
        }

        const state: StickyState = { offsets: new Map(), observedCells: new Set() };
        const resizeObserver = new ResizeObserver(() => updateOffsets(table, state, resizeObserver));
        const mutationObserver = new MutationObserver((records) => {
            for (const { target } of records) {
                if (!(target instanceof Element) || !target.matches(TABLE_PART_SELECTOR)) {
                    continue;
                }

                if (target.closest(TABLE_SELECTOR) === table) {
                    updateOffsets(table, state, resizeObserver);
                    return;
                }
            }
        });

        mutationObserver.observe(table, {
            attributeFilter: [STICKY_ATTRIBUTE, COLUMN_SPAN_ATTRIBUTE],
            childList: true,
            subtree: true,
        });
        updateOffsets(table, state, resizeObserver);

        return () => {
            mutationObserver.disconnect();
            resizeObserver.disconnect();
            writeOffsets(state.offsets, new Map());
        };
    }, [tableRef]);
