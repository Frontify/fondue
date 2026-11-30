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

type Alignment = (typeof ALIGN_VALUES)[number];

type ReadingDirection = ReturnType<typeof useFondueTheme>['dir'];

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

export type AlignPluginOptions = {
    /**
     * Store `start` and `end` in place of `left` and `right`, so alignment follows the reading direction,
     * and mirror the toolbar in a right-to-left `ThemeProvider`.
     * @default false
     */
    logical?: boolean;
};

const isAlignment = (value: unknown): value is Alignment => ALIGN_VALUES.some((alignment) => alignment === value);

// Only the values this plugin stores reach a style: a stored value is
// not trusted to be one, and anything else could carry more CSS.
const alignStyle = (value: unknown): StyleMap => {
    if (!isAlignment(value)) {
        return {};
    }

    return { 'text-align': value };
};

// `start`, `end` or `-webkit-center` pasted from elsewhere are values no control can show.
const physicalAlignmentOf = (textAlign: string): Alignment | null => {
    switch (textAlign) {
        case 'left':
        case 'center':
        case 'right':
        case 'justify':
            return textAlign;
        default:
            return null;
    }
};

// Physical left and right pasted from elsewhere read as start and end.
const logicalAlignmentOf = (textAlign: string): Alignment | null => {
    switch (textAlign) {
        case 'left':
            return 'start';
        case 'right':
            return 'end';
        case 'start':
        case 'end':
        case 'center':
        case 'justify':
            return textAlign;
        default:
            // Other values such as `-webkit-center` are ones no control shows.
            return null;
    }
};

/**
 * Text alignment as a block attribute
 */
export const alignContent = defineContent({
    blockAttributes: {
        align: {
            style: alignStyle,
            parse: (element) => physicalAlignmentOf(element.style.textAlign),
        },
    },
});

const logicalAlignContent = defineContent({
    blockAttributes: {
        align: {
            style: alignStyle,
            parse: (element) => logicalAlignmentOf(element.style.textAlign),
        },
    },
});

type AlignmentLook = { icon: FondueIcon; title: PlainStringKey };

type AlignmentLooks = Record<Alignment, AlignmentLook>;

const LEFT_LOOK: AlignmentLook = { icon: IconTextAlignmentLeft, title: 'RichTextEditor_alignLeft' };
const CENTRE_LOOK: AlignmentLook = { icon: IconTextAlignmentCentre, title: 'RichTextEditor_alignCenter' };
const RIGHT_LOOK: AlignmentLook = { icon: IconTextAlignmentRight, title: 'RichTextEditor_alignRight' };
const JUSTIFY_LOOK: AlignmentLook = { icon: IconTextAlignmentJustify, title: 'RichTextEditor_alignJustify' };

const PHYSICAL_VALUES: readonly Alignment[] = ['left', 'center', 'right', 'justify'];

const PHYSICAL_LOOKS: AlignmentLooks = {
    left: LEFT_LOOK,
    right: RIGHT_LOOK,
    start: LEFT_LOOK,
    end: RIGHT_LOOK,
    center: CENTRE_LOOK,
    justify: JUSTIFY_LOOK,
};

const LOGICAL_VALUES: readonly Alignment[] = ['start', 'center', 'end', 'justify'];

const logicalLooksFor = (direction: ReadingDirection): AlignmentLooks => {
    switch (direction) {
        case 'ltr':
            return PHYSICAL_LOOKS;
        case 'rtl':
            return { ...PHYSICAL_LOOKS, start: RIGHT_LOOK, end: LEFT_LOOK };
    }
};

type AlignRadioGroupProps = Pick<ToolbarItemProps, 'api' | 'selection' | 'label'> & {
    values: readonly Alignment[];
    looks: AlignmentLooks;
    /** What a block without an alignment shows as checked */
    inherited: Alignment;
};

const AlignRadioGroup = ({ api, selection, label, values, looks, inherited }: AlignRadioGroupProps) => {
    const translate = useTranslate();
    // The block the selection is in carries the attribute this plugin
    // added, which the structural node type does not know about.
    const align = (selection.block as AlignAttribute | null)?.align;
    const current = align ?? inherited;
    return (
        // One choice of four, so a radio group: the checked one is the
        // block's alignment.
        <div role="radiogroup" aria-label={label} className={styles.group}>
            {values.map((value) => {
                const { icon: Icon, title } = looks[value];

                return (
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
                );
            })}
        </div>
    );
};

// A block without an alignment reads left to right, so left is what it shows.
const PhysicalAlignToolbar = ({ api, selection, label }: ToolbarItemProps) => (
    <AlignRadioGroup
        api={api}
        selection={selection}
        label={label}
        values={PHYSICAL_VALUES}
        looks={PHYSICAL_LOOKS}
        inherited="left"
    />
);

// A block without an alignment follows the reading direction, so start is what it shows.
const LogicalAlignToolbar = ({ api, selection, label }: ToolbarItemProps) => {
    const { dir } = useFondueTheme();

    return (
        <AlignRadioGroup
            api={api}
            selection={selection}
            label={label}
            values={LOGICAL_VALUES}
            looks={logicalLooksFor(dir)}
            inherited="start"
        />
    );
};

/**
 * Text alignment, with a four-way radio group in the toolbar
 */
export const alignPlugin = ({ logical = false }: AlignPluginOptions = {}) => {
    let content = alignContent;
    let render = PhysicalAlignToolbar;
    if (logical) {
        content = logicalAlignContent;
        render = LogicalAlignToolbar;
    }

    return definePlugin({
        id: 'align',
        content,
        toolbarGroup: 'align',
        toolbar: [{ label: translatedLabel('RichTextEditor_alignment'), render, floating: 'inline' }],
    });
};
