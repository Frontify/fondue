/* (c) Copyright Frontify Ltd., all rights reserved. */

import { LOOK_PROPERTIES, lookProperties, type TextLook } from '#/core';
import { type PlainStringKey } from '#/locales/types';

import styles from '../link.module.scss';

import { ALL_LINK_APPEARANCES, type ButtonLink, type LinkAppearance, type LinkValue } from './value';

type AppearanceEntry = {
    label: PlainStringKey;
    className: string | undefined;
    marginsClassName: string | undefined;
};

/** What an appearance shows in the link form and the class that draws it. Every rule per appearance reads this table. */
export const APPEARANCES = {
    primary: {
        label: 'RichTextEditor_linkButtonPrimary',
        className: styles.buttonPrimary,
        marginsClassName: styles.buttonPrimaryMargins,
    },
    secondary: {
        label: 'RichTextEditor_linkButtonSecondary',
        className: styles.buttonSecondary,
        marginsClassName: styles.buttonSecondaryMargins,
    },
    tertiary: {
        label: 'RichTextEditor_linkButtonTertiary',
        className: styles.buttonTertiary,
        marginsClassName: styles.buttonTertiaryMargins,
    },
} as const satisfies Record<LinkAppearance, AppearanceEntry>;

/** The appearances an editor offers when it is given none. */
export const NO_APPEARANCES: readonly LinkAppearance[] = [];

/** The attribute that carries the appearance in exported and pasted HTML. */
export const APPEARANCE_ATTRIBUTE = 'data-appearance';

/** Whether a stored value names an appearance, which a document from another editor may not. */
export const isLinkAppearance = (value: unknown): value is LinkAppearance =>
    typeof value === 'string' && Object.keys(APPEARANCES).includes(value);

/** Whether a link is a button that names an appearance this package knows. */
export const isButtonLink = (value: LinkValue): value is ButtonLink => {
    // A stored document may hold a non-object here, which `in` would throw on.
    if (typeof value !== 'object') {
        return false;
    }

    return 'appearance' in value && isLinkAppearance(value.appearance);
};

/** The anchor's class: the link's own, and the appearance's when the value names one. */
export const linkClassName = (appearance: unknown): string | undefined => {
    if (isLinkAppearance(appearance)) {
        return [styles.link, APPEARANCES[appearance].className].join(' ');
    }

    return styles.link;
};

/** How a button looks under the pointer. */
export type ButtonHoverLook = {
    color?: string;
    backgroundColor?: string;
    borderColor?: string;
};

/** The box drawn around a link's text: its padding, background and border. */
export type LinkBoxLook = {
    paddingTop?: string;
    paddingBottom?: string;
    /** Padding where a line of text starts: the left, or the right under a `dir="rtl"` attribute. */
    paddingInlineStart?: string;
    /** Padding where a line of text ends: the right, or the left under a `dir="rtl"` attribute. */
    paddingInlineEnd?: string;
    backgroundColor?: string;
    borderColor?: string;
    borderWidth?: string;
    borderRadius?: string;
};

const LINK_BOX_LOOK_FIELDS = {
    paddingTop: 'padding-top',
    paddingBottom: 'padding-bottom',
    paddingInlineStart: 'padding-inline-start',
    paddingInlineEnd: 'padding-inline-end',
    backgroundColor: 'background-color',
    borderColor: 'border-color',
    borderWidth: 'border-width',
    borderRadius: 'border-radius',
} as const satisfies Record<keyof LinkBoxLook, string>;

/** The paddings a button look took before the inline ones, which stay on their side in either text direction. */
type ButtonPhysicalPaddingLook = {
    /**
     * Padding on the left, whatever the text direction. A `paddingInlineStart` or `paddingInlineEnd` that lands on
     * the same side wins.
     *
     * @deprecated Use paddingInlineStart instead, or paddingInlineEnd for right-to-left text.
     */
    paddingLeft?: string;
    /**
     * Padding on the right, whatever the text direction. A `paddingInlineStart` or `paddingInlineEnd` that lands on
     * the same side wins.
     *
     * @deprecated Use paddingInlineEnd instead, or paddingInlineStart for right-to-left text.
     */
    paddingRight?: string;
};

/** The CSS property each physical padding of a button's look sets. */
export const BUTTON_PHYSICAL_PADDING_FIELDS = {
    paddingLeft: 'padding-left',
    paddingRight: 'padding-right',
} as const satisfies Record<keyof ButtonPhysicalPaddingLook, string>;

/**
 * How a button link looks. Each value is any CSS value, a host variable
 * (`var(--brand-button-color)`) included. A field left out keeps Fondue's look.
 * A look throws if `isAllowedLookValue` rejects a value. Use the check before passing values from external sources.
 */
