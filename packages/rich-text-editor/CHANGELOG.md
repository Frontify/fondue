# @frontify/fondue-rich-text-editor

## 0.1.0-rc.10

### Minor Changes

- [#3241](https://github.com/Frontify/fondue/pull/3241) [`8375b44`](https://github.com/Frontify/fondue/commit/8375b44461a85da1a3c2457bfa19733c6e9fe6b5) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): add a bottom toolbar placement

  `toolbarPlacement` takes `'bottom'`: an always-visible row below the text, the mirror of `'top'`. The default stays `'top'`, and `'top'` and `'floating'` are unchanged.

- [#3237](https://github.com/Frontify/fondue/pull/3237) [`ac946bf`](https://github.com/Frontify/fondue/commit/ac946bff069da1e08ba498e0388312c462ca79c6) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): a list or check item can carry a text style. `withLegacyRichTextLimits` fits the editor to what the legacy format holds: it limits what legacy cannot hold and allows a text style on a list or check item, only when a text style plugin is present. Default editors and renderers are unchanged.

  - Inside such an editor, choosing a text style on a list or check item styles that item in place. "Text" takes the style off a styled item in place, and takes a plain item out of its list. Either choice also drops the style the block's text stored in the legacy format, so the choice survives a save. Outside such an editor, the item leaves the list.
  - `api.blocks.setType` takes a third argument, `{ leaveLists: true }`, that takes the blocks out of their lists even where their items can hold the type. Reset formatting uses it.
  - Turning a heading into a list keeps the heading inside the item. So does typing `# ` (up to `#### `) in an item, and a heading inside a list item in pasted HTML or parsed Markdown.
  - Enter at the end of a styled item starts the next item in the same style. Enter at the start puts a plain empty item above.
  - The legacy reader draws an item's text style as a text style block. It returns `exact` when all of an item's text shares one text style name, or when an item without text has it on its empty text nodes, and `requires-review` (code `list-item-style`) only for mixed styles, `quote`, or other names the format does not have.
  - Blank text (spaces, line breaks, empty) beside styled text does not decide an item's style. Spaces and line breaks are saved in the item's style.
  - A heading element directly in a list item with one style reads as `normalized`, with the code `heading-in-item`, and is written back as the item's paragraph.
  - Saving to the legacy format writes an item's style on its text, replacing a style the text kept from before. An item without text keeps the style on its empty text. An empty text node beside a link or a mention is written without a style.
  - The `RteDocument` type allows a text style block in list and check items.

  Hosts that read legacy data should pass their plugins through `withLegacyRichTextLimits`: the reader can return a text style block inside a list or check item, which editors built from the default plugins do not hold. Such an editor loads the block as an opaque unknown block inside the item, kept but not editable, while a renderer with the default plugins draws it.

### Patch Changes

- [#3234](https://github.com/Frontify/fondue/pull/3234) [`5d648ae`](https://github.com/Frontify/fondue/commit/5d648aed0675502401eee4e208948d551bab3ddd) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): turn lists on and off for a selection that starts outside a list

  Turning a list on or off now works when the selection starts above a list or covers the whole document. Before, it wrapped the existing list in a new one, which showed a double marker. A selection that starts in a list of that type takes its items out, as the pressed button shows. The selection stays over the same text. One click is one change and one undo step. Turning a list on changes nothing when the selection holds a block that cannot be a list item, such as a code block or a table; a divider in it stays as it is. Within a list, the selection behaves as before. With Select All, `api.selection.get()` now reports the first text block and its lists as `block` and `blocks`.

- [#3244](https://github.com/Frontify/fondue/pull/3244) [`2572a0f`](https://github.com/Frontify/fondue/commit/2572a0f1a30d6905fbb116b05bcbd8e90c625c18) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): a column break that is first, or right after another one, no longer makes `toLegacyRichText` lossy. It is left out of the legacy value and reported as `dropped-column-break`, which leaves the result `exact`. A document of column breaks only is written as one empty paragraph. An exhaustive `switch` over the write diagnostic codes needs a case for the new code.

## 0.1.0-rc.9

### Patch Changes

- [#3088](https://github.com/Frontify/fondue/pull/3088) [`df4af2a`](https://github.com/Frontify/fondue/commit/df4af2a07e4b8ce095b3219d754892ae8573b78e) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): the Enter that confirms an input-method composition no longer picks an emoji in the emoji search

- [#3230](https://github.com/Frontify/fondue/pull/3230) [`1562c2f`](https://github.com/Frontify/fondue/commit/1562c2ff2863f371ee5317d7ef201f274fdc579f) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): focus the link form inside dialogs

  Opening a link form inside a dialog now focuses its first field so keyboard users can create and edit links.

- [#3033](https://github.com/Frontify/fondue/pull/3033) [`5dcc006`](https://github.com/Frontify/fondue/commit/5dcc006e5da700bbcde41bb1d3a70a7cd2bd3b58) Thanks [@jcosta33](https://github.com/jcosta33)! - docs(RichTextEditor): the `markPattern` input rule docs describe any token that becomes a mark, not only links

- [#3235](https://github.com/Frontify/fondue/pull/3235) [`a94b358`](https://github.com/Frontify/fondue/commit/a94b358ef260eab1493f962aaebccb42dc186329) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): mark Text as current in the "Turn into" menu for a paragraph inside a table cell

## 0.1.0-rc.8

### Minor Changes

- [#3218](https://github.com/Frontify/fondue/pull/3218) [`d21c8dd`](https://github.com/Frontify/fondue/commit/d21c8ddfb93e492edcb80feb640a0b346efef56b) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: make the package compatible with React 19, `@frontify/fondue` itself still requires React 18

- [#3195](https://github.com/Frontify/fondue/pull/3195) [`722f8e0`](https://github.com/Frontify/fondue/commit/722f8e09510bf122e6a9c9d2b53a8f14fae9d6a5) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): add opt-in `withLegacyRichTextLimits(plugins)` for hosts saving to the legacy rich text format. It limits nested lists to bullet/number lists within regular items and checklists within check items, and keeps `[~] ` as text instead of starting an in-progress item. Imported in-progress checks become unchecked with a visible `[~] ` prefix. Native editor defaults and shipped plugin APIs stay unchanged.

### Patch Changes

- [#3227](https://github.com/Frontify/fondue/pull/3227) [`8aa4727`](https://github.com/Frontify/fondue/commit/8aa4727e3b29ca101269ccb8c93f7f709aa89a4f) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): prevent horizontal scrolling in link search results

- [#3229](https://github.com/Frontify/fondue/pull/3229) [`861f95a`](https://github.com/Frontify/fondue/commit/861f95a69cef9810e8f3a614bc6ad6ead8a3ffe4) Thanks [@jcosta33](https://github.com/jcosta33)! - Italic, bold `**`, strikethrough `~~`, and inline-code backticks use the same word-boundary rule as bold `__`. This keeps expression-like input and delimiters before an existing word or full stop literal. Delimiters immediately after punctuation such as `:` or `-` also stay literal, and a word typed after the closing delimiter cannot prevent formatting that has already fired.

- [#3225](https://github.com/Frontify/fondue/pull/3225) [`e691adf`](https://github.com/Frontify/fondue/commit/e691adf07c88213fa0cc7834cc043c305032d0bf) Thanks [@noahwaldner](https://github.com/noahwaldner)! - refactor(RichTextEditor): follow the new lint rules, with no change in behaviour

## 0.1.0-rc.7

### Minor Changes

- [#3187](https://github.com/Frontify/fondue/pull/3187) [`b33d1bb`](https://github.com/Frontify/fondue/commit/b33d1bb0580148c56f638335a410340c5cbc9cab) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): add `convertLegacyRichText`, which reads a legacy Slate rich text value into the editor's document and reports what it could not keep. It is exported from the package root.

- [#3191](https://github.com/Frontify/fondue/pull/3191) [`cfe7dba`](https://github.com/Frontify/fondue/commit/cfe7dba112844ead5aca5574b21806cc6e9e694a) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): add `findUncoveredContent(document, { plugins })`, which lists each block, inline, misplaced block and misplaced text run of a document that the given plugins cannot hold, with its path. A code block with a child that is not a bare text run is listed whole, as a block. A key the editor carries as it is, such as an undeclared key on a block or an unknown mark on a text run, is held and not listed.

- [#3188](https://github.com/Frontify/fondue/pull/3188) [`974cea3`](https://github.com/Frontify/fondue/commit/974cea386785f1c23a1b4b95d941c6189d32195b) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): read legacy Slate links, buttons and mentions in `convertLegacyRichText`, and add `toLegacyPlainText`, which reads the plain text of a legacy Slate value. A new `resolveMention` option looks up a mention's names; without it, or when the lookup throws or returns anything but a resolved name and username, a mention reads its stored name and is reported as `mention-unresolved`. New review codes: `link-unsafe`, `link-conflict`, `button-style-unknown`, `mention-unresolved`. A link address is read only when it points somewhere safe both as stored and as an HTML attribute decodes it, so `&[#106](https://github.com/frontify/fondue/issues/106);avascript:` and an address that decodes to a control character, such as `&[#9](https://github.com/frontify/fondue/issues/9);//user@evil.test/`, are refused. A button address is read as the browser reaches it, decoded once (`?a=1&amp;b=2` reads as `?a=1&b=2`); an anchor address stays as stored.

- [#3200](https://github.com/Frontify/fondue/pull/3200) [`8866746`](https://github.com/Frontify/fondue/commit/88667463fb2d8d3dc57c1fa089e8aee20cafc046) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): `convertLegacyRichText` reads every well-formed legacy value into an editable document. It returns `exact`, `normalized` (an editable `document` and diagnostics that say what the reader changed), `requires-review` (only `list-item-style`, for a text style on a list or check item's text), `unsupported`, or `invalid` (only a value that is not an array of nodes). The `normalized` codes are `indent-jump`, `link-unsafe`, `link-conflict`, `button-style-unknown`, `mention-unresolved`, `excluded-marks`, `color-unparsed`, `unknown-element`, `unknown-property`, `text-coerced`, `type-missing`, `paragraph-type`, `column-break-moved`, `list-empty`, `check-item-flattened`, `button-line-break`, `button-repeated`, `link-merged`, `link-empty`, `property-dropped` and `node-dropped`. An element the reader does not map is replaced by its content, and a member that is neither text nor an element is dropped and reported as `node-dropped`. A mention reads as its stored text without `resolveMention`, or with an unknown category. With `resolveMention` and a known category, a mention it cannot look up keeps its stored `value`, or takes its id as the name without one, and reports `mention-unresolved`; on save its name is written as `value`, so a mention stored without one gains `value` set to its id.

  `convertLegacyRichText` takes the same `columns` option as `toLegacyRichText`, with the same default of 1. Only the first `columns - 1` stored active column breaks read as column breaks; a later one stays on its block and is written back unchanged. Pass the same `columns` to read and to save. Legacy keys the editor keeps but no plugin draws, such as an inactive or surplus `breakAfterColumn`, log once per key in development.

  A host that switches over `outcome` handles `normalized`:

  ```ts
  const result = convertLegacyRichText(storedValue, {
    columns,
    resolveMention,
  });
  switch (result.outcome) {
    case "exact":
    case "normalized":
      // Editable. For `normalized`, `result.diagnostics` says what changed.
      return result.document;
    case "requires-review":
      return result.document; // Open for a person to check.
    case "unsupported":
    case "invalid":
      return null; // Keep the legacy value.
  }
  ```

  Save with the same options: `toLegacyRichText(document, { columns })`.

- [#3189](https://github.com/Frontify/fondue/pull/3189) [`dbc310f`](https://github.com/Frontify/fondue/commit/dbc310fadcbe5f135f9466dbcb24c7f10a32a3c3) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): add `toLegacyRichText`, which writes an editor document as a legacy Slate value and reports what the legacy format cannot hold. A column break past the column count is written inactive, as legacy saves it: its `inactive-column-break` diagnostic leaves the result `exact`.

- [#3185](https://github.com/Frontify/fondue/pull/3185) [`5deebaa`](https://github.com/Frontify/fondue/commit/5deebaa8a9e850ede52d042a02e762b05ce952e5) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): let the `quote` look set `borderInlineStartWidth` and `paddingInlineStart`, the width of the bar where a quote's lines start and the space after it. Set both to `0` to draw quotes without the bar, as legacy quotes did. The `quote` entry of `TextStyleLook` is now a `QuoteLook`: a `TextLook` with these two fields. Left out, they keep Fondue's bar and padding.

- [#3201](https://github.com/Frontify/fondue/pull/3201) [`774e3da`](https://github.com/Frontify/fondue/commit/774e3dadc30d2594cf92c22d41c73ee70963749b) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): let a host set a text link's underline. `look.text.textDecoration` sets it, and links stay underlined when it is unset.

- [#3207](https://github.com/Frontify/fondue/pull/3207) [`0f19c76`](https://github.com/Frontify/fondue/commit/0f19c7681d26d98d15d2698c4d89d534ca45c75a) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): translate the labels of a mention with no username

  The labels of a mention with no stored username ("Unknown person", "Unknown group", "Unknown mention") are now editor strings. They follow the `ThemeProvider` locale, in the editor and in `RichTextRenderer`, and the host needs no setup.

  The HTML and markdown exports stay English, because they know no language.

  `RichTextRenderer` ships a small table of the strings its content shows, which adds about 5 KB gzip.

- [#3196](https://github.com/Frontify/fondue/pull/3196) [`b0c7edf`](https://github.com/Frontify/fondue/commit/b0c7edfad690a066e0791359f14b9212ca9ab8d6) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): type an em dash with three hyphens: with the `dashes` group of `typographyPlugin`, `---` becomes `—` once a space or punctuation follows, as `--` becomes `–`.

### Patch Changes

- [#3186](https://github.com/Frontify/fondue/pull/3186) [`fe9e680`](https://github.com/Frontify/fondue/commit/fe9e68086508b3b0b0e78081b52ca10417f40b52) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): keep a check item's box right before its text when the text is aligned

  In a centred, end, left or right aligned check item, the checkbox now moves with the text and sits right before its first line, in the editor and the renderer, in left-to-right and right-to-left. Before, it stayed at the start of the row. Start and justified items do not change, and neither do items that hold a nested list or more than one paragraph: their box stays at the start of the row.

- [#3198](https://github.com/Frontify/fondue/pull/3198) [`3c7c16a`](https://github.com/Frontify/fondue/commit/3c7c16aafbd23941edb4d6d34ef1f4124e8f8032) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): turn a styled block into a list with the list shortcuts and the list button; the block becomes a plain list item, as in the legacy editor.

- [#3203](https://github.com/Frontify/fondue/pull/3203) [`f490846`](https://github.com/Frontify/fondue/commit/f49084643b12ff1993fa5e94b73654903f23aa3c) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): a list item with centred or end-aligned text draws its bullet or number right before the text, as legacy did; start-aligned items keep the marker outside.

- [#3214](https://github.com/Frontify/fondue/pull/3214) [`ee741cd`](https://github.com/Frontify/fondue/commit/ee741cd7a72a36f881100bbd94182118c6363f60) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): translate the emoji picker's results message

  The message a screen reader announces for the picker's search results follows the editor's language, like the rest of the picker.

- [#3205](https://github.com/Frontify/fondue/pull/3205) [`adc6f57`](https://github.com/Frontify/fondue/commit/adc6f571235ba6d27a1b2f0883bcc07d20fdfa3a) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): show the list buttons in the floating toolbar

  The floating toolbar shows the bullet, numbered and checkbox list buttons. To keep the marks-only bar, leave the list plugins out of `plugins`.

- [#3204](https://github.com/Frontify/fondue/pull/3204) [`e93411a`](https://github.com/Frontify/fondue/commit/e93411a24003e0cb8164c5fe2aa8e3e4674f56f9) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): keep what the user typed when the link popover closes

  Text gets focus back at once after Save, Cancel or Escape in the link, font colour or emoji popover, or after a choice in the table menu, so what the user types next is kept.

- [#3197](https://github.com/Frontify/fondue/pull/3197) [`e0309dd`](https://github.com/Frontify/fondue/commit/e0309dd7f6ecf543eba8006715ea658403c9c2e9) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): keep focus in the text when Tab can't indent a list item. In a list, Tab and Shift-Tab are always handled by the editor: on a first item Tab does nothing, instead of moving focus to the item's checkbox or out of the editor. Escape still leaves the editor, and Shift-Tab in a grid's first slot still moves focus out.

- [#3202](https://github.com/Frontify/fondue/pull/3202) [`a18263e`](https://github.com/Frontify/fondue/commit/a18263e656d2e3c8b46cd50f392532e68e924b8b) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): show a plugin's changed options without a remount

  A plugin's `edit` and `drafts` views, such as the mention picker and its `items`, follow the latest `plugins` prop. The editor calls each view as a render function, so keep hooks in the component it returns; a view with hooks must stay the same function for its type. A later list that drops a view for a type the editor already shows makes the editor show its error message: remount it with a new `key` instead.

- [#3208](https://github.com/Frontify/fondue/pull/3208) [`c0bea9b`](https://github.com/Frontify/fondue/commit/c0bea9bb345da883699aff856979d82025a095e7) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): the number of a numbered list item is drawn in the same font family, weight and style as the item's text, with normal figures, instead of the browser's tabular figures.

- [#3199](https://github.com/Frontify/fondue/pull/3199) [`9f69e66`](https://github.com/Frontify/fondue/commit/9f69e666b7aff154352e1bf69e0acb26e17b1dec) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): keep a single block's style when Select all is replaced. When the whole document is one text block, Select all followed by typing, Backspace, Delete or a paste of text keeps that block's type, text style and alignment. With two or more blocks, the result is still one plain paragraph.

## 0.1.0-rc.6

### Minor Changes

- [#3184](https://github.com/Frontify/fondue/pull/3184) [`f11729e`](https://github.com/Frontify/fondue/commit/f11729ef50f6cc886c5aac4a730c7af078cd2625) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): add `api.blocks.split()`, which splits the text block at the selection as Enter does outside a list, keeping its alignment, and returns false where Enter would not split. A host whose Enter submits can bind Shift-Enter to a new paragraph: `hotkeys: { 'Shift-Enter': { label, run: (api) => api.lists.split() || api.blocks.split() } }`.

### Patch Changes

- [#3182](https://github.com/Frontify/fondue/pull/3182) [`c7f0846`](https://github.com/Frontify/fondue/commit/c7f08463a2ec5b7d5df9da83897269d5620d4c6e) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): give a list nested in the other list type the look of its depth

  A bulleted list inside a numbered list, or the other way round, used to start again at its first level's marker and indent. Lists now count their depth across both types, and each type keeps its own look for each level. A list nested in a list of its own type looks as before. A check list counts as a level too.

- [#3180](https://github.com/Frontify/fondue/pull/3180) [`b67dff1`](https://github.com/Frontify/fondue/commit/b67dff18be70fe3a1b209526309f05b00b7baea2) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): show the placeholder at the empty block's text alignment

  The placeholder now follows the block's computed `text-align`, whether the block's own alignment sets it or the host's container does, in left-to-right and right-to-left. In a right-to-left editor with no alignment, it now sits at the start (right) instead of the left. The caret does not move.

- [#3181](https://github.com/Frontify/fondue/pull/3181) [`efd835f`](https://github.com/Frontify/fondue/commit/efd835f03d2bc338a81dd4eb14fbc1ecc8bf6a85) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): keep the typed text when a mark shortcut such as `*text*` or a typed web address closes in input the browser reports as several characters at once

  Typing ` * and *` right after italic text that was toggled off threw an error and lost the typed text. A web address and its space arriving in one input did the same.

## 0.1.0-rc.5

### Minor Changes

- [#3166](https://github.com/Frontify/fondue/pull/3166) [`0761e96`](https://github.com/Frontify/fondue/commit/0761e96f93dfd75b3d4cf83eb2c1e2f4598d872a) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): a plugin can declare `drafts`, inline types that exist only while their view completes them and are never content. The emoji picker's draft is one, so writing Markdown no longer reports it as a loss.

- [#3131](https://github.com/Frontify/fondue/pull/3131) [`54d41c8`](https://github.com/Frontify/fondue/commit/54d41c863dc60c918992004338babde704b40c35) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): add `codeBlockPlugin`, a code block that keeps its text as written, with an optional language, written as HTML `<pre><code class="language-ts">` and as a Markdown fence. It is not in `defaultPlugins`: add it to `plugins` to edit or read code blocks.

### Patch Changes

- [#3169](https://github.com/Frontify/fondue/pull/3169) [`d2c6db4`](https://github.com/Frontify/fondue/commit/d2c6db4ed7283f54dac050ded0d22ffb5341953d) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): escape `*`, `` ` ``, `[` and `@` in Markdown only where a reader would parse them

  `serializeToMarkdown` no longer puts a backslash before every `*`, `` ` ``, `[` and `@`. These are now written as they are:

  - a `*` that is alone in the block, or has spaces on both sides, unless it starts a bullet or a rule
  - a `` ` `` with no `` ` `` after it, unless it starts a code fence or follows a code span
  - a `[` with no `]` after it
  - an `@` that does not follow a letter, a digit or a symbol an email address may hold

  A character that starts the text right after a `\` keeps its backslash. An address typed as text now gets one backslash, `https\://`, instead of two. Stored Markdown that hosts show as raw text has fewer backslashes. The Markdown still reads back to the same document.

- [#3160](https://github.com/Frontify/fondue/pull/3160) [`df3c330`](https://github.com/Frontify/fondue/commit/df3c330bf7c4b7d486c393210609aee3a5403f0d) Thanks [@jcosta33](https://github.com/jcosta33)! - refactor(RichTextEditor): split the core into model, schema, codecs and plugin layers

  Each layer imports only the layers below it, so a page that only shows a document never loads editing code. Nothing changes for hosts or plugin authors: the exports and their types stay the same.

- [#3173](https://github.com/Frontify/fondue/pull/3173) [`272676b`](https://github.com/Frontify/fondue/commit/272676b9e5125118a02cf80cb23c14feec1a15c1) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): open the mention list and the emoji picker above the typed text when there is no room below, and keep them inside the viewport at its right and left edges

- [#3164](https://github.com/Frontify/fondue/pull/3164) [`a7a89be`](https://github.com/Frontify/fondue/commit/a7a89be90b7e8ac80e49f57f75d1f15e4eef1166) Thanks [@jcosta33](https://github.com/jcosta33)! - refactor(RichTextEditor): move naming, retry recovery and focus out of the editor component

  The editor's own naming rule, its recovery after a crash, the focus a new editor takes, and its toolbar hotkeys each move into their own module. Nothing changes for hosts or plugin authors: the exports and their types stay the same.

## 0.1.0-rc.4

### Minor Changes

- [#3132](https://github.com/Frontify/fondue/pull/3132) [`a6f9804`](https://github.com/Frontify/fondue/commit/a6f980453bb60972b8a4092d3141bd260b397d89) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): add `horizontalRulePlugin` and `horizontalRuleContent`, a horizontal rule written as `<hr>` and as `---` in Markdown; hosts add it to their plugins, it is not in the defaults.

- [#3137](https://github.com/Frontify/fondue/pull/3137) [`b7388bd`](https://github.com/Frontify/fondue/commit/b7388bd6b3623aeb5cb18a25924295dac8b4c676) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextRenderer): take `id` and `data-test-id` and set them on the element the document sits in, as `RichTextEditor` already does. With neither set, the output is unchanged.

- [#3134](https://github.com/Frontify/fondue/pull/3134) [`49ee8b7`](https://github.com/Frontify/fondue/commit/49ee8b7af246cef58aef1da46c2f60a02d06c691) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): add `collapse` to `columnBreakContent` and `columnBreakPlugin`. With `collapse: true` the columns show as one column in a narrow container, below 440px for 2 columns and 740px for more, as the legacy editor did; the element around the content then becomes an inline-size container, so a parent that shrinks to fit its content must give it a width. Without it, nothing changes.

- [#3152](https://github.com/Frontify/fondue/pull/3152) [`b05359e`](https://github.com/Frontify/fondue/commit/b05359e7c2720a3093d2b05eb5ce41417dc52afc) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): draw the toolbar with Fondue's small controls and 16px icons

- [#3154](https://github.com/Frontify/fondue/pull/3154) [`a0645b0`](https://github.com/Frontify/fondue/commit/a0645b01e17e22ef3a67655f2abeb45c8951d6ae) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): the text style select, Turn into menu and `/` menu leave out styles the block's parent cannot hold, such as headings in a table cell, instead of offering them and doing nothing. Adds `api.blocks.canSetType(type, value)`, and `RteBlockCommand.isAvailable` now receives the api as its second argument.

### Patch Changes

- [#3121](https://github.com/Frontify/fondue/pull/3121) [`f4357c3`](https://github.com/Frontify/fondue/commit/f4357c3b6143ec5b9787cd8d62cb03bfabdb2aef) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): keep `start` and `end` alignment from stored and pasted content

  Stored or pasted `start` and `end` now render and survive, and follow the direction the text is shown in. A browser copy writes `text-align: start`, which the editor used to drop. The toolbar checks the side a stored `start` or `end` resolves to in the editor's direction. The editor still writes `left`, `center`, `right` and `justify`. `AlignAttribute['align']` gains `start` and `end`, so an exhaustive `switch` over it needs two more cases. Clicking the lit button on a stored `start` or `end` writes that physical side rather than clearing it. A block attribute's `style` in `defineContent` may now return `null` for a value it does not write.

- [#3158](https://github.com/Frontify/fondue/pull/3158) [`ce7fe97`](https://github.com/Frontify/fondue/commit/ce7fe9749280c378906f4d4f1e642bff0c63fb41) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): show the alignment a block is laid out with in the toolbar

  A block with no stored alignment now shows the side its text starts on as checked, so an Arabic paragraph in a left-to-right page shows "Align right". The control API gains `selection.blockDirection()`, the direction the browser lays out the selection's block in, or `null` when there is no block or no layout.

- [#3150](https://github.com/Frontify/fondue/pull/3150) [`c82e0c8`](https://github.com/Frontify/fondue/commit/c82e0c8a8482a526c230dcc82caf03b5b9f892e1) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): a stored block its parent cannot hold now loads and is kept unchanged, instead of the editor failing to load. For example, a column break in a table cell. A list holding something other than its items still fails to load.

- [#3148](https://github.com/Frontify/fondue/pull/3148) [`d3d6f8a`](https://github.com/Frontify/fondue/commit/d3d6f8acd0fba4ab471cc679548865affe8a4831) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): the link preview no longer opens again after a link edit is saved, where it covered the controls under it. A click on the link shows it again.

- [#3127](https://github.com/Frontify/fondue/pull/3127) [`1a9bd68`](https://github.com/Frontify/fondue/commit/1a9bd68ace77d41632be634ab247020ea9114755) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): export `isAllowedLookValue` so hosts can omit rejected CSS values before building a look. A style value with a comment (`/*`) or an unclosed quote or bracket is now dropped, and a look with one throws, as such a value hid the declarations after it; close it, as in `"Helvetica Neue", sans-serif` or `calc(1em + 2px)`.

- [#3139](https://github.com/Frontify/fondue/pull/3139) [`321fadd`](https://github.com/Frontify/fondue/commit/321fadd7607816de2c372fa2cacdd9d7840db99c) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): an inline no plugin defines keeps its text in the readonly view, the HTML export and plain text, and the editor shows the text of a known inline inside it.

- [#3144](https://github.com/Frontify/fondue/pull/3144) [`552b2f0`](https://github.com/Frontify/fondue/commit/552b2f0317f47009633b6aafc6c3e42006ff0953) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): let each text block take its direction from its own text

  In the editor, the readonly renderer and `serializeToHtml`, each text block (paragraph, heading, quote) that holds a letter now carries `dir="auto"`, so a right-to-left paragraph in a left-to-right page reads right to left and starts on the right. List items and check items follow their text too, so a marker or checkbox sits on the side the text starts; this needs `:has()` and `:dir()` in the browser (Chrome 120, Safari 16.4, Firefox 121). A block with no letters (empty, digits only) carries no `dir` and follows its surroundings in every browser. In a left-to-right page, left-to-right content renders as before; in a right-to-left page, an English paragraph now reads left to right. The direction is not stored in the document.

## 0.1.0-rc.3

### Minor Changes

- [#3128](https://github.com/Frontify/fondue/pull/3128) [`89ac8c1`](https://github.com/Frontify/fondue/commit/89ac8c1c1a9b75feca6a26f7a3deb760a07889a2) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): `linkPlugin({ look })` takes `paddingInlineStart` and `paddingInlineEnd` for button links and for the text link box. They follow the `dir` attribute on the page or on an element around the editor: the start is the left in left-to-right text and the right in right-to-left text. Text links take these instead of `paddingLeft` and `paddingRight`. On button links, `paddingLeft` and `paddingRight` work as before and always stay on their side, but are deprecated: in left-to-right text use `paddingInlineStart` for the left and `paddingInlineEnd` for the right, and in right-to-left text the other way round. Where a button sets both kinds for the same side, the start or end field wins, so a host can add the new fields before it removes the old ones. A page that sets right-to-left only through the CSS `direction` property gets the start on the left: set `dir="rtl"` as HTML asks.

- [#3120](https://github.com/Frontify/fondue/pull/3120) [`61dd224`](https://github.com/Frontify/fondue/commit/61dd22401b86c5e651fd54ceec6a03a5687605c9) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): `linkPlugin({ look })` takes `marginTop` and `marginBottom` for button links, and a box for text links: `paddingTop`, `paddingRight`, `paddingBottom`, `paddingLeft`, `backgroundColor`, `borderColor`, `borderWidth`, `borderStyle` and `borderRadius`. A field left out keeps Fondue's look, so links look the same until a host sets one.

- [#3122](https://github.com/Frontify/fondue/pull/3122) [`b444bed`](https://github.com/Frontify/fondue/commit/b444bed43b95c8f47de9541550fd718124e70b27) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): set the gap between a list marker and its item text with `gap` in a bullet or numbered list level's look. A string marker such as `'•'` gets no room of its own, so set `gap` to keep it off the text. With `gap` set, leave the trailing space out of the string: the space adds to the gap. Left out, the look does not change in left-to-right text. In right-to-left text a list's indent now sits on the right, the side its markers hang on, where it used to sit on the left.

- [#3092](https://github.com/Frontify/fondue/pull/3092) [`2d2d2c3`](https://github.com/Frontify/fondue/commit/2d2d2c3e11a1185d87a890152d334ad56c622398) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): `autoFocus` puts the caret before the first text or after the last when the editor mounts. Plugins do the same with `api.focus('start' | 'end')`. After a crash, the editor puts the caret after the last text, never on a trailing void block.

- [#3123](https://github.com/Frontify/fondue/pull/3123) [`fb1320b`](https://github.com/Frontify/fondue/commit/fb1320b7b2e735a4acfbbcfe6cacc0925dd56efd) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): read and write Markdown from the new `@frontify/fondue-rich-text-editor/codecs` entry (`@frontify/fondue/rich-text-editor/codecs`).

  `parseMarkdown(markdown, { plugins })` returns a document for display. Use `parseMarkdownWithLosses(markdown, { plugins })` before editing stored Markdown. If it reports a loss, keep the original Markdown. `serializeToMarkdown(document, { plugins })` returns the Markdown and any document features that it could not keep.

  Plugins declare a `markdown` form next to `toHtml` and `parse`. Hosts can replace a form through `overrides`. A mention writes its label as text. A host override can read and write its mention syntax.

- [#3126](https://github.com/Frontify/fondue/pull/3126) [`f0327f6`](https://github.com/Frontify/fondue/commit/f0327f667463235d460d85cf254f86b50b6e7a59) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): a Markdown mark override can read and write attributes written right after the mark, such as the `{:target="_blank"}` suffix on stored links. A read rule's `suffix: { pattern, value }` matches at the start of the text that directly follows the mark and turns it into part of the mark's value; a write returns `suffix` next to `open` and `close`. A round trip that keeps the value reports no loss. Text typed right after a mark that the mark's own suffix pattern would read is reported as a loss.

- [#3130](https://github.com/Frontify/fondue/pull/3130) [`1d33402`](https://github.com/Frontify/fondue/commit/1d334023ee39c48cfbfdb45cb16521751a57840e) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): read and write GFM tables in Markdown. With the table plugin, `parseMarkdown` reads a GFM table as a table whose first row holds header cells, and `serializeToMarkdown` writes it back with each `|` in a cell escaped. What GFM cannot hold is listed in `losses`, never thrown. A break in a cell writes as a space, and a short row is padded. A row header, a body cell in the first row and a header cell below it are written as GFM header and body cells. A table with no rows writes nothing. A table with a merged cell, a row with no cells, or a cell that holds more than one paragraph writes its cells as paragraphs.

- [#3119](https://github.com/Frontify/fondue/pull/3119) [`9256274`](https://github.com/Frontify/fondue/commit/9256274436a43daa374c78c25999cd6473906dd2) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): add `validateDocument`, which tells whether a stored value is a structurally valid document without the editor, the DOM or ProseMirror, so it runs in Node. It returns `{ valid: true, document }` or `{ valid: false, issues }`, each issue a `reason` (`not-an-object`, `unsupported-version`, `not-an-array`, `missing-type`, `malformed-text`, `cycle`) and the JSON Pointer `path` of the offending value. It reports at most 100 issues, the first ones in document order, with a repeated node's issues at every path, and never throws on parsed JSON. Unknown block, inline and mark types and extra keys pass, because the editor keeps them.

### Patch Changes

- [#3113](https://github.com/Frontify/fondue/pull/3113) [`d9a247d`](https://github.com/Frontify/fondue/commit/d9a247dded33222334b9da1122f0f3e019bb7053) Thanks [@jcosta33](https://github.com/jcosta33)! - Update dependencies to the latest patch and minor versions the current ranges already allow. Scroll area moves to 1.4.0, which includes the thumb-tracking fix, and the local patch is removed.

- [#3118](https://github.com/Frontify/fondue/pull/3118) [`1f20c5c`](https://github.com/Frontify/fondue/commit/1f20c5c8d75fea36e3ae54ebee2c9db39a2466f2) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): open a link in a new tab when its HTML target is `_blank` or `_new` in any letter case, such as `_BLANK` or `_NEW`

- [#3095](https://github.com/Frontify/fondue/pull/3095) [`7842775`](https://github.com/Frontify/fondue/commit/78427757a54152d73cf7a212392afc51d32c7716) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): draw toolbar dividers only between groups that show a control

- [#3125](https://github.com/Frontify/fondue/pull/3125) [`82c079a`](https://github.com/Frontify/fondue/commit/82c079aa9e5b0c6ca24233fc34ba27f44b123fec) Thanks [@jcosta33](https://github.com/jcosta33)! - refactor(RichTextEditor): `@frontify/fondue-rich-text-editor/codecs` (`@frontify/fondue/rich-text-editor/codecs`) now also exports `serializeToHtml` and `toPlainText`. The root entry still exports both, unchanged.

## 0.1.0-rc.2

### Minor Changes

- [#3077](https://github.com/Frontify/fondue/pull/3077) [`fd30c44`](https://github.com/Frontify/fondue/commit/fd30c4450cfb77bfa0c063e28bb1e1cd6df8e78d) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor)!: translate the editor and its shipped plugins into the 11 Fondue languages. The editor speaks the language of `ThemeProvider`'s `locale`. A plugin `label` can be a function of the editor's language. The `labels` prop is removed

- [#3091](https://github.com/Frontify/fondue/pull/3091) [`7e8cab8`](https://github.com/Frontify/fondue/commit/7e8cab85503ef706b46ede4c1b72e344736d097c) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): add `id`, set on the editable element (on the read-only view's root while read-only or showing its crash message), and `data-test-id`, set on the editor's root and defaulting to `fondue-rich-text-editor`.

- [#3103](https://github.com/Frontify/fondue/pull/3103) [`8d5be35`](https://github.com/Frontify/fondue/commit/8d5be35210180c9ba62519d93b052be122a4a98c) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): add `maxRows` to cap the content at that many lines of body text, scrolling inside the editor with the toolbar staying in view, and set `data-keyboard-focus` on the editable's container while its text has keyboard focus (not a click), so a host box can draw Fondue's focus ring as Fondue's Textarea does

- [#3098](https://github.com/Frontify/fondue/pull/3098) [`c95ae86`](https://github.com/Frontify/fondue/commit/c95ae86188922942674fbc382981c39f81a6ccd3) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor)!: `RichTextRenderer`, `serializeToHtml`, `parseHtml` and `toPlainText` require `plugins` and no longer fall back to `defaultContent`, so a read-only view bundles only the plugins it passes. Pass `defaultContent` from `@frontify/fondue-rich-text-editor/plugins` to keep every shipped plugin. The editor still defaults to `defaultPlugins`.

- [#3102](https://github.com/Frontify/fondue/pull/3102) [`1ccf04f`](https://github.com/Frontify/fondue/commit/1ccf04f4f42846da6403f526c2e9aee2ab8d8239) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): add `required` and `status` (`'neutral' | 'error'`), set as `aria-required` and `aria-invalid` on the editable element, and `aria-errormessage`, applied while `status` is `'error'`. The editor draws no border; the host draws the field's error look.

- [#3034](https://github.com/Frontify/fondue/pull/3034) [`a6217b1`](https://github.com/Frontify/fondue/commit/a6217b17481a20eaf530aee759fe4bcfc21ad42a) Thanks [@jcosta33](https://github.com/jcosta33)! - refactor(RichTextEditor): the document spaces its blocks as a layout stack, whatever their tags, so a block from a new plugin gets the gap between blocks. A block that holds blocks spaces them itself with the `stack` mixin; list and to-do items keep theirs tight, and table cells use the document gap. Margins a block's look hands over through `--rte-own-margin-top` and `--rte-own-margin-bottom` still replace the gap.

- [#3097](https://github.com/Frontify/fondue/pull/3097) [`a6693d1`](https://github.com/Frontify/fondue/commit/a6693d18439060546fed779248e303b26942af1b) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): tablePlugin adds an "Insert table" button to the toolbar; the button and the `/` entry are left out inside a table

- [#3067](https://github.com/Frontify/fondue/pull/3067) [`c818a03`](https://github.com/Frontify/fondue/commit/c818a0336a7b15407302f682552e9a4cf45967f4) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor)!: `textStyleContent` is now a function taking `{ look }`, so the renderer can draw the host's text looks without the text style plugin. Replace `textStyleContent` with `textStyleContent()`.

### Patch Changes

- [#3100](https://github.com/Frontify/fondue/pull/3100) [`5af8952`](https://github.com/Frontify/fondue/commit/5af89527bc62b334a7b4d2a92dea9ab65b077faa) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): announce the number of emoji search results

- [#2926](https://github.com/Frontify/fondue/pull/2926) [`66a61e2`](https://github.com/Frontify/fondue/commit/66a61e2dbe2ec6b11b8e55f2aeda4cf48c8b1007) Thanks [@renovate](https://github.com/apps/renovate)! - chore(deps): update dependency prosemirror-view to v1.42.9

- [#3115](https://github.com/Frontify/fondue/pull/3115) [`487d311`](https://github.com/Frontify/fondue/commit/487d3112e14537e077895a744feacb2138b69032) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): keep the content free of a focus outline in Firefox when the host's stylesheet styles `:-moz-focusring`, as Tailwind's preflight does

- [#3032](https://github.com/Frontify/fondue/pull/3032) [`c071e21`](https://github.com/Frontify/fondue/commit/c071e2108b19b31e49dea5c3950fb9d79d2c1901) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): in the font colour flyout, Enter in any colour field saves, and the flyout opens on the first suggested colour

- [#3110](https://github.com/Frontify/fondue/pull/3110) [`5e6a0da`](https://github.com/Frontify/fondue/commit/5e6a0dabbda7e64bf9e4e677902861743d74ede2) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): show a value the editor reported earlier, so Cancel restores the saved document

- [#3094](https://github.com/Frontify/fondue/pull/3094) [`ff01a22`](https://github.com/Frontify/fondue/commit/ff01a2248dcecf7ab0ebfe8b57aa6452076807c7) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): read tables in stored HTML and pastes as tables when the table plugin is mounted

- [#3101](https://github.com/Frontify/fondue/pull/3101) [`3693a48`](https://github.com/Frontify/fondue/commit/3693a48b6d54182e4a857123588b1c5a3bfd429d) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): leave Left and Right to the open Text style list, so they no longer apply a style and move focus out of the toolbar

- [#3096](https://github.com/Frontify/fondue/pull/3096) [`a0fe11f`](https://github.com/Frontify/fondue/commit/a0fe11fdda122bceef518d3f76cc7c930b1328b0) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): find the editors in the table paste browser test by data-test-id

## 0.1.0-rc.1

### Minor Changes

- [#3005](https://github.com/Frontify/fondue/pull/3005) [`7409b82`](https://github.com/Frontify/fondue/commit/7409b82bd17c2cd220523ba543982737e152f36c) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): keyboard reference generated from the plugins. A hotkey is now `{ label, run }`. A hotkey or toolbar shortcut that names an unknown modifier throws when the editor mounts, and so do the shortcut helpers. Toolbar tooltips write the Apple modifiers in macOS order (⇧⌘X, not ⌘⇧X). Alt+F10 moves focus to the toolbar only as exactly Alt+F10, the WAI-ARIA toolbar key, so Shift+Alt+F10 and Ctrl+Alt+F10 no longer do.

- [#3065](https://github.com/Frontify/fondue/pull/3065) [`66ed807`](https://github.com/Frontify/fondue/commit/66ed8071068ece76e44b1583f41a0b8002a9774b) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): links come in two kinds, text and button (primary, secondary, tertiary). Offer buttons with `linkPlugin({ kinds: ['text', 'button'] })` and set each kind's look with `look: { text, button }`.

- [#2983](https://github.com/Frontify/fondue/pull/2983) [`d6df217`](https://github.com/Frontify/fondue/commit/d6df2178dfb9f3f5a4bd0ea4843c2b5a181a1ce4) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): add page search and link editing flows. `linkPlugin({ search })` offers the app's own pages as link targets.

- [#2984](https://github.com/Frontify/fondue/pull/2984) [`7bcaa1a`](https://github.com/Frontify/fondue/commit/7bcaa1a9a03aacbc31df41231a121d7ae9dca0d3) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): the mention picker shows Searching while a search takes long and offers Retry when it fails, draws an avatar only from a safe image URL, and `@` in inline code starts no mention; a mention's name is now wrapped in `<bdi>` in exported HTML; a malformed stored mention shows "Unknown person", "Unknown group" or "Unknown mention" for an empty username, has control characters stripped from what it shows, and writes no `data-mention-kind` for an unknown kind

- [#3064](https://github.com/Frontify/fondue/pull/3064) [`056f840`](https://github.com/Frontify/fondue/commit/056f840cf9743c3926e40bc4ee1f131d5406a77e) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): add `parseHtml` to load stored HTML into a document, read the way a paste is

- [#2981](https://github.com/Frontify/fondue/pull/2981) [`6e27664`](https://github.com/Frontify/fondue/commit/6e27664788d01d3deb813b8ff54b88a9021f91d9) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): read pasted marks the way the browser does and make sub and superscript exclusive

- [#2985](https://github.com/Frontify/fondue/pull/2985) [`157a973`](https://github.com/Frontify/fondue/commit/157a973c3677b1f46a9202aaa4d288be89498ee0) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): submit on Enter, and reset formatting as one undo step that keeps links. `blurOnBreakPlugin` is now called, with an optional `onBreak`. `blocks.setType` now lifts every list in the range, which Turn into inherits

- [#2982](https://github.com/Frontify/fondue/pull/2982) [`e65f3ea`](https://github.com/Frontify/fondue/commit/e65f3ea2cf67486e3dedf6111124ce513e69b394) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): keep typing rules out of code and technical text. `typographyPlugin` is now a function: call `typographyPlugin()` or `typographyPlugin({ groups })` instead of passing `typographyPlugin`.

- [#3053](https://github.com/Frontify/fondue/pull/3053) [`add8b74`](https://github.com/Frontify/fondue/commit/add8b74449c70c93d37f40bfe22279ff6a930447) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat(RichTextEditor): let a block command say whether it can run on the selection (`isAvailable`), so the menus leave it out when it cannot

- [#3056](https://github.com/Frontify/fondue/pull/3056) [`fe256cd`](https://github.com/Frontify/fondue/commit/fe256cdb1021418dde83fc68f3f89f27042e8f87) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat(RichTextEditor): let blocks lay out in rows and columns

- [#3068](https://github.com/Frontify/fondue/pull/3068) [`6b2684e`](https://github.com/Frontify/fondue/commit/6b2684ecd55a1105f21fba50d740a5fd9f960532) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix(RichTextEditor): the "Turn into" and `/` menus list only the block commands that can run on the selection, never one disabled

- [#3055](https://github.com/Frontify/fondue/pull/3055) [`8589915`](https://github.com/Frontify/fondue/commit/8589915b529a3c088572697eb86e23401bc76a93) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat(RichTextEditor): let markup say how many columns and rows an element spans, and what a header labels

- [#3063](https://github.com/Frontify/fondue/pull/3063) [`034b822`](https://github.com/Frontify/fondue/commit/034b8228998b3c5c18c06dad29d8c315751f1929) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor)!: set the link look with `linkPlugin({ look })`, and hand the renderer the same look with `linkContent({ look })`. `textStylePlugin({ presets })` and `textStyleContent({ presets })` no longer take `link`, so move `presets.link` to `look`. `linkContent` is now a function, so replace `linkContent` with `linkContent()`.

  `defaultPlugins` already holds a `linkPlugin()`. Adding a second link plugin next to it throws `Duplicate edit view "link"` at mount, because each `linkPlugin()` call builds its own edit view. Replace the default one in place instead:

  ```ts
  const plugins = defaultPlugins.map((plugin) => {
    if (plugin.id === "link") {
      return linkPlugin({ look });
    }
    return plugin;
  });
  ```

- [#3066](https://github.com/Frontify/fondue/pull/3066) [`f22bdc8`](https://github.com/Frontify/fondue/commit/f22bdc859bbb40218f12097e92f51982705866ab) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): let hosts set the look of list markers per nesting level. `bulletListPlugin()` and `numberedListPlugin()` take `{ look }` to set the marker, its colour, its size (bullets only) and the indent of the first three levels, which repeat deeper down. `bulletListContent({ look })` and `numberedListContent({ look })` take the same, so a renderer given only content draws them. A marker with no colour or size of its own takes the body text's, so it matches its item under a body look.

- [#3051](https://github.com/Frontify/fondue/pull/3051) [`97e3b89`](https://github.com/Frontify/fondue/commit/97e3b893c9b5143fcc56ab79addc5cf7890493f2) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat(RichTextEditor): let a block declare parts that exist only inside it

- [#3002](https://github.com/Frontify/fondue/pull/3002) [`3899388`](https://github.com/Frontify/fondue/commit/3899388e4e6e9e9344eab2ffd8c6dd28ad2410b3) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): let hosts set the look of body text, block quotes and links through `textStylePlugin({ presets })`.

- [#2977](https://github.com/Frontify/fondue/pull/2977) [`f5c4140`](https://github.com/Frontify/fondue/commit/f5c4140e8c0050eb64f14dc70e6b8d9d4f0ac315) Thanks [@jcosta33](https://github.com/jcosta33)! - refactor(RichTextEditor): keep plugin content apart from editing UI; plugins move their editing UI out of content

- [#3070](https://github.com/Frontify/fondue/pull/3070) [`5607c0a`](https://github.com/Frontify/fondue/commit/5607c0a0aa704be8c1679b858b0d311455d04509) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat(RichTextEditor)!: every plugin is now a function. Call `boldPlugin()`, `linkPlugin()`, `bulletListPlugin()` and so on instead of passing `boldPlugin`; this applies to `boldPlugin`, `italicPlugin`, `underlinePlugin`, `strikethroughPlugin`, `codePlugin`, `subscriptPlugin`, `superscriptPlugin`, `fontColorPlugin`, `linkPlugin`, `alignPlugin`, `bulletListPlugin`, `numberedListPlugin`, `checkListPlugin`, `quotePlugin`, `historyPlugin`, `resetFormattingPlugin`, `softBreakPlugin` and `blurOnBreakPlugin`. `defaultPlugins` stays a list.

- [#3075](https://github.com/Frontify/fondue/pull/3075) [`a46d5eb`](https://github.com/Frontify/fondue/commit/a46d5eb75809096b414130d125b487b79be2d80f) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor)!: move the shipped plugins, their content, `defaultPlugins`, `defaultContent` and the plugin option and look types to `@frontify/fondue-rich-text-editor/plugins`; the root keeps the editor, the renderer and the plugin authoring API

- [#3006](https://github.com/Frontify/fondue/pull/3006) [`1b16542`](https://github.com/Frontify/fondue/commit/1b165420459e0e50370f693491db711b60a914ec) Thanks [@jcosta33](https://github.com/jcosta33)! - perf(RichTextEditor): the renderer, `serializeToHtml` and `toPlainText` no longer load the editing registry; a plugin list with a duplicate edit view or a malformed hotkey now renders instead of throwing, and only the editor rejects it

- [#3052](https://github.com/Frontify/fondue/pull/3052) [`3f2bb4b`](https://github.com/Frontify/fondue/commit/3f2bb4bbe9cc68f0135d802f781c04ed7705f8ce) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat(RichTextEditor): tell plugins whether text, a whole node or part of a grid is selected

- [#3073](https://github.com/Frontify/fondue/pull/3073) [`6e61bf7`](https://github.com/Frontify/fondue/commit/6e61bf758d1e77e7575d8caededc47849113abbd) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat(RichTextEditor): `RtePlugin.*` now lists only the plugin authoring types you write by hand. `defineBlock`, `defineMark`, `defineInline`, `defineContent` and `definePlugin` infer the rest. Removed: `MarkState`, `ToolbarGroup`, `ToolbarEntry`, `EditView`, `Icon`, `Definition`, `Content`, `DefaultStyle`, `ParseRule`, `MarkParseRule`, `StyleParseRule`, `MarkClearRule`.

- [#3058](https://github.com/Frontify/fondue/pull/3058) [`6918851`](https://github.com/Frontify/fondue/commit/69188511317e8dfbc0b95a74aca849f5e344b275) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat(RichTextEditor): add and remove rows and columns of a grid, toggle its headers, and give the table plugin a menu for it

- [#3061](https://github.com/Frontify/fondue/pull/3061) [`5441e2a`](https://github.com/Frontify/fondue/commit/5441e2a3a7a9bdad8d8adc4f3da89e5590e43f9e) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat(RichTextEditor): merge and split the slots of a grid, and offer Merge cells and Split cell in the table menu

- [#3057](https://github.com/Frontify/fondue/pull/3057) [`5305ffd`](https://github.com/Frontify/fondue/commit/5305ffdbe7315dd529f9ddf2c769bddc9d72547c) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat(RichTextEditor): add `tablePlugin`, tables whose cells hold paragraphs and lists

- [#3072](https://github.com/Frontify/fondue/pull/3072) [`958e5f0`](https://github.com/Frontify/fondue/commit/958e5f08acc3598729855280350c977224423fb0) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat(RichTextEditor)!: `textStyleContent` is now a function taking `{ presets }`, so the renderer can draw the host's text looks without the text style plugin. Replace `textStyleContent` with `textStyleContent()`.

- [#3001](https://github.com/Frontify/fondue/pull/3001) [`feb7138`](https://github.com/Frontify/fondue/commit/feb71389e4ffad7c83a3e364bd420c12173865a9) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): let hosts set the look of text style presets. Each preset class now sets all 11 look properties, so host tag rules such as `h1 { color }` no longer reach text styles. The document stylesheet alone writes block margins, so a host rule such as `.prose p { margin: 0 }` no longer changes the spacing of text styles.

- [#3080](https://github.com/Frontify/fondue/pull/3080) [`f428a52`](https://github.com/Frontify/fondue/commit/f428a528785ca7302ffbbd19549ee19bc9f1dd4e) Thanks [@jcosta33](https://github.com/jcosta33)! - feat(RichTextEditor): the toolbar uses plain Fondue components. Toolbar controls use the regular `Button` size, a toggle that is on switches from the weak to the default emphasis, the text style picker is the regular `Select`, and a vertical `Divider` parts the groups. The editor no longer restyles any Fondue component, so the toolbar is taller and touch screens no longer get 44px targets.

- [#3069](https://github.com/Frontify/fondue/pull/3069) [`c227dd9`](https://github.com/Frontify/fondue/commit/c227dd9ad33e483ccf356f77bef8eda7d4c0e21d) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat(RichTextEditor): stop exporting `ANY_LIST`; it was only used by the built-in list plugins

### Patch Changes

- [#3047](https://github.com/Frontify/fondue/pull/3047) [`7206d27`](https://github.com/Frontify/fondue/commit/7206d27f2c79cf6a7304655de318475f6d00f5af) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): show no text style picker when an editor offers no styles

- [#3059](https://github.com/Frontify/fondue/pull/3059) [`c50adba`](https://github.com/Frontify/fondue/commit/c50adba1c64a7ccb7fd56e8cd44855d06c5607bd) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): keep the text selection when a press lands on any toolbar control, including a plain button a plugin draws, so its action applies to the selected text

- [#2938](https://github.com/Frontify/fondue/pull/2938) [`0fd2e6d`](https://github.com/Frontify/fondue/commit/0fd2e6d6d616d4392692abd0dc4e18f956d87db6) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): fix to-do split, alignment on Enter and list joining

- [#3026](https://github.com/Frontify/fondue/pull/3026) [`9b6a452`](https://github.com/Frontify/fondue/commit/9b6a452773883a485b221894cea4496708a679db) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): apply the last valid hex typed in the font colour flyout, three or six digits

- [#3025](https://github.com/Frontify/fondue/pull/3025) [`b4ed589`](https://github.com/Frontify/fondue/commit/b4ed58987d10864d1d2dffa1a74fcbeb70d1d5de) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): ignore unfinished hex values when saving a font colour

- [#2995](https://github.com/Frontify/fondue/pull/2995) [`9c8b78a`](https://github.com/Frontify/fondue/commit/9c8b78a4e66a85c0e35d4bf2a2eb90318cd317d9) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): toggle a mark on or off by the same rule the toolbar uses, so a range with a line break or blank text no longer behaves opposite to the toolbar

- [#3071](https://github.com/Frontify/fondue/pull/3071) [`8deed44`](https://github.com/Frontify/fondue/commit/8deed4455d998eccc7b6119009dabb92529f2e2f) Thanks [@noahwaldner](https://github.com/noahwaldner)! - fix(RichTextEditor): show menus and flyouts above the toolbar. The top toolbar's layering no longer reaches outside the editor, so the `/` menu, link and colour flyouts and other popups paint over it.

- [#3062](https://github.com/Frontify/fondue/pull/3062) [`58fdcd6`](https://github.com/Frontify/fondue/commit/58fdcd65f10db802bcebaa46d02c3449e17ed72b) Thanks [@jcosta33](https://github.com/jcosta33)! - fix(RichTextEditor): pasted HTML no longer creates a mention; mention markup pastes as its text, or as a link when it carries one

## 0.1.0-rc.0

### Patch Changes

- [#3035](https://github.com/Frontify/fondue/pull/3035) [`cf1839b`](https://github.com/Frontify/fondue/commit/cf1839b10095b928008a8a11934056d0cf5b2581) Thanks [@noahwaldner](https://github.com/noahwaldner)! - First release candidate for Fondue v14.

## 0.1.0-beta.2

### Patch Changes

- [#3012](https://github.com/Frontify/fondue/pull/3012) [`2328458`](https://github.com/Frontify/fondue/commit/232845885a8bf906905a751a352f8e71d188939e) Thanks [@noahwaldner](https://github.com/noahwaldner)! - docs(RichTextEditor): mark the rich text editor as experimental. `@frontify/fondue-rich-text-editor` and the `@frontify/fondue/rich-text-editor` entry can change their API and document format in any release until the editor reaches 1.0.

## 0.1.0-beta.1

### Minor Changes

- [#3008](https://github.com/Frontify/fondue/pull/3008) [`52723d6`](https://github.com/Frontify/fondue/commit/52723d6c051eea35913062818ec469a6c650ef7c) Thanks [@fondue-release-bot](https://github.com/apps/fondue-release-bot)! - Bring in the rich text editor changes from main:

  - feat(RichTextEditor): clean up pastes from Word, Outlook and Google Docs
  - feat(RichTextEditor): add `[x] ` and `[~] ` (in progress) to-do shortcuts, autolink on Enter and Shift-Enter, and a drop cursor
  - fix(RichTextEditor): open documents from a newer format version read-only
  - fix(RichTextEditor): keep stored attributes no plugin declares
  - fix(RichTextEditor): replace a font colour in one undo step
  - fix(RichTextEditor): draw an unknown block among a list's items as an item of its own in the reader and export
  - fix(RichTextEditor): keep an unknown block's stored data out of the selection snapshot

## 0.1.0-beta.0

### Minor Changes

- [`a1e088f`](https://github.com/Frontify/fondue/commit/a1e088f019e10c42b338c45ba1f53d9d703dc023) Thanks [@noahwaldner](https://github.com/noahwaldner)! - feat: publish `@frontify/fondue-rich-text-editor` and re-export it from `@frontify/fondue/rich-text-editor` (styles: `@frontify/fondue/rich-text-editor/styles`)
