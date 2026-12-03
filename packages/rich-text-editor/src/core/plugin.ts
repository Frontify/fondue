/* (c) Copyright Frontify Ltd., all rights reserved. */

// The plugin author's guide, in the order an author meets it: the content a
// plugin declares (blocks, marks, inlines), the plugin that adds the editing UI
// to it, the toolbar entries it offers as data, then menu, keyboard, paste and
// typing hooks.

import { type ComponentType, type CSSProperties, type ReactNode } from 'react';

import { type EditorControlApi, type RteSelectionSnapshot } from './commands';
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

/**
 * A feature, described as data: its `content` and how to interact with it. It
 * never runs anything itself: effects go through the `EditorControlApi` it is handed.
 */
export type RtePlugin = {
    /**
     * Tells a plugin from a content. Set by `definePlugin`; a plugin written by hand must set it too.
     */
    kind: 'plugin';
    id: string;
    content?: RteContent;
    /**
     * Toolbar controls this feature offers, in the order given
     */
    toolbar?: readonly RteToolbarEntry[];
    /**
     * The editor's view of a node in place of its `toHtml`, by the node's type
     *
     * - A block keeps the outer element `toHtml` gives it; the view draws what
     *   is inside, with the content as `children`.
     * - A mark's view is the whole element, with the run's text as `children`.
     * - An inline inserted without a value (`api.insert(type)`) is a draft the
     *   view completes: its `value` is null until then. A type that is only ever a
     *   draft goes under `drafts`.
     */
    edit?: Record<string, RteEditView>;
    /**
     * Inline types that exist only while their view completes them, such as a picker a typed
     * character opens, keyed by type, with that view. They are only ever drafts, as `edit`
     * describes, and not content: nothing stores, renders, exports or parses them, and the
     * document handed out leaves them out even if their view gives them a value.
     * `api.insert(type)` puts one at the caret; the view replaces it with what it makes.
     */
    drafts?: Record<string, RteEditView>;
    /**
     * Which cluster of the toolbar its entries sit in. Groups follow a fixed
     * order, entries keep mount order inside theirs, and entries with no group
     * come last, together.
     */
    toolbarGroup?: RteToolbarGroup;
    /**
     * Entries for the floating bar's "Turn into" menu and the `/` menu, in the order given
     */
    commands?: readonly RteBlockCommand[];
    /**
     * Keybindings, keyed `Mod-b` style (Mod = Cmd on macOS, Ctrl elsewhere) or
     * by a single typed character (`@`). Modifiers are Mod, Cmd, Meta, Ctrl,
     * Alt and Shift in any case; any other throws when the editor mounts. They run
     * before the editor's own, in plugin order.
     */
    hotkeys?: Record<string, RteHotkey>;
    /** Text rewritten as it is typed: markdown shortcuts and autolinks. */
    inputRules?: readonly (RteInputRule | RteDelimiterRule)[];
    /** Runs before the editor's own paste, in plugin order. */
    onPaste?: PasteHandler;
};

/**
 * What `definePlugin` takes: a plugin whose `id` may be left out
 */
export type RtePluginDefinition = Omit<RtePlugin, 'id' | 'kind'> & { id?: string };

/**
 * Declares a plugin. The `id` defaults to the only type its content declares;
 * with none or several, it throws unless an `id` is given.
 * @example
 * const quotePlugin = () =>
 *     definePlugin({
 *         content: quoteContent,
 *         toolbar: [{ label: 'Quote', icon: IconSpeechBubbleQuote }],
 *         inputRules: [{ kind: 'block', match: '> ', block: 'quote' }],
 *     });
 */
export const definePlugin = ({ id, ...plugin }: RtePluginDefinition): RtePlugin => {
    const resolved = id ?? onlyTypeOf(plugin.content);
    if (resolved === undefined) {
        const types = typesOf(plugin.content);
        if (types.length === 0) {
            throw new Error('A plugin that declares no type needs an `id`.');
        }
        throw new Error(`A plugin that declares several types (${types.join(', ')}) needs an \`id\`.`);
    }
    if (resolved === '') {
        throw new Error('A plugin `id` cannot be empty.');
    }
    return { kind: 'plugin', id: resolved, ...plugin };
};

