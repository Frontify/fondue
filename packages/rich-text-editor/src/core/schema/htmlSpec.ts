/* (c) Copyright Frontify Ltd., all rights reserved. */

// The static markup a node becomes (editor, readonly view, export, copy), as a
// plain description rather than DOM or React, so every surface reads the same thing.

/** CSS properties by their CSS name: `{ 'text-align': 'center' }`. */
export type StyleMap = Record<string, string>;

/** The attributes markup may carry. Closed on purpose: every surface maps them to its own form, and a short list can't be read differently. */
export type HtmlAttributes = {
    class?: string;
    style?: StyleMap;
    href?: string;
    src?: string;
    alt?: string;
    title?: string;
    target?: string;
    rel?: string;
    type?: string;
    role?: string;
    id?: string;
    /** Text direction: `'auto'` reads it off the element's own text. */
    dir?: HTMLElement['dir'];
    /** As HTML spells it; the readonly view passes it to React as `tabIndex`. */
    tabindex?: string;
    /** An ordered list's first number. */
    start?: string;
    /** How many columns a cell covers. As HTML spells it; the readonly view passes it to React as `colSpan`. */
    colspan?: string;
    /** How many rows a cell covers. As HTML spells it; the readonly view passes it to React as `rowSpan`. */
    rowspan?: string;
    /** What a header cell labels: `'col'`, `'row'`, `'colgroup'` or `'rowgroup'`. */
    scope?: string;
    /** Boolean attributes: present when true, absent otherwise. */
    checked?: boolean;
    disabled?: boolean;
    [data: `data-${string}`]: string | undefined;
    [aria: `aria-${string}`]: string | undefined;
};

/**
 * One element. `children: true` is where the node's content goes (the text of
 * a paragraph, the items of a list); a string, or a mix of strings and nested
 * elements, is fixed content — a mention's `@jane`.
 */
export type HtmlSpec = {
    tag: keyof HTMLElementTagNameMap;
    attrs?: HtmlAttributes;
    children?: true | string | readonly (HtmlSpec | string)[];
};

/** A property name as CSS writes one, custom properties (`--rte-columns`) included. */
const CSS_PROPERTY = /^-{0,2}[a-zA-Z][a-zA-Z0-9-]*$/;

/**
 * What could end a declaration, open a rule or comment, load a resource or leave the
 * attribute. Values come from stored documents (a font colour), so this is a
 * backstop behind each plugin's own checks, not the only one.
 */
const UNSAFE_CSS_VALUE = /[;{}\\<]|\/\*|url\(|expression\(/i;

const QUOTES: ReadonlySet<string> = new Set(['"', "'"]);
const CLOSER_BY_OPENER: ReadonlyMap<string, string> = new Map([
    ['(', ')'],
    ['[', ']'],
]);
const CLOSERS: ReadonlySet<string> = new Set(CLOSER_BY_OPENER.values());

/** Whether the value closes every quote and bracket it opens, so it cannot run on into the declarations after it. */
const closesWhatItOpens = (value: string): boolean => {
    const expectedClosers: string[] = [];
    let openQuote: string | undefined;

    for (const character of value) {
        if (openQuote !== undefined) {
            if (character === openQuote) {
                openQuote = undefined;
            }
            continue;
        }

        if (QUOTES.has(character)) {
            openQuote = character;
            continue;
        }

        const closer = CLOSER_BY_OPENER.get(character);

        if (closer !== undefined) {
            expectedClosers.push(closer);
            continue;
        }

        if (!CLOSERS.has(character)) {
            continue;
        }

        const expected = expectedClosers.pop();
        if (expected !== character) {
            return false;
        }
    }

    return openQuote === undefined && expectedClosers.length === 0;
};

/** Whether a value cannot end its declaration, run into the next one, load a resource or leave the style attribute. */
export const staysInDeclaration = (value: string): boolean => !UNSAFE_CSS_VALUE.test(value) && closesWhatItOpens(value);

/**
 * The declarations safe to write: a property that is a property name, a value
 * that cannot break out of its declaration. The rest are dropped. Every
 * surface (DOM, HTML string, React) reads the style through this.
 */
export const safeStyleEntries = (style: StyleMap): [string, string][] =>
    Object.entries(style).filter(
        ([property, value]) => CSS_PROPERTY.test(property) && typeof value === 'string' && staysInDeclaration(value),
    );

/** `{ 'text-align': 'center' }` → `text-align: center;`, the way browsers write a style attribute. */
export const cssText = (style: StyleMap): string =>
    safeStyleEntries(style)
        .map(([property, value]) => `${property}: ${value};`)
        .join(' ');

/**
 * The attributes as DOM and HTML strings spell them: style as CSS text, a true
 * boolean as `''`, false or undefined left out. Shared by engine and HTML printer.
 */
export const attributeEntries = (attrs: HtmlAttributes = {}): [string, string][] =>
    Object.entries(attrs).flatMap(([name, value]): [string, string][] => {
        if (value === undefined || value === false) {
            return [];
        }
        if (value === true) {
            return [[name, '']];
        }
        if (name === 'style') {
            // `style` is the only attribute typed as a StyleMap in HtmlAttributes.
            const text = cssText(value as StyleMap);
            if (text === '') {
                return [];
            }
            return [[name, text]];
        }
        // Once undefined and booleans are out, every other HtmlAttributes member is a string.
        return [[name, value as string]];
    });

/** Merges styles onto the outermost element, so a block-wide attribute (alignment) lands without the block knowing. */
export const withRootStyle = (spec: HtmlSpec, style: StyleMap): HtmlSpec => {
    if (Object.keys(style).length === 0) {
        return spec;
    }

    return { ...spec, attrs: { ...spec.attrs, style: { ...spec.attrs?.style, ...style } } };
};
