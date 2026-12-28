/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconTextColumnBreak } from '@frontify/fondue-icons';

import { defineBlock, defineContent, definePlugin } from '#/core';
import { translatedLabel } from '#/ui/translation';

import styles from './columnBreak.module.scss';

/**
 * The void block this plugin adds, where the next column starts
 */
export type ColumnBreakBlock = {
    type: 'columnBreak';
};

export type ColumnBreakPluginOptions = {
    /**
     * How many columns the content is laid out in
     * @default 2
     */
    columns?: number;
    /**
     * The gap between the columns, as a CSS length such as `'24px'`
     * @default 'normal'
     */
    gap?: string;
    /**
     * Shows one column until the container has room for every column: 440px for 2, 740px for more, as the legacy editor did.
     * The element around the content then becomes an inline-size container, so it takes its width from its own parent, not from the text.
     * @default false
     */
    collapse?: boolean;
};

const ONE_COLUMN = 1;
const MANY_COLUMNS = 3;
const TWO_COLUMNS = 2;
const AUTO_COLUMN_LAYOUT = 'auto';

type ContentClassNameOptions = Required<Pick<ColumnBreakPluginOptions, 'columns' | 'collapse'>>;

/** The classes of the content: the gap, and with collapse the layout that shows the columns once the container has room for all of them. */
const contentClassNameFor = ({ columns, collapse }: ContentClassNameOptions): string | undefined => {
    if (!collapse) {
        return styles.columns;
    }

    if (columns >= MANY_COLUMNS) {
        return `${styles.columns} ${styles.fromMedium}`;
    }

    if (columns === TWO_COLUMNS) {
        return `${styles.columns} ${styles.fromSmall}`;
    }

    return styles.columns;
};

const columnLayoutFor = (columns: number): string => {
    // WebKit cuts printed lines inside a one-column multicol container, so one column lays out as auto.
    if (columns === ONE_COLUMN) {
        return AUTO_COLUMN_LAYOUT;
    }

    return String(columns);
};

/**
 * Lays the content out in columns, with a block that marks where each column ends
 */
export const columnBreakContent = ({ columns = 2, gap = 'normal', collapse = false }: ColumnBreakPluginOptions = {}) =>
    defineContent({
        blocks: {
            columnBreak: defineBlock({
                toHtml: () => ({
                    tag: 'div',
                    attrs: {
                        'data-column-break': '',
                        class: styles.break,
                        role: 'separator',
                        'aria-label': 'Column break',
                    },
                }),
                parse: [{ tag: 'div[data-column-break]' }],
            }),
        },
        // The layout belongs to the content as a whole, so it goes on the editable
        // element; the options reach the stylesheet as custom properties.
        contentClassName: contentClassNameFor({ columns, collapse }),
        contentProperties: {
            '--rte-columns': String(columns),
            '--rte-column-gap': gap,
            '--rte-column-layout': columnLayoutFor(columns),
        },
    });

/**
 * Lays the content out in columns, with a toolbar button and `/` entry that insert a column break
 */
export const columnBreakPlugin = (options: ColumnBreakPluginOptions = {}) =>
    definePlugin({
        id: 'column-break',
        content: columnBreakContent(options),
        toolbarGroup: 'insert',
        toolbar: [
            {
                label: translatedLabel('RichTextEditor_columnBreak'),
                icon: IconTextColumnBreak,
                menu: { keywords: ['columns', 'break', 'split'] },
            },
        ],
    });