/**
 * Delimiters that wrap text in the plugin's only mark, such as `{ delimiter: '**' }`
 */
export type RteDelimiterRule = {
    delimiter: string;
    /**
     * Fires only where the delimiters stand apart from words: the opening one follows the start of the line,
     * whitespace or an opening bracket, and the closing one is not followed by a word character or `.`.
     * The same flag on a `mark` rule works the same way.
     * @default false
     */
    wordBounded?: boolean;
};

/**
 * A component that draws the editing UI of a node
 */
// oxlint-disable-next-line typescript/no-explicit-any -- the views of one plugin have different value types.
export type RteEditView = ComponentType<EditProps<any, any>>;

/**
 * What an icon component is called with
 */
export type RteIconProps = { size?: 16 | 20 };

/**
 * An icon component, such as one from `@frontify/fondue-icons`
 */
// A bare function type: ComponentType's `propTypes` check makes it invariant in its props.
export type RteIcon = (props: RteIconProps) => ReactNode;

/**
 * What the editor hands a label function: the language its own UI is shown in, such as `'de-CH'`
 */
export type RteLabelContext = { lang: string };

/**
 * A control's name: text already in the host's language, or a function the editor
 * calls with its language each time it draws the control, so the name follows a
 * change of language without the plugin being built again.
 * @example
 * label: ({ lang }) => hostStrings(lang).insertVideo
 */
export type RteLabel = string | ((context: RteLabelContext) => string);

/**
 * What every toolbar control has, whether it is a button or custom UI
 */
type RteToolbarEntryBase = {
    /**
     * The mark, block or inline type the control turns on and off
     * @default onlyTypeOf(plugin.content)
     */
    toggles?: string;
    /**
     * The button's accessible name and tooltip, and the control's name in the `/` menu
     */
    label: RteLabel;
    /**
     * Hotkey in `Mod-b` style, shown in the tooltip. It toggles `toggles`
     * unless the plugin's `hotkeys` binds the same key.
     */
    shortcut?: string;
    /**
     * Whether the control is in the floating bar (`'inline'`) or not (`'hidden'`).
     * The top toolbar shows every control regardless.
     * @default "inline" for a mark, "hidden" otherwise
     */
    floating?: 'inline' | 'hidden';
    /**
     * Also offers the control in the `/` menu, and in Turn into for a text block
     * or list. `keywords` are extra words it is found by.
     */
    menu?: { keywords?: readonly string[] };
};

/**
 * A toolbar control, declared as data: a button given an `icon`, or custom UI given a `render`
 */
export type RteToolbarEntry = RteToolbarEntryBase &
    (
        | {
              /**
               * Icon of the button
               */
              icon: RteIcon;
              render?: never;
          }
        | {
              /**
               * Custom UI in place of the button. It runs inside a component of its own, so
               * it may use hooks (always the same ones), and re-renders only when its props change.
               */
              render: (props: ToolbarItemProps) => ReactNode;
              /**
               * Icon of the entry's `/` menu command
               */
              icon?: RteIcon;
          }
    );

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
export type GridRole = 'grid' | 'row' | 'slot' | 'headerSlot';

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
 * - `{ blocks }`    → those block types (a list item)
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
    | { blocks: readonly string[] }
    | { parts: readonly string[] };

/** Whether a block's content is text, which is what a selection and a caret live in (inline text or code). */
export const holdsText = (content: ContentModel | undefined): content is 'text' | 'code' =>
    content === 'text' || content === 'code';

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

/**
 * What the editor hands a node's `edit` view: the same for blocks, marks
 * and inlines. `TCurrent` is what `value` can be right now: an inline's is
 * null while it is a draft.
 */
