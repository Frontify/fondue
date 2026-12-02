/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconArrowBidirectional, IconArrowDown, IconArrowUp } from '@frontify/fondue-icons';
import {
    forwardRef,
    useEffect,
    useMemo,
    useRef,
    useState,
    type AriaAttributes,
    type ComponentProps,
    type CSSProperties,
    type KeyboardEvent,
    type MouseEvent,
    type ReactElement,
    type ReactNode,
} from 'react';

import { useSyncRefs } from '#/hooks/useSyncRefs';
import { useTextTruncation } from '#/hooks/useTextTruncation';
import { useTranslation } from '#/hooks/useTranslation';
import { type CommonAriaAttrs } from '#/utilities/types';

import { Box } from '../Box/Box';
import { LoadingCircle } from '../LoadingCircle/LoadingCircle';

import styles from './styles/table.module.scss';
import { handleKeyDown, shouldIgnoreRowClick, shouldIgnoreRowKeyDown } from './utils';

/**
 * Any other attribute of the underlying element, such as `style`, `data-*` attributes or event handlers,
 * is forwarded to it. `className` is not, and props the table sets itself are left out.
 */
type TablePassThroughProps<
    Element extends 'table' | 'thead' | 'tbody' | 'tr' | 'th' | 'td',
    OwnProps extends string,
> = Omit<ComponentProps<Element>, 'ref' | 'className' | OwnProps>;

type TableRootProps = {
    /**
     * Whether the table should have a fixed or auto layout
     * @default 'auto'
     */
    layout?: 'auto' | 'fixed';
    /**
     * Font size of the table content
     * @default 'small'
     */
    fontSize?: 'small' | 'medium';
    /**
     * Additional spacing between table cells (both horizontal and vertical)
     *
     * This value is added to the default cell spacing. For example, with `gutter="48px"`,
     * cells will have 48px of additional space between them in both directions
     * (24px added to each side).
     *
     * Accepts any CSS length value with units (e.g., '16px', '1rem', '48px')
     *
     * **Important:** Always include a unit, even for zero (use '0px', not '0')
     * @default '0px'
     */
    gutter?: CSSProperties['borderSpacing'];
    /**
     * Background color used by sticky parts (header, first column, last column).
     *
     * Accepts any CSS color value or token (e.g., `'#000'`, `'var(--color-surface-dim)'`)
     */
    stickyBackgroundColor?: CSSProperties['backgroundColor'];
    /**
     * Whether to remove the top and bottom borders from the table
     * @default false
     */
    noBorder?: boolean;
    children: ReactNode;
} & CommonAriaAttrs &
    Pick<AriaAttributes, 'aria-multiselectable'> &
    TablePassThroughProps<'table', 'children' | 'aria-label' | 'aria-labelledby' | 'aria-describedby'>;

export const TableRoot = forwardRef<HTMLTableElement, TableRootProps>(
    (
        {
            layout = 'auto',
            fontSize = 'medium',
            gutter = '0px',
            stickyBackgroundColor,
            noBorder = false,
            children,
            style,
            onKeyDown,
            ...props
        },
        ref,
    ) => {
        const tableRef = useRef<HTMLTableElement>(null);
        const [hasHorizontalOverflow, setHasHorizontalOverflow] = useState(false);

        useSyncRefs<HTMLTableElement>(tableRef, ref);

        useEffect(() => {
            const table = tableRef.current;
            if (!table) {
                return;
            }

            const checkOverflow = () => {
                const parent = table.parentElement;
                if (!parent) {
                    return;
                }

                const tableWidth = table.scrollWidth;
                const parentWidth = parent.clientWidth;
                setHasHorizontalOverflow(tableWidth > parentWidth);
            };

            checkOverflow();

            const resizeObserver = new ResizeObserver(checkOverflow);
            resizeObserver.observe(table);
            if (table.parentElement) {
                resizeObserver.observe(table.parentElement);
            }

            return () => {
                resizeObserver.disconnect();
            };
        }, [children]);

        return (
            // oxlint-disable-next-line jsx-a11y-x/no-noninteractive-element-interactions
            <table
                {...props}
                ref={tableRef}
                className={styles.table}
                style={
                    {
                        ...style,
                        '--table-gutter': gutter,
                        '--table-sticky-background-color': stickyBackgroundColor,
                    } as CSSProperties
                }
                data-layout={layout}
                data-font-size={fontSize}
                data-no-border={noBorder}
                data-has-horizontal-overflow={hasHorizontalOverflow}
                onKeyDown={(event) => {
                    onKeyDown?.(event);
                    if (!event.defaultPrevented) {
                        handleKeyDown(event);
                    }
                }}
            >
                {children}
            </table>
        );
    },
);
TableRoot.displayName = 'Table.Root';

