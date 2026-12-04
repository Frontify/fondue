/* (c) Copyright Frontify Ltd., all rights reserved. */

import { useLayoutEffect, type RefObject } from 'react';

const STICKY_ATTRIBUTE = 'data-sticky';
const COLUMN_SPAN_ATTRIBUTE = 'colspan';
const STICKY_OFFSET = '--table-cell-sticky-offset';
const TABLE_SELECTOR = 'table';
const ROW_CONTAINER_SELECTOR = 'table, thead, tbody, tfoot, tr';

type ColumnWidth = {
    cell: HTMLTableCellElement;
    width: number;
};

type PinnedCell = Pick<ColumnWidth, 'cell'> & {
    widthSource: ColumnWidth;
};

export const useStickyColumnOffsets = (tableRef: RefObject<HTMLTableElement | null>): void => {
    useLayoutEffect(() => {
        const table = tableRef.current;

        if (!table) {
            return;
        }

        let pinnedGroups: PinnedCell[][] = [];
        const widthSources = new Map<string, ColumnWidth>();

        const updateOffsets = () => {
            for (const source of widthSources.values()) {
                source.width = source.cell.getBoundingClientRect().width;
            }

            for (const cells of pinnedGroups) {
                let offset = 0;

                for (const { cell, widthSource } of cells) {
                    cell.style.setProperty(STICKY_OFFSET, `${offset}px`);
                    offset += widthSource.width;
                }
            }
        };

        const resizeObserver = new ResizeObserver(updateOffsets);

        const clearOffsets = () => {
            for (const cells of pinnedGroups) {
                for (const { cell } of cells) {
                    cell.style.removeProperty(STICKY_OFFSET);
                }
            }
        };

        const updateCells = () => {
            resizeObserver.disconnect();
            clearOffsets();
            pinnedGroups = [];
            widthSources.clear();

            for (const row of table.rows) {
                const sides: { start: PinnedCell[]; end: PinnedCell[] } = { start: [], end: [] };
                const section = row.parentElement?.tagName;
                let column = 0;

                for (const cell of row.cells) {
                    const side = cell.getAttribute(STICKY_ATTRIBUTE);
                    const firstColumn = column;
                    column += cell.colSpan;

                    if (side !== 'start' && side !== 'end') {
                        continue;
                    }

                    // A hidden header has its own layout, so keep width sources within each section type.
                    const range = `${section}:${firstColumn}:${column}`;
                    let widthSource = widthSources.get(range);

                    if (!widthSource) {
                        widthSource = { cell, width: 0 };
                        widthSources.set(range, widthSource);
                        resizeObserver.observe(cell, { box: 'border-box' });
                    }

                    sides[side].push({ cell, widthSource });
                }

                if (sides.start.length > 0 || sides.end.length > 0) {
                    pinnedGroups.push(sides.start, sides.end.reverse());
                }
            }

            updateOffsets();
        };

        const mutationObserver = new MutationObserver((records) => {
            const columnsChanged = records.some(({ target, type }) => {
                if (!(target instanceof Element) || target.closest(TABLE_SELECTOR) !== table) {
                    return false;
                }

                return (
                    (type === 'attributes' && target instanceof HTMLTableCellElement) ||
                    (type === 'childList' && target.matches(ROW_CONTAINER_SELECTOR))
                );
            });

            if (columnsChanged) {
                updateCells();
            }
        });

        mutationObserver.observe(table, {
            attributeFilter: [STICKY_ATTRIBUTE, COLUMN_SPAN_ATTRIBUTE],
            childList: true,
            subtree: true,
        });
        updateCells();

        return () => {
            mutationObserver.disconnect();
            resizeObserver.disconnect();
            clearOffsets();
        };
    }, [tableRef]);
};
