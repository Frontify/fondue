/* (c) Copyright Frontify Ltd., all rights reserved. */

import { useFondueTheme } from '@frontify/fondue-components';
import {
    type FondueIcon,
    IconTextAlignmentCentre,
    IconTextAlignmentJustify,
    IconTextAlignmentLeft,
    IconTextAlignmentRight,
} from '@frontify/fondue-icons';

import { defineContent, definePlugin, type StyleMap, type ToolbarItemProps } from '#/core';
import { type PlainStringKey } from '#/locales/types';
import { ToolbarButton } from '#/ui/ToolbarButton/ToolbarButton';
import { TOOLBAR_ICON_SIZE } from '#/ui/toolbarIconSize';
import { translatedLabel, useTranslate } from '#/ui/translation';

import styles from './align.module.scss';

const ALIGN_VALUES = ['left', 'right', 'start', 'end', 'center', 'justify'] as const;

/**
 * Alignment is an attribute on every text block rather than a block type of its
 * own, so it applies to paragraphs, headings, quotes and list items alike —
 * block types this plugin knows nothing about included.
 */
export type AlignAttribute = {
    /**
     * The text alignment of the block
     */
    align?: (typeof ALIGN_VALUES)[number];
};

const isAlignment = (value: unknown): value is NonNullable<AlignAttribute['align']> =>
    ALIGN_VALUES.some((alignment) => alignment === value);

// Only the six reach a style: a stored value is not trusted to be one,
// and anything else could carry more CSS.
const alignStyle = (value: unknown): StyleMap => {
    if (!isAlignment(value)) {
        return {};
    }

    return { 'text-align': value };
};

// Values pasted from elsewhere are kept as given, so `start` from a browser copy survives.
const parseAlignment = (textAlign: string): NonNullable<AlignAttribute['align']> | null => {
    if (!isAlignment(textAlign)) {
        return null;
    }

    return textAlign;
};

/**
 * Text alignment as a block attribute
 */
export const alignContent = defineContent({
    blockAttributes: {
        align: {
            style: alignStyle,
            parse: (element) => parseAlignment(element.style.textAlign),
        },
    },
});

type ReadingDirection = ReturnType<typeof useFondueTheme>['dir'];

type CheckedAlignment = Exclude<NonNullable<AlignAttribute['align']>, 'start' | 'end'>;

const startSideOf = (direction: ReadingDirection): CheckedAlignment => {
    switch (direction) {
        case 'ltr':
            return 'left';
        case 'rtl':
            return 'right';
    }
};

const endSideOf = (direction: ReadingDirection): CheckedAlignment => {
    switch (direction) {
        case 'ltr':
            return 'right';
        case 'rtl':
            return 'left';
    }
};

// A stored `start` or `end` lights the side it resolves to in the editor's direction, and a block without one reads left.
export const checkedAlignmentOf = (align: AlignAttribute['align'], direction: ReadingDirection): CheckedAlignment => {
    switch (align) {
        case undefined:
            return 'left';
        case 'left':
        case 'center':
        case 'right':
        case 'justify':
            return align;
        case 'start':
            return startSideOf(direction);
        case 'end':
            return endSideOf(direction);
    }
};

type AlignmentChoice = { value: NonNullable<AlignAttribute['align']>; icon: FondueIcon; title: PlainStringKey };

const ALIGNMENTS: readonly AlignmentChoice[] = [
    { value: 'left', icon: IconTextAlignmentLeft, title: 'RichTextEditor_alignLeft' },
    { value: 'center', icon: IconTextAlignmentCentre, title: 'RichTextEditor_alignCenter' },
    { value: 'right', icon: IconTextAlignmentRight, title: 'RichTextEditor_alignRight' },
    { value: 'justify', icon: IconTextAlignmentJustify, title: 'RichTextEditor_alignJustify' },
];

const AlignToolbar = ({ api, selection, label }: ToolbarItemProps) => {
    const translate = useTranslate();
    const { dir } = useFondueTheme();
    // The block the selection is in carries the attribute this plugin
    // added, which the structural node type does not know about.
    const align = (selection.block as AlignAttribute | null)?.align;
    const current = checkedAlignmentOf(align, dir);
    return (
        // One choice of four, so a radio group: the checked one is the
        // block's alignment.
        <div role="radiogroup" aria-label={label} className={styles.group}>
            {ALIGNMENTS.map(({ value, icon: Icon, title }) => (
                // A <button> underneath, which the toolbar gives its tabIndex.
                // oxlint-disable-next-line jsx-a11y/interactive-supports-focus
                <ToolbarButton
                    key={value}
                    role="radio"
                    aria-checked={current === value}
                    title={translate(title)}
                    // Choosing the alignment already set clears it, so the
                    // block inherits the editor's direction again.
                    onClick={() => {
                        let next: typeof value | null = value;
                        if (align === value) {
                            next = null;
                        }
                        api.blocks.updateAttributes({ align: next });
                    }}
                >
                    <Icon size={TOOLBAR_ICON_SIZE} />
                </ToolbarButton>
            ))}
        </div>
    );
};

/**
 * Text alignment, with a four-way radio group in the toolbar
 */
export const alignPlugin = () =>
    definePlugin({
        id: 'align',
        content: alignContent,
        toolbarGroup: 'align',
        toolbar: [{ label: translatedLabel('RichTextEditor_alignment'), render: AlignToolbar, floating: 'inline' }],
    });
