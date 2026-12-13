/* (c) Copyright Frontify Ltd., all rights reserved. */

// What a document can hold, as data the renderer, the codecs and the editor all
// read: blocks, marks and inlines, and the half of a plugin that declares them.

import { type ComponentType, type CSSProperties, type ReactNode } from 'react';

import { type HtmlSpec, type StyleMap } from './htmlSpec';

/**
 * What a document can hold, apart from how it is edited. The renderer, the HTML
 * export and a server load use only this.
 *
 * Every node has `toHtml` (its markup) and `parse` (how pasted HTML is read
 * back); an advanced node adds a readonly view under `render.component`.
 */
export type RteContent = {
    kind: 'content';
    /** Block types (`defineBlock`), keyed by the `type` they are stored under. */
    blocks?: Record<string, BlockDefinition>;
    /** Marks (`defineMark`), keyed by the key they are stored under on a text node. */
    marks?: Record<string, MarkDefinition>;
    /** Void inline elements (`defineInline`), keyed by the `type` they are stored under. */
    inlines?: Record<string, InlineDefinition>;
    /** Attributes every text block carries, whichever plugin declared the block (alignment), keyed by stored name. */
    blockAttributes?: Record<string, BlockAttributeDefinition>;
    /**
     * Class added to the editable element, for a feature that styles all content (columns)
     */
    contentClassName?: string;
    /**
     * Custom properties set on the editable element, such as `{ '--rte-columns': '3' }`
     */
    contentProperties?: Record<string, string>;
};

/**
 * What `defineContent` takes: a content without its `kind`
 */
export type RteContentDefinition = Omit<RteContent, 'kind'>;

/**
 * Declares what a plugin's document can hold.
 * @example
 * const quoteContent = defineContent({
 *     blocks: {
 *         quote: defineBlock({
 *             content: 'text',
 *             toHtml: () => ({ tag: 'blockquote', children: true }),
 *             parse: [{ tag: 'blockquote' }],
 *         }),
 *     },
 * });
 */
export const defineContent = (content: RteContentDefinition): RteContent => ({ ...content, kind: 'content' });

export const typesOf = (content: RteContent | undefined): string[] => [
    ...Object.keys(content?.marks ?? {}),
    ...Object.keys(content?.blocks ?? {}),
    ...Object.keys(content?.inlines ?? {}),
];

/**
 * The only type a content declares, or undefined when it declares none or several
 */
export const onlyTypeOf = (content: RteContent | undefined): string | undefined => {
    const types = typesOf(content);
    if (types.length === 1) {
        return types[0];
    }
    return undefined;
};

/** The half of a plugin that rendering and the codecs read. */
export type RtePluginSchema = {
    /**
     * Tells a plugin from a content. Set by `definePlugin`; a plugin written by hand must set it too.
     */
    kind: 'plugin';
    id: string;
    content?: RteContent;
};

// --- Nodes ---

/**
 * `defaults` is required once a block's value names attributes: only the ones
 * listed there are read back off the stored node, so one left out would reach
 * `toHtml` as nothing. A value without attributes may leave it out.
 */
type DefaultsWhenValued<TValue> = [keyof TValue] extends [never]
    ? unknown
    : string extends keyof TValue
      ? unknown
      : { defaults: TValue };

/**
 * Types a block's callbacks with the value declared by the plugin.
 * The registry stores definitions with different value types together.
 * @example
 * const quote = defineBlock({
 *     content: 'text',
 *     toHtml: () => ({ tag: 'blockquote', children: true }),
 *     parse: [{ tag: 'blockquote' }],
 * });
 */
export const defineBlock: DefineBlock = <TValue extends object>(
    definition: BlockDefinition<TValue>,
): BlockDefinition => {
    // The registry builds callback values using the keys and defaults from this definition.
    return definition as BlockDefinition;
};

/**
 * The first two signatures infer Markdown callback parameters for new definitions.
 * The last signature accepts definitions that already have the union type.
 */