export type EditProps<TValue, TCurrent = TValue> = {
    value: TCurrent;
    /** The node's content, still editable (a block's text, a mark's run); put it where the content belongs. Absent for inlines. */
    children?: ReactNode;
    /** Store a new value: on the block, across the mark's whole run, on the inline. */
    setValue: (value: TValue) => void;
    /** The selection is in the node, or (for an inline) the caret sits right after it. */
    isFocused: boolean;
    /** The node is inside a selected range. The editor already paints the highlight. */
    isSelected: boolean;
    /** Its editing UI is open — set by `setOpen`, or from outside (the toolbar's `openEditor`). */
    isOpen: boolean;
    setOpen: (open: boolean) => void;
    /** Take it away: the block, the mark (keeping its text), the inline. */
    remove: () => void;
    api: EditorControlApi;
};

/** An attribute every text block carries: how it styles the block, and how it is read back. */
export type BlockAttributeDefinition = {
    /** Value when the attribute is absent. */
    default?: string;
    /** The CSS it puts on the block's outermost element, or null when the value is not one it writes. */
    style: (value: string) => StyleMap | null;
    /** Read it back from a pasted element, or null when the element does not set it. */
    parse?: (element: HTMLElement) => string | null;
};

// --- Toolbar ---

/**
 * The toolbar's clusters, in the order they are drawn: undo and redo, text
 * style, inline marks, colour, link, lists, alignment, inserts, then panels.
 */
export const RTE_TOOLBAR_GROUPS = [
    'history',
    'text',
    'marks',
    'color',
    'link',
    'lists',
    'align',
    'insert',
    'panels',
] as const;

export type RteToolbarGroup = (typeof RTE_TOOLBAR_GROUPS)[number];

/**
 * What a toolbar entry's `render` gets: the API, the selection, and commands
 * bound to the entry's toggled type. Anything else goes through `api`.
 */
export type ToolbarItemProps = {
    api: EditorControlApi;
    /**
     * The entry's `label`
     */
    label: string;
    /**
     * The entry's `shortcut`, if it has one
     */
    shortcut?: string;
    /**
     * The entry's toggled type at the selection, or null when the selection is not in one
     */
    selectedNode: SelectedNode | null;
    selection: RteSelectionSnapshot;
    /**
     * The selection carries this mark, or sits in this block. `'mixed'` when
     * only part of a selected range carries the mark; never for anything but a
     * mark. Never on for an inline.
     */
    isActive: boolean | 'mixed';
    /**
     * Toggle the mark, wrap or unwrap the list, switch a text block to this
     * type or back to a paragraph, insert the void block or the inline.
     * `value` is what is stored when turning it on. Does nothing for a block
     * holding other blocks (a list item), or an entry with no type of its own.
     */
    toggle: (value?: Record<string, unknown>) => void;
    /**
     * Open the plugin's `edit` view on its node at the selection
     */
    openEditor: () => void;
};

/**
 * The entry's toggled type at the selection: a mark, a block or an inline.
 *
 * A mark is found as its whole run, edges included — a caret at the end of a
 * link still finds the link. A block is the innermost one of that type around
 * the selection. An inline is never found: the selection sits beside one.
 */
export type SelectedNode = {
    type: string;
    /** Its value — a mark's attributes, a block's attributes. */
    value: Record<string, unknown>;
    /** The text it covers; for a block, the selected text. */
    text: string;
};

// --- Menus, keyboard, paste, typing ---

/** A labelled entry a plugin offers to the "Turn into" menu and the `/` menu. */
export type RteBlockCommand = {
    /** Unique across plugins, e.g. `'heading-1'`. */
    id: string;
    /** What the menus call it: `'Heading 1'`. */
    label: RteLabel;
    icon?: RteIcon;
    /** Further words the `/` menu filters by: `['h1', 'title']`. */
    keywords?: readonly string[];
    /** `'turnInto'` converts the current block (and is offered by `/` too); `'insert'` adds something (only `/`). */
    group: 'turnInto' | 'insert';
    /** Whether the selection is already this — the Turn-into button shows the active label. */
    isActive?: (selection: RteSelectionSnapshot) => boolean;
    /** Whether the command can run on the selection; omitted, it always can. The menus leave out one that cannot. */
    isAvailable?: (selection: RteSelectionSnapshot, api: EditorControlApi) => boolean;
    run: (api: EditorControlApi) => void;
};