export const TableCaption = forwardRef<HTMLTableCaptionElement, { children: ReactNode }>(({ children }, ref) => {
    return (
        <caption ref={ref} className={styles.caption}>
            {children}
        </caption>
    );
});
TableCaption.displayName = 'Table.Caption';

type TableHeaderProps = {
    /**
     * Whether the header should stick to the top when scrolling
     * @default false
     */
    sticky?: boolean;
    /**
     * Whether the header should be visually hidden while remaining accessible to screen readers.
     *
     * Unlike not rendering the header (or using `display: none`), the header stays in the
     * accessibility tree, so screen readers still announce the column headers for each cell.
     * @default false
     */
    hidden?: boolean;
    children: ReactNode;
    'aria-label'?: string;
    'aria-busy'?: boolean;
} & TablePassThroughProps<'thead', 'children' | 'hidden' | 'aria-label' | 'aria-busy'>;

export const TableHeader = forwardRef<HTMLTableSectionElement, TableHeaderProps>(
    ({ sticky = false, hidden = false, children, 'aria-label': ariaLabel, 'aria-busy': ariaBusy, ...props }, ref) => {
        return (
            <thead
                {...props}
                ref={ref}
                className={styles.header}
                data-sticky={sticky}
                data-hidden={hidden}
                aria-label={ariaLabel}
                aria-busy={ariaBusy}
            >
                {children}
            </thead>
        );
    },
);
TableHeader.displayName = 'Table.Header';

type SortDirection = 'ascending' | 'descending' | undefined;
type HorizontalAlignment = 'left' | 'center' | 'right';

type TableHeaderCellProps = {
    /**
     * Scope of the column
     * @default 'col'
     */
    scope?: HTMLTableCellElement['scope'];
    /**
     * Number of columns the cell should span
     */
    colSpan?: HTMLTableCellElement['colSpan'];
    /**
     * Width of the column
     */
    width?: CSSProperties['width'];
    /**
     * Current sort direction of the column
     */
    sortDirection?: SortDirection;
    /**
     * Horizontal alignment of the content
     * @default 'left'
     */
    align?: HorizontalAlignment;
    /**
     * Whether to truncate content with ellipsis when it overflows
     * @default false
     */
    truncate?: boolean;
    /**
     * Aria label for ascending/descending sort. Variables: {column} - column name
     * @default "Sort by {column} ascending/descending"
     */
    sortTranslations?: {
        sortAscending?: string;
        sortDescending?: string;
    };
    /**
     * Whether the column should have a minimum width
     * @default false
     */
    noShrink?: boolean;
    /**
     * State of the cell, used for displaying loading state
     * @default 'idle'
     */
    state?: 'idle' | 'loading';
    /**
     * The aria-label to be applied when state='loading'
     */
    loadingStateAriaLabel?: string;
    /**
     * Handler called when the sort direction changes
     * @param direction - The new sort direction
     */
    onSortChange?: (direction: SortDirection) => void;
    children: ReactNode;
} & TablePassThroughProps<'th', 'children' | 'scope' | 'colSpan' | 'width' | 'title' | 'aria-sort'>;

