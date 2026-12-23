/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Tooltip } from '@frontify/fondue-components';
import { IconTextColumnBreak } from '@frontify/fondue-icons';

import { defineBlock, defineContent, definePlugin, type EditorControlApi, type ToolbarItemProps } from '#/core';
import { ToolbarButton } from '#/ui/ToolbarButton/ToolbarButton';
import { TOOLBAR_ICON_SIZE } from '#/ui/toolbarIconSize';
import { translatedLabel, useTranslate } from '#/ui/translation';

import styles from './columnBreak.module.scss';
import { canInsertColumnBreak } from './helpers/activeColumnBreaks';
import { COLUMNS_PROPERTY, readColumns } from './helpers/readColumns';

/**
 * The void block this plugin adds, where the next column starts
 */
export type ColumnBreakBlock = {
    type: 'columnBreak';
};

export type ColumnBreakPluginOptions = {
    /**
     * How many columns the content is laid out in. Column breaks past `columns - 1` start no column and stay in the document.
     * That holds up to 6 columns; with more, every column break starts a column.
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

const DEFAULT_COLUMNS = 2;
const MANY_COLUMNS = 3;
const TWO_COLUMNS = 2;

type ContentClassNameOptions = Required<Pick<ColumnBreakPluginOptions, 'columns' | 'collapse'>>;

/** The class that hides the column breaks past `columns - 1`, or `undefined` for more columns than the stylesheet covers. */
const inactiveBreaksClassNameFor = (columns: number): string | undefined => {
    const name = `inactiveBreaksFrom${Math.max(columns, 1)}`;
    if (!(name in styles)) {
        return undefined;
    }

    return styles[name];
};

/** The layout classes: the gap, and with collapse the layout that shows the columns once the container has room for all of them. */
const layoutClassNameFor = ({ columns, collapse }: ContentClassNameOptions): string => {
    if (!collapse) {
        return styles.columns ?? '';
    }

    if (columns >= MANY_COLUMNS) {
        return `${styles.columns} ${styles.fromMedium}`;
    }

    if (columns === TWO_COLUMNS) {
        return `${styles.columns} ${styles.fromSmall}`;
    }

    return styles.columns ?? '';
};

/** The classes of the content: its layout, and the one that styles the column breaks that start no column. */
const contentClassNameFor = (options: ContentClassNameOptions): string => {
    const classNames: string[] = [];

    classNames.push(layoutClassNameFor(options));

    const inactiveBreaks = inactiveBreaksClassNameFor(options.columns);
    if (inactiveBreaks !== undefined) {
        classNames.push(inactiveBreaks);
    }

    return classNames.join(' ');
};

/**
 * Lays the content out in columns, with a block that marks where each column ends
 */
export const columnBreakContent = ({
    columns = DEFAULT_COLUMNS,
    gap = 'normal',
    collapse = false,
}: ColumnBreakPluginOptions = {}) =>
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
            [COLUMNS_PROPERTY]: String(columns),
            '--rte-column-gap': gap,
        },
    });

const COLUMN_BREAK = 'columnBreak';
const COLUMN_BREAK_HOTKEY = 'Ctrl-Shift-Enter';

/** Whether a column break can go in now, or why not: the document holds as many as start a column, or one sits right next to the insert place. */
type ColumnBreakInsertion = 'allowed' | 'maximumReached' | 'nextToBreak';

/** Whether a column break can go in now. A break right before or after the insert place would be a second in a row, which starts an empty column and which legacy keeps only on the block before it. */
const insertionOf = (columns: number, api: EditorControlApi): ColumnBreakInsertion => {
    if (!canInsertColumnBreak(columns, api.blocks.count(COLUMN_BREAK))) {
        return 'maximumReached';
    }

    const { before, after } = api.blocks.neighbors();
    if (before === COLUMN_BREAK || after === COLUMN_BREAK) {
        return 'nextToBreak';
    }

    return 'allowed';
};

/** Why no column break can go in, translated, or `undefined` while one can. */
const reasonFor = (insertion: ColumnBreakInsertion, translate: ReturnType<typeof useTranslate>): string | undefined => {
    switch (insertion) {
        case 'allowed':
            return undefined;
        case 'maximumReached':
            return translate('RichTextEditor_columnBreakMaximumReached');
        case 'nextToBreak':
            return translate('RichTextEditor_columnBreakNextToBreak');
    }
};

type ColumnBreakButtonProps = Pick<ToolbarItemProps, 'api' | 'label'> & {
    columns: number;
};

const ColumnBreakButton = ({ api, label, columns }: ColumnBreakButtonProps) => {
    const translate = useTranslate();
    const insertion = insertionOf(columns, api);
    const reason = reasonFor(insertion, translate);

    const button = (
        <ToolbarButton
            title={label}
            shortcut={COLUMN_BREAK_HOTKEY}
            disabled={insertion !== 'allowed'}
            aria-description={reason}
            onClick={() => api.blocks.insertAfter(COLUMN_BREAK)}
        >
            <IconTextColumnBreak size={TOOLBAR_ICON_SIZE} />
        </ToolbarButton>
    );

    if (reason === undefined) {
        return button;
    }

    // A disabled button takes no pointer events, so the element around it opens the reason's tooltip.
    return (
        <Tooltip.Root>
            <Tooltip.Trigger asChild>
                <span className={styles.reasonTrigger}>{button}</span>
            </Tooltip.Trigger>
            <Tooltip.Content padding="compact">{reason}</Tooltip.Content>
        </Tooltip.Root>
    );
};

/**
 * Lays the content out in columns, with a toolbar button, a `/` entry and `Ctrl-Shift-Enter` that insert a column break.
 * Once the document holds `columns - 1` of them, or one sits right before or after the insert place, the three do nothing.
 * The button is then disabled, and says why, also in a tooltip.
 */
export const columnBreakPlugin = (options: ColumnBreakPluginOptions = {}) => {
    const { columns = DEFAULT_COLUMNS } = options;

    return definePlugin({
        id: 'column-break',
        content: columnBreakContent(options),
        toolbarGroup: 'insert',
        toolbar: [
            {
                label: translatedLabel('RichTextEditor_columnBreak'),
                floating: 'inline',
                render: ({ api, label }) => <ColumnBreakButton api={api} label={label} columns={columns} />,
            },
        ],
        commands: [
            {
                id: COLUMN_BREAK,
                label: translatedLabel('RichTextEditor_columnBreak'),
                icon: IconTextColumnBreak,
                keywords: ['columns', 'break', 'split'],
                group: 'insert',
                isAvailable: (_selection, api) => insertionOf(columns, api) === 'allowed',
                run: (api) => api.blocks.insertAfter(COLUMN_BREAK),
            },
        ],
        hotkeys: {
            [COLUMN_BREAK_HOTKEY]: {
                label: 'Column break',
                run: (api) => {
                    // The editor keeps the hotkeys it mounted with, so only the page has the count of a later plugin list.
                    const currentColumns = readColumns(document.activeElement) ?? columns;
                    if (insertionOf(currentColumns, api) === 'allowed') {
                        api.blocks.insertAfter(COLUMN_BREAK);
                    }

                    return true;
                },
            },
        },
    });
};