export type RteHotkey = {
    /**
     * What the keyboard reference calls the binding: `Align left`
     */
    label: string;
    run: HotkeyHandler;
};

/** A plugin's handler for one key. Return `false` to leave the key to the next handler, and in the end the editor and browser. */
export type HotkeyHandler = (api: EditorControlApi) => boolean | void;

/**
 * Where a paste was copied from: an editor of this package, whose markup pastes back as it was, or anywhere else.
 */
export type PasteSource = 'editor' | 'elsewhere';

export type Paste = { text: string; html: string | null; source: PasteSource };

/**
 * A plugin's `onPaste`, handed the paste. Return true when handled: the default paste and later plugins are skipped.
 */
export type PasteHandler = (paste: Paste, api: EditorControlApi) => boolean;

/**
 * How a `markPattern` token loses the end it does not own, such as the full stop of the sentence it ends.
 */
export type RteMarkPatternTrim = {
    /**
     * Characters dropped from the end of the token. The engine anchors the pattern to the token's end.
     */
    punctuation: RegExp;
    /**
     * Each closing bracket a token may end in, and the opening one it closes.
     * A closing bracket is dropped only while the token holds no opening one left for it to close.
     */
    pairs: Readonly<Record<string, string>>;
};

/**
 * A text pattern rewritten while typing. Declared, not implemented: the editor
 * does the matching, so a plugin only says what to look for.
 */
export type RteInputRule =
    /** Wrapping delimiters turn into a mark: `**bold**`, `` `code` ``. */
    | { kind: 'mark'; key: string; delimiter: string; wordBounded?: boolean }
    /** A prefix turns the block into another type: `## ` becomes a level-2 heading. */
    | { kind: 'block'; match: string; block: string; attributes?: Record<string, unknown> }
    /** A prefix wraps the block in a list: `- `, `1. `. `itemAttributes` set attributes on the new item: `[x] ` starts it checked. */
    | { kind: 'list'; match: string; list: string; itemAttributes?: Record<string, unknown> }
    /**
     * A token ended by a space, Enter or Shift-Enter (or punctuation then one
     * of them) becomes text carrying the mark: an autolink. Backspace right
     * after takes the mark back. `pattern` matches the token only; the engine
     * anchors it to the end of the text before the terminator. A `value`
     * that returns null leaves the token as typed.
     */
    | {
          kind: 'markPattern';
          pattern: RegExp;
          mark: string;
          value: (match: string) => Record<string, unknown> | null;
          /**
           * What the token's end may hold that is not part of it, so it stays outside the mark.
           * @default no trimming: the token ends where `pattern` says
           */
          trim?: RteMarkPatternTrim;
      }
    /**
     * Text swapped for other text the moment its last character is typed, no
     * space needed: `->` becomes `→`. A string matches as written; a pattern
     * is anchored to the end of the text before the caret, so a lookbehind can
     * say what may not come before it, and its `replace` may use `$1` to `$9`:
     * there, `$` and a digit from 1 to 9 is always a group reference, and one
     * the pattern lacks throws. An inline element reads as U+FFFC in the text. The rule steps aside when
     * the text it would replace carries a mark that opts out (inline code).
     * Only the matched text is replaced, so match a character only to look at
     * it with a lookbehind.
     */
    | {
          kind: 'text';
          match: string | RegExp;
          replace: string;
          /**
           * Fire only once the NEXT typed character ends the run, and that
           * character stays after the replacement. A character ends the run when
           * it matches `runEnd`. Any other character leaves the text as typed.
           * @default false
           */
          waitForRunEnd?: boolean;
          /**
           * The characters that end a run, for a rule that waits for the run to end.
           * @default whitespace or one of `, ; : ! ? ) ] } …` (not `.`, which may be a decimal point or a file extension)
           */
          runEnd?: RegExp;
      };