type DefineBlock = {
    <TValue extends object = Record<string, never>>(
        definition: BlockDefinitionBase<TValue> & BlockCode<TValue> & DefaultsWhenValued<TValue>,
    ): BlockDefinition;
    <TValue extends object = Record<string, never>>(
        definition: BlockDefinitionBase<TValue> & BlockLines<TValue> & DefaultsWhenValued<TValue>,
    ): BlockDefinition;
    <TValue extends object = Record<string, never>>(
        definition: BlockDefinition<TValue> & DefaultsWhenValued<TValue>,
    ): BlockDefinition;
};

/** What every block type has, whatever it holds. */
type BlockDefinitionBase<TValue> = {
    defaults?: TValue;
    /** Styles the block's own tags show by default, which pasted HTML repeats without meaning them as formatting. */
    defaultStyles?: readonly DefaultStyle[];
    /** The block's markup. `children: true` is where its content goes. */
    toHtml: (value: TValue) => HtmlSpec;
    parse: readonly ParseRule<Partial<TValue>>[];
    /**
     * The block's place in a grid: a block laid out in rows and columns that
     * the editor edits as one, with a selection that spans slots, and keys
     * that move from slot to slot. See `GridRole`.
     */
    gridRole?: GridRole;
    render?: {
        /**
         * Readonly view in place of `toHtml`. `style` carries what every text
         * block carries (alignment); put it on the outermost element.
         */
        component?: ComponentType<{ value: TValue; children?: ReactNode; style?: CSSProperties }>;
    };
};

/** A block that holds anything but code, and writes to Markdown as lines. */
type BlockLines<TValue> = {
    content?: Exclude<ContentModel, 'code'>;
    /** How the block reads from and writes to Markdown. Without it, the block is a loss on write. */
    markdown?: MarkdownBlockForm<TValue>;
};

/** A block that holds code, and writes to Markdown as a fence. */
type BlockCode<TValue> = {
    content: 'code';
    /** How the block reads from and writes to Markdown. Without it, the block is a loss on write. */
    markdown?: MarkdownCodeForm<TValue>;
};

/**
 * A block type. Its value is the attributes it stores, flat on the document
 * node; `defaults` declares them — an attribute missing there is not stored.
 */
export type BlockDefinition<TValue = Record<string, unknown>> = BlockDefinitionBase<TValue> &
    (BlockLines<TValue> | BlockCode<TValue>);

/** Every grid role, so a role from an untyped plugin can be checked. */
export const GRID_ROLES = ['grid', 'row', 'slot', 'headerSlot'] as const;

/**
 * Where a block sits in a grid:
 * - `'grid'`       → the grid itself; its content is `{ parts }` of `'row'` blocks
 * - `'row'`        → one row; its content is `{ parts }` of slot blocks
 * - `'slot'`       → one place in a row, holding `{ blocks }`
 * - `'headerSlot'` → a slot that labels its row or column
 *
 * A slot that keeps its spans declares `colspan` and `rowspan` in its
 * `defaults`; left out, they exist only while editing.
 */
export type GridRole = (typeof GRID_ROLES)[number];

const MAX_GRID_SPAN = 50;

/** A slot's span, stored or from markup: a whole number from 1 to 50, 1 when unreadable. */
const numberOf = (value: unknown): number => {
    if (typeof value === 'number') {
        return value;
    }
    if (typeof value === 'string') {
        return Number.parseInt(value, 10);
    }
    return Number.NaN;
};

export const gridSpanOf = (value: unknown): number => {
    const span = numberOf(value);
    if (!Number.isFinite(span) || span < 1) {
        return 1;
    }
    return Math.min(Math.floor(span), MAX_GRID_SPAN);
};

/**
 * What a block holds:
 * - omit            → nothing editable (column break)
 * - `'text'`        → text and inline elements (paragraph, quote, heading)
 * - `'code'`        → text kept as written: no marks or inline elements. Spaces
 *                     and line breaks are kept; a line break is a `\n` in the text.
 * - `{ items }`     → a list of that item type
 * - `{ blocks }`    → those block types (a list item); `kept` adds types stored
 *                     content may hold but edits never put here
 * - `{ parts }`     → one or more of those types, in any order, which exist
 *                     only inside this block (the rows of a grid, the
 *                     slots of a row).
 *                     A part never stands on its own in the document and is
 *                     never offered as something to insert or turn into.
 *                     Unlike `{ items }`, the block is not a list.
 */