export const TableHeaderCell = forwardRef<HTMLTableCellElement, TableHeaderCellProps>(
    (
        {
            noShrink = false,
            truncate = false,
            align = 'left',
            scope = 'col',
            sortTranslations,
            sortDirection,
            colSpan,
            width,
            state = 'idle',
            loadingStateAriaLabel,
            onSortChange,
            children,
            style,
            ...props
        },
        ref,
    ) => {
        const { t } = useTranslation();
        const cellRef = useRef<HTMLTableCellElement>(null);
        useSyncRefs<HTMLTableCellElement>(cellRef, ref);
        const textRef = useRef<HTMLSpanElement>(null);

        useTextTruncation(cellRef);
        useTextTruncation(textRef);

        const sortLabel = useMemo(() => {
            if (typeof children === 'string') {
                if (sortDirection === 'ascending') {
                    return sortTranslations?.sortDescending ?? t('Table_sortByDescending', { column: children });
                }
                return sortTranslations?.sortAscending ?? t('Table_sortByAscending', { column: children });
            }

            return sortDirection === 'ascending' ? t('Table_sortDescending') : t('Table_sortAscending');
        }, [children, sortDirection, sortTranslations, t]);

        const handleSortChange = () => {
            if (!onSortChange) {
                return;
            }

            const newDirection: SortDirection =
                sortDirection === undefined || sortDirection === 'descending' ? 'ascending' : 'descending';

            onSortChange(newDirection);
        };

        return (
            <th
                {...props}
                ref={cellRef}
                style={{ ...style, width }}
                className={styles.headerCell}
                scope={scope}
                colSpan={colSpan}
                data-align={align}
                data-truncate={truncate}
                data-no-shrink={noShrink}
                data-sortable={!!onSortChange}
                aria-sort={onSortChange ? sortDirection || 'none' : undefined}
            >
                {state === 'loading' ? (
                    <div className={styles.cellContent} aria-live="polite" aria-label={loadingStateAriaLabel}>
                        {typeof children === 'string' && truncate ? (
                            <span ref={textRef} className={styles.buttonText}>
                                {children}
                            </span>
                        ) : (
                            children
                        )}
                        <LoadingCircle data-test-id="fondue-loading-circle" size="xx-small" />
                    </div>
                ) : onSortChange ? (
                    <button
                        className={styles.cellContent}
                        aria-label={sortLabel}
                        data-active={!!sortDirection}
                        onClick={handleSortChange}
                        type="button"
                    >
                        {typeof children === 'string' && truncate ? (
                            <span ref={textRef} className={styles.buttonText}>
                                {children}
                            </span>
                        ) : (
                            children
                        )}
                        <Box width={3}>
                            {sortDirection === 'ascending' ? (
                                <IconArrowUp className={styles.sortIndicator} size="12" />
                            ) : sortDirection === 'descending' ? (
                                <IconArrowDown className={styles.sortIndicator} size="12" />
                            ) : (
                                <IconArrowBidirectional className={styles.sortIndicator} size="12" />
                            )}
                        </Box>
                    </button>
                ) : (
                    children
                )}
            </th>
        );
    },
);
TableHeaderCell.displayName = 'Table.HeaderCell';

type TableBodyProps = {
    /**
     * Whether the first column should stick to the left when scrolling horizontally
     * @default false
     */
    firstColumnSticky?: boolean;
    /**
     * Whether the last column should stick to the right when scrolling horizontally
     * @default false
     */
    lastColumnSticky?: boolean;
    children: ReactNode;
    'aria-busy'?: boolean;
} & TablePassThroughProps<'tbody', 'children' | 'aria-busy'>;

export const TableBody = forwardRef<HTMLTableSectionElement, TableBodyProps>(
    ({ firstColumnSticky = false, lastColumnSticky = false, children, 'aria-busy': ariaBusy, ...props }, ref) => {
        return (
            <tbody
                {...props}
                ref={ref}
                className={styles.body}
                data-first-column-sticky={firstColumnSticky}
                data-last-column-sticky={lastColumnSticky}
                aria-busy={ariaBusy}
            >
                {children}
            </tbody>
        );
    },
);
TableBody.displayName = 'Table.Body';

