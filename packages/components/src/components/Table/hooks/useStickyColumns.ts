/* (c) Copyright Frontify Ltd., all rights reserved. */

import { createContext, useCallback, useContext, useLayoutEffect, useRef, type RefObject } from 'react';

type StickySide = 'start' | 'end';

const offsetVariable = (columnIndex: number): string => `--table-sticky-offset-${columnIndex}`;

export const StickyColumnsContext = createContext<() => void>(() => {});
StickyColumnsContext.displayName = 'Table.StickyColumnsContext';

const getColumnIndex = (cell: HTMLElement): number =>
    Array.prototype.indexOf.call(cell.parentElement?.children ?? [], cell);

// A visually hidden header has no column widths, so the first body row is measured instead.
const getMeasuredRow = (table: HTMLTableElement): Element | null => {
    const headerRow = table.querySelector(':scope > thead:not([data-hidden="true"]) > tr');
    return headerRow ?? table.querySelector(':scope > tbody > tr');
};

const getStickyCells = (row: Element | null, side: StickySide): HTMLElement[] => {
    if (!row) {
        return [];
    }
    return Array.from(row.querySelectorAll<HTMLElement>(`:scope > [data-sticky="${side}"]`));
};

const writeOffsets = (cells: HTMLElement[], offsets: Map<string, string>): void => {
    let offset = 0;
    for (const cell of cells) {
        offsets.set(offsetVariable(getColumnIndex(cell)), `${offset}px`);
        offset += cell.getBoundingClientRect().width;
    }
};

// Only the pinned cells of one row are observed, so the cost does not grow with the number of rows.
export const useStickyColumnOffsets = (tableRef: RefObject<HTMLTableElement | null>): (() => void) => {
    const updateRef = useRef<() => void>(() => {});
    const frameRef = useRef<number | undefined>(undefined);

    useLayoutEffect(() => {
        const table = tableRef.current;
        if (!table) {
            return;
        }

        let observedElements = new Set<Element>();
        let writtenVariables = new Set<string>();
        const observer = new ResizeObserver(() => update());

        const update = () => {
            const row = getMeasuredRow(table);
            const startCells = getStickyCells(row, 'start');
            const endCells = getStickyCells(row, 'end').reverse();

            const bodies = Array.from(table.querySelectorAll(':scope > tbody'));
            const nextObservedElements = new Set<Element>([...bodies, ...startCells, ...endCells]);
            for (const cell of observedElements) {
                if (!nextObservedElements.has(cell)) {
                    observer.unobserve(cell);
                }
            }
            for (const cell of nextObservedElements) {
                if (!observedElements.has(cell)) {
                    observer.observe(cell);
                }
            }
            observedElements = nextObservedElements;

            const offsets = new Map<string, string>();
            writeOffsets(startCells, offsets);
            writeOffsets(endCells, offsets);

            for (const variable of writtenVariables) {
                if (!offsets.has(variable)) {
                    table.style.removeProperty(variable);
                }
            }
            for (const [variable, value] of offsets) {
                table.style.setProperty(variable, value);
            }
            writtenVariables = new Set(offsets.keys());
        };

        updateRef.current = update;
        update();

        return () => {
            observer.disconnect();
            updateRef.current = () => {};
            if (frameRef.current !== undefined) {
                cancelAnimationFrame(frameRef.current);
                frameRef.current = undefined;
            }
        };
    }, [tableRef]);

    return useCallback(() => {
        if (frameRef.current !== undefined) {
            return;
        }
        frameRef.current = requestAnimationFrame(() => {
            frameRef.current = undefined;
            updateRef.current();
        });
    }, []);
};

export const useStickyCell = (
    cellRef: RefObject<HTMLTableCellElement | null>,
    sticky: StickySide | undefined,
): void => {
    const scheduleUpdate = useContext(StickyColumnsContext);
    const columnRef = useRef<string | undefined>(undefined);

    useLayoutEffect(() => {
        const cell = cellRef.current;
        if (!cell) {
            return;
        }

        const columnIndex = getColumnIndex(cell);
        const column = sticky === undefined ? undefined : `${sticky}-${columnIndex}`;
        if (column === columnRef.current) {
            return;
        }
        columnRef.current = column;

        if (sticky === undefined) {
            cell.style.removeProperty('--table-cell-sticky-offset');
        } else {
            cell.style.setProperty('--table-cell-sticky-offset', `var(${offsetVariable(columnIndex)}, 0px)`);
        }
        scheduleUpdate();
    });

    useLayoutEffect(() => {
        if (sticky === undefined) {
            return;
        }
        return () => scheduleUpdate();
    }, [sticky, scheduleUpdate]);
};