export type ContentModel =
    | 'text'
    | 'code'
    | { items: string }
    | {
          blocks: readonly string[];
          /**
           * More block types stored content may hold here (`ANY_LIST` allowed). They load, show and edit as stored,
           * but no edit puts a new one here (typing, toolbar, commands, paste, drop).
           */
          kept?: readonly string[];
      }
    | { parts: readonly string[] };

/** Whether a block's content is text, which is what a selection and a caret live in (inline text or code). */
export const holdsText = (content: ContentModel | undefined): content is 'text' | 'code' =>
    content === 'text' || content === 'code';

/**
 * Inside a block's `content.blocks`, stands for every mounted list (a block with
 * `content: { items }`), so a list item can allow nesting without naming lists.
 */
export const ANY_LIST = '@anyList';

/**
 * A mark that is only a tag: `tag` stands in for `toHtml` and, unless given, `parse`
 */
type TagMarkDefinition<TValue> = { tag: string; parse?: readonly MarkParseRule<TValue>[]; toHtml?: never } & Omit<
    MarkDefinition<TValue>,
    'toHtml' | 'parse'
>;

/**
 * `defineBlock` for marks. A mark that is only a tag may give `tag` in place
 * of `toHtml` and `parse`.
 * @example
 * const bold = defineMark({ tag: 'strong' });
 */
export const defineMark = <TValue extends object = Record<string, never>>(
    definition: (MarkDefinition<TValue> & { tag?: never }) | TagMarkDefinition<TValue>,
): MarkDefinition => {
    if (!('tag' in definition)) {
        return definition as unknown as MarkDefinition;
    }
    const { tag, parse, ...rest } = definition;
    return { ...rest, toHtml: () => ({ tag, children: true }), parse: parse ?? [{ tag }] } as unknown as MarkDefinition;
};

/** A mark: stored as `true` on the text node when it carries nothing, else as its value. */
export type MarkDefinition<TValue = Record<string, unknown>> = {
    /** Where the mark sits when marks nest on the same text: lower wraps higher, ties keep plugin order. Defaults to `0`. */
    nesting?: number;
    /** Text typed at the end of the mark carries it on. Defaults to true; a link says false. */
    inclusive?: boolean;
    /** Mark types that cannot sit on the same text as this one: putting either mark on takes the other off. Naming it in one mark is enough. A type no mounted plugin registers is ignored. */
    excludes?: readonly string[];
    /**
     * Typing rules and single-character hotkeys do not act on text carrying this mark — inline code keeps `--`, `**` and `@` as typed.
     * @default false
     */
    excludesInputRules?: boolean;
    /**
     * Clearing marks with `keepSurviving` leaves this mark on, where clearing without it removes every mark.
     * @default false
     */
    survivesClear?: boolean;
    /** What the mark carries when put on without a value (a toggle, a parse rule). Defaults to `{}`. */
    defaults?: TValue;
    /** Styles the mark's own tags show by default, which pasted HTML repeats without meaning them as formatting. */
    defaultStyles?: readonly DefaultStyle[];
    /** The mark's markup around its text, which goes where `children: true` is. */
    toHtml: (value: TValue) => HtmlSpec;
    parse: readonly MarkParseRule<TValue>[];
    /** How the mark reads from and writes to Markdown. Without it, the mark is a loss on write. */
    markdown?: MarkdownMarkForm<TValue>;
    render?: {
        /** Readonly view in place of `toHtml`. */
        component?: ComponentType<{ value: TValue; children: ReactNode }>;
    };
};

/** `defineBlock` for inline elements. */
export const defineInline = <TValue extends object = Record<string, never>>(
    definition: InlineDefinition<TValue>,
): InlineDefinition => definition as unknown as InlineDefinition;

/**
 * A void inline element (a mention, a line break): no text of its own, its value stored flat on the document node
 */