type TableRowProps = {
    /**
     * Whether the row is in a selected state
     * @default false
     */
    selected?: boolean;
    /**
     * Whether to disable interactions for this row
     * @default false
     */
    disabled?: boolean;
    /**
     * Handler called when the row is clicked or activated via keyboard
     * If provided, the row will be hoverable and interactive
     */
    onClick?: (selected: boolean) => void;
    /**
     * Content to be rendered within the row
     */
    children: ReactNode;
    /**
     * Accessible label for the row
     */
    'aria-label'?: string;
    /**
     * Whether the row is a Tab stop that arrow keys move between.
     * Set to `false` when the row already holds its own focusable control, such as a selection checkbox,
     * so keyboard users don't get two Tab stops per row.
     * @default true
     */
    focusable?: boolean;
    'data-test-id'?: string;
} & TablePassThroughProps<
    'tr',
    'children' | 'onClick' | 'tabIndex' | 'role' | 'aria-label' | 'aria-selected' | 'aria-disabled'
>;

export const TableRow = forwardRef<HTMLTableRowElement, TableRowProps>(
    (
        {
            disabled = false,
            selected = false,
            focusable = true,
            onClick,
            onKeyDown,
            children,
            'aria-label': ariaLabel,
            'data-test-id': dataTestId,
            ...props
        },
        ref,
    ) => {
        const isInteractive = onClick !== undefined && !disabled;

        const handleClick = (event?: MouseEvent) => {
            if (disabled) {
                return;
            }

            if (shouldIgnoreRowClick(event)) {
                return;
            }

            if (onClick) {
                onClick(selected);
            }
        };

        const handleKeyDown = (event: KeyboardEvent<HTMLTableRowElement>) => {
            onKeyDown?.(event);
            if (event.defaultPrevented || !isInteractive || shouldIgnoreRowKeyDown(event)) {
                return;
            }

            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                handleClick();
            }
        };

        return (
            <tr
                {...props}
                ref={ref}
                className={styles.row}
                tabIndex={focusable ? 0 : undefined}
                role={isInteractive ? 'button' : 'row'}
                data-disabled={disabled}
                data-interactive={isInteractive}
                data-selected={!isInteractive ? selected : undefined}
                aria-disabled={disabled}
                aria-label={ariaLabel}
                aria-selected={!isInteractive ? selected : undefined}
                onClick={isInteractive ? handleClick : undefined}
                onKeyDown={isInteractive || onKeyDown ? handleKeyDown : undefined}
                data-test-id={dataTestId}
            >
                {children}
            </tr>
        );
    },
);
TableRow.displayName = 'Table.Row';

type TableRowCellProps = {
    /**
     * Number of columns the cell should span
     */
    colSpan?: HTMLTableCellElement['colSpan'];
    /**
     * Whether to truncate content with ellipsis when it overflows
     * @default false
     */
    truncate?: boolean;
    /**
     * Horizontal alignment of the content
     * @default 'left'
     */
    align?: HorizontalAlignment;
    children: ReactNode;
    'aria-label'?: string;
} & TablePassThroughProps<'td', 'children' | 'colSpan' | 'title' | 'aria-label'>;

export const TableRowCell = forwardRef<HTMLTableCellElement, TableRowCellProps>(
    ({ colSpan, truncate, align = 'left', children, 'aria-label': ariaLabel, ...props }, ref): ReactElement => {
        const cellRef = useRef<HTMLTableCellElement>(null);
        useSyncRefs<HTMLTableCellElement>(cellRef, ref);

        useTextTruncation(cellRef);

        return (
            <td
                {...props}
                ref={cellRef}
                className={styles.rowCell}
                colSpan={colSpan}
                data-align={align}
                data-truncate={truncate}
                aria-label={ariaLabel}
            >
                {children}
            </td>
        );
    },
);
TableRowCell.displayName = 'Table.RowCell';

export const Table = {
    Root: TableRoot,
    Caption: TableCaption,
    Header: TableHeader,
    HeaderCell: TableHeaderCell,
    Body: TableBody,
    Row: TableRow,
    RowCell: TableRowCell,
};
