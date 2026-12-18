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

type PhysicalAlignment = 'left' | 'center' | 'right' | 'justify';

type Alignment = PhysicalAlignment | 'start' | 'end';

const READ_ALIGNMENTS: readonly Alignment[] = ['left', 'center', 'right', 'justify', 'start', 'end'];

/**
 * Alignment is an attribute on every text block rather than a block type of its
 * own, so it applies to paragraphs, headings, quotes and list items alike —
 * block types this plugin knows nothing about included.
 */
export type AlignAttribute = {
    /**
     * The text alignment of the block
     */
    align?: Alignment;
};

const isAlignment = (value: string): value is Alignment => READ_ALIGNMENTS.some((alignment) => alignment === value);

// Only the six reach a style: a stored value is not trusted to be one,
// and anything else could carry more CSS.
const alignStyle = (value: string): StyleMap | null => {
    if (!isAlignment(value)) {
        return null;
    }

    return { 'text-align': value };
};

// Values pasted from elsewhere are kept as given, so `start` from a browser copy survives.
const parseAlignment = (textAlign: string): Alignment | null => {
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

type DirectionSides = { start: PhysicalAlignment; end: PhysicalAlignment };

const sidesOf = (direction: ReadingDirection): DirectionSides => {
    switch (direction) {
        case 'ltr':
            return { start: 'left', end: 'right' };
        case 'rtl':
            return { start: 'right', end: 'left' };
    }
};

/**
 * The toolbar choice a block's alignment shows: an unset one, `start` and `end` resolve to a side by `direction`, the block's reading direction.
 */
export const checkedAlignmentOf = (align: Alignment | undefined, direction: ReadingDirection): PhysicalAlignment => {
    switch (align) {
        case undefined:
            return sidesOf(direction).start;
        case 'left':
        case 'center':
        case 'right':
        case 'justify':
            return align;
        case 'start':
            return sidesOf(direction).start;
        case 'end':
            return sidesOf(direction).end;
    }
};

type AlignmentChoice = { value: PhysicalAlignment; icon: FondueIcon; title: PlainStringKey };

const ALIGNMENTS: readonly AlignmentChoice[] = [
    { value: 'left', icon: IconTextAlignmentLeft, title: 'RichTextEditor_alignLeft' },
    { value: 'center', icon: IconTextAlignmentCentre, title: 'RichTextEditor_alignCenter' },
    { value: 'right', icon: IconTextAlignmentRight, title: 'RichTextEditor_alignRight' },
    { value: 'justify', icon: IconTextAlignmentJustify, title: 'RichTextEditor_alignJustify' },
];

// Choosing the alignment already set clears it, so the block aligns to its own start again.
const nextAlignment = (stored: Alignment | undefined, clicked: PhysicalAlignment): PhysicalAlignment | null => {
    if (stored === clicked) {
        return null;
    }

    return clicked;
};

const AlignToolbar = ({ api, selection, label }: ToolbarItemProps) => {
    const translate = useTranslate();
    const { dir } = useFondueTheme();
    // The block the selection is in carries the attribute this plugin
    // added, which the structural node type does not know about.
    const align = (selection.block as AlignAttribute | null)?.align;
    const current = checkedAlignmentOf(align, api.selection.blockDirection() ?? dir);
    return (
        // One choice of four, so a radio group: the checked one is the
        // block's alignment.
        <div role="radiogroup" aria-label={label} className={styles.group}>
            {ALIGNMENTS.map(({ value, icon: Icon, title }) => (
                // A <button> underneath, which the toolbar gives its tabIndex.
                // oxlint-disable-next-line jsx-a11y/interactive-supports-focus
                <ToolbarButton
                    key={value}
                    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a toolbar button in a radio group, not a form input
                    role="radio"
                    aria-checked={current === value}
                    title={translate(title)}
                    onClick={() => api.blocks.updateAttributes({ align: nextAlignment(align, value) })}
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