export type InlineDefinition<TValue = Record<string, unknown>> = {
    /**
     * What the inline stores when inserted or parsed without a value. Unused when the plugin has an `edit` view for it.
     * @default {}
     */
    defaults?: TValue;
    toHtml: (value: TValue) => HtmlSpec;
    parse: readonly ParseRule<TValue>[];
    /** How the inline reads from and writes to Markdown. Without it, the inline is a loss on write. */
    markdown?: MarkdownInlineForm<TValue>;
    /**
     * The inline is a line break, which a block of `'code'` holds as `\n`. At most one inline is.
     * @default false
     */
    lineBreak?: boolean;
    render?: {
        /** Readonly view in place of `toHtml`. */
        component?: ComponentType<{ value: TValue }>;
    };
};

/** A token as the Markdown reader hands it to a read rule. */
export type MarkdownToken = {
    /** The markdown-it token type: `heading_open`, `link_open`, `code_inline`. */
    type: string;
    /** The element name: `h2`, `a`. */
    tag: string;
    /** Any attribute name, such as `href` or `start`. */
    attrs: Readonly<Record<string, string>>;
    content: string;
    /** The info string of a fence, such as `ts title="a.ts"`, and `''` for any other token. */
    info: string;
};

/** Reads a token as a node. `value` returns null for a token that is not this node, and the next rule is tried. */
export type MarkdownReadRule<TValue> = { token: string; value?: (token: MarkdownToken) => TValue | null };

/**
 * Reads the start of the text right after a mark. The match is taken out of that text, and `value` gives the mark's
 * new value; null keeps the text and the value. Only a mark that wraps its text, such as a link, reads a suffix; a
 * mark read from one token, such as inline code, does not.
 */
export type MarkdownSuffixPattern<TValue> = {
    pattern: RegExp;
    value: (value: TValue, match: RegExpExecArray) => TValue | null;
};

/** A read rule for a mark, which can also take attributes written right after it, such as `{target="_blank"}`. */
export type MarkdownMarkReadRule<TValue> = MarkdownReadRule<TValue> & { suffix?: MarkdownSuffixPattern<TValue> };

/** Reads text the writer did not escape as an inline, by pattern. */
export type MarkdownTextPattern<TValue> = { pattern: RegExp; value: (match: RegExpExecArray) => TValue | null };

/**
 * What a block writes before its first line and before every later line. `rest` is null for a block that holds
 * one line (a heading): a line break inside it writes as a space, and is a loss.
 * A void block writes its `first` alone as its line.
 */
export type MarkdownLinePrefix = { first: string; rest: string | null };

/** What a mark writes before and after its text. */
export type MarkdownDelimiters = {
    open: string;
    close: string;
    /** Written as is right after `close`, such as attributes. */
    suffix?: string;
    /**
     * The text inside is written as is, never escaped.
     * @default false
     */
    literal?: boolean;
    /**
     * The text inside is a link's text, where Markdown reads no other link.
     * @default false
     */
    linkText?: boolean;
};

/** Where an item sits in its list, counted from 0. */
export type MarkdownListItem = {
    index: number;
    /** True for a list that directly follows a list of the same type, which must use its other marker to stay apart. */
    alternate: boolean;
};

/**
 * What an inline writes: `text` is escaped, `markdown` is written as is, and
 * `lineBreak` is a backslash and a newline, or a bare newline with `breaks: true`.
 */
export type MarkdownInlineOutput =
    | { kind: 'text'; text: string }
    | { kind: 'markdown'; markdown: string }
    | { kind: 'lineBreak' };

/** How a block reads from and writes to Markdown. */
export type MarkdownBlockForm<TValue = Record<string, unknown>> = {
    read: readonly MarkdownReadRule<Partial<TValue>>[];
    /** For a list, called once per item. Null: this value has no Markdown form, which is a loss. */
    write: (value: TValue, item: MarkdownListItem) => MarkdownLinePrefix | null;
};

/** The lines a fenced block writes before and after its code. */
export type MarkdownFence = { open: string; close: string };