export type ButtonLook = TextLook & LinkBoxLook & ButtonPhysicalPaddingLook & { hover?: ButtonHoverLook };

/** The CSS property each field of a button's look sets. `link.module.scss` spells the same names. */
export const BUTTON_LOOK_FIELDS = {
    ...LOOK_PROPERTIES,
    ...LINK_BOX_LOOK_FIELDS,
    ...BUTTON_PHYSICAL_PADDING_FIELDS,
} as const satisfies Record<keyof Omit<ButtonLook, 'hover'>, string>;

/**
 * How text links look: their font, colour and underline, and the box around their text. Vertical margins do
 * nothing on inline text, so they are not fields. A border style is a field because a text link has no border
 * until a host gives it one.
 */
export type TextLinkLook = Omit<TextLook, 'textDecoration' | 'marginTop' | 'marginBottom'> &
    LinkBoxLook & {
        /**
         * The line under the link's text, as any CSS `text-decoration` value, `'none'` included.
         *
         * @default 'underline'
         */
        textDecoration?: NonNullable<TextLook['textDecoration']>;
        borderStyle?: string;
    };

/** The CSS property each field of a text link's box sets. */
export const TEXT_LINK_BOX_FIELDS = {
    ...LINK_BOX_LOOK_FIELDS,
    borderStyle: 'border-style',
} as const satisfies Record<keyof LinkBoxLook | 'borderStyle', string>;

/** The CSS property each field of a text link's look sets. `link.module.scss` spells the same names. */
export const TEXT_LINK_LOOK_FIELDS = {
    fontFamily: LOOK_PROPERTIES.fontFamily,
    fontSize: LOOK_PROPERTIES.fontSize,
    fontWeight: LOOK_PROPERTIES.fontWeight,
    fontStyle: LOOK_PROPERTIES.fontStyle,
    lineHeight: LOOK_PROPERTIES.lineHeight,
    letterSpacing: LOOK_PROPERTIES.letterSpacing,
    textTransform: LOOK_PROPERTIES.textTransform,
    textDecoration: LOOK_PROPERTIES.textDecoration,
    color: LOOK_PROPERTIES.color,
    ...TEXT_LINK_BOX_FIELDS,
} as const satisfies Record<keyof TextLinkLook, string>;

/** The CSS property each field of a button's hover look sets. */
export const BUTTON_HOVER_LOOK_FIELDS = {
    color: 'color',
    backgroundColor: 'background-color',
    borderColor: 'border-color',
} as const satisfies Record<keyof ButtonHoverLook, string>;

/**
 * The custom properties the buttons' looks set, which `link.module.scss` reads with Fondue's look as the fallback.
 *
 * @throws When `isAllowedLookValue` rejects a value, naming the appearance and the field.
 */
export const buttonLookProperties = (
    looks: Readonly<Partial<Record<LinkAppearance, ButtonLook>>>,
): Record<string, string> => {
    const properties: Record<string, string> = {};

    for (const appearance of ALL_LINK_APPEARANCES) {
        const look = looks[appearance];

        if (look === undefined) {
            continue;
        }

        const { hover, ...own } = look;

        Object.assign(properties, lookProperties(`button-${appearance}`, own, BUTTON_LOOK_FIELDS));

        if (hover !== undefined) {
            Object.assign(properties, lookProperties(`button-${appearance}-hover`, hover, BUTTON_HOVER_LOOK_FIELDS));
        }
    }

    return properties;
};

/**
 * The content classes that turn on the parts of a link look a page's own anchor rule keeps until a host sets them.
 */
export const linkLookClassName = (
    text: TextLinkLook,
    buttons: Readonly<Partial<Record<LinkAppearance, ButtonLook>>>,
): string | undefined => {
    const classNames: string[] = [];

    // The generic narrows the look to the box fields, which `TEXT_LINK_BOX_FIELDS` covers.
    const boxProperties = lookProperties<Pick<TextLinkLook, keyof typeof TEXT_LINK_BOX_FIELDS>>(
        'link',
        text,
        TEXT_LINK_BOX_FIELDS,
    );
    if (Object.keys(boxProperties).length > 0 && styles.linkBox !== undefined) {
        classNames.push(styles.linkBox);
    }

    for (const appearance of ALL_LINK_APPEARANCES) {
        const look = buttons[appearance];
        const marginsClassName = APPEARANCES[appearance].marginsClassName;
        if (look === undefined || marginsClassName === undefined) {
            continue;
        }

        if (look.marginTop !== undefined || look.marginBottom !== undefined) {
            classNames.push(marginsClassName);
        }
    }

    if (classNames.length === 0) {
        return undefined;
    }

    return classNames.join(' ');
};
