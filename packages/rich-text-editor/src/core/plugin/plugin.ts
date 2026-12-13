/* (c) Copyright Frontify Ltd., all rights reserved. */

// The editing half of the plugin author's guide: the plugin that adds the editing UI to a
// content (see the schema layer), the toolbar entries it offers as data, then menu, keyboard,
// paste and typing hooks.

import { type ComponentType, type ReactNode } from 'react';

import { onlyTypeOf, type RtePluginSchema, typesOf } from '#/core/schema';

import { type EditorControlApi, type RteSelectionSnapshot } from './commands';

/**
 * A feature, described as data: its `content` and how to interact with it. It
 * never runs anything itself: effects go through the `EditorControlApi` it is handed.
 */
export type RtePlugin = RtePluginSchema & {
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
 * A component that draws the editing UI of a node.
 *
 * The editor calls the view as a render function each time it draws, with the latest plugin list.
 * Keep the view itself free of hooks and put state in the component it returns, so the state
 * survives when the host passes a new plugin. A view with hooks still works as long as each new
 * plugin gives the same function for the type; a different function with other hooks breaks the
 * rules of hooks. A class, `memo` or `forwardRef` view is rendered as an element instead, and
 * remounts, losing its state, when a new plugin brings a new one.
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
 * The characters that may come right before a word starts, besides the start of a block, as the body of a
 * character class: whitespace, an opening bracket or a quote. Whether an inline element counts is for each
 * reader to say, as `INLINE_PLACEHOLDER` is not part of it.
 */
export const WORD_START_CONTEXT = String.raw`\s([{<'"“‘`;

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