/** How a code block reads from and writes to Markdown. */
export type MarkdownCodeForm<TValue = Record<string, unknown>> = {
    read: readonly MarkdownReadRule<Partial<TValue>>[];
    /** Null: this value has no Markdown form, which is a loss. */
    write: (value: TValue, code: string) => MarkdownFence | null;
};

/** What a mark wraps, as its form reads it to choose its delimiters. */
export type MarkdownMarkContent = {
    /** The plain text of the mark's run. */
    text: string;
    /** True when other marks or inline elements sit inside this mark's run. */
    marked: boolean;
};

/** How a mark reads from and writes to Markdown. */
export type MarkdownMarkForm<TValue = Record<string, unknown>> = {
    read: readonly MarkdownMarkReadRule<TValue>[];
    /** Null: this value has no Markdown form, which is a loss. */
    write: (value: TValue, content: MarkdownMarkContent) => MarkdownDelimiters | null;
};

/** How an inline reads from and writes to Markdown. */
export type MarkdownInlineForm<TValue = Record<string, unknown>> = {
    read: readonly (MarkdownReadRule<TValue> | MarkdownTextPattern<TValue>)[];
    /** Null: this value has no Markdown form, which is a loss. */
    write: (value: TValue) => MarkdownInlineOutput | null;
};

/**
 * Where a default style is declared: on the element that shows it, or on anything inside it.
 */
export type DefaultStyleScope = 'self' | 'inside';

/**
 * A style a node's own tags show by default is not formatting where pasted HTML repeats it: a link's underline written on a span inside it.
 * Mark rules that read `property` see the value with `strip` applied, and nothing when it strips to empty.
 */
export type DefaultStyle = {
    /**
     * A CSS property name: `text-decoration`.
     */
    property: string;
    /**
     * `'self'` strips on the node's own tags; `'inside'` also on elements inside them.
     */
    scope: DefaultStyleScope;
    /**
     * Takes the declared value and returns it without what the node already shows.
     */
    strip: (cssValue: string) => string;
};

/**
 * One rule for reading pasted HTML back into a node. Leave `value` out when the
 * element carries none (`<strong>`); return null from it when the element is
 * not this node after all (a `span` without a colour is no font colour).
 */
export type ParseRule<TValue> = {
    /** A CSS selector: `strong`, `a[href]`, `li[data-checked]`. */
    tag: string;
    value?: (element: HTMLElement) => TValue | null;
};

/**
 * A rule that matches any element whose own `style` attribute declares the CSS property, handed the declared value.
 * It never stops tag rules or other style rules from reading the same element.
 */
export type StyleParseRule<TValue> = {
    /**
     * A CSS property name: `font-weight`.
     */
    style: string;
    /**
     * Never set: lets TypeScript tell a style rule from a tag rule.
     */
    tag?: undefined;
    /**
     * Receives the declared CSS value and returns the mark's value, or null when
     * the declaration is not this mark.
     */
    value: (cssValue: string) => TValue | null;
};

/**
 * When `clears` is true for the declared value, the element's content does not carry the mark even if an ancestor set it (`<strong><span style="font-weight:normal">`).
 */
export type MarkClearRule = {
    /**
     * A CSS property name: `font-weight`.
     */
    style: string;
    /**
     * Never set: lets TypeScript tell a clear rule from a tag rule.
     */
    tag?: undefined;
    /**
     * Receives the declared CSS value and returns true when it takes the mark off.
     */
    clears: (cssValue: string) => boolean;
};

/**
 * The rules a mark reads pasted HTML with: by tag, by declared style, or to clear it. The `style?: undefined` lets TypeScript type a style rule's `value`.
 */
export type MarkParseRule<TValue> =
    | (ParseRule<TValue> & { style?: undefined })
    | StyleParseRule<TValue>
    | MarkClearRule;

/** An attribute every text block carries: how it styles the block, and how it is read back. */
export type BlockAttributeDefinition = {
    /** Value when the attribute is absent. */
    default?: string;
    /** The CSS it puts on the block's outermost element, or null when the value is not one it writes. */
    style: (value: string) => StyleMap | null;
    /** Read it back from a pasted element, or null when the element does not set it. */
    parse?: (element: HTMLElement) => string | null;
};
