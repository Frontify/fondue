---
"@frontify/fondue-rich-text-editor": minor
---

feat(RichTextEditor)!: add `withLegacyRichTextLimits(plugins)`, which limits a host's plugins to the lists the legacy rich text format holds, so authors cannot make content `toLegacyRichText` reports as lossy. Content that already holds these lists still loads, shows and edits as stored.

- `checkListPlugin` takes `inProgress` (default `true`): with `false`, `[~] ` does not start an item in progress, and an item in progress pasted from HTML comes in as not done.
- `checkListPlugin`, `bulletListPlugin` and `numberedListPlugin` take `nestedLists`, `'any'` (default) or `'sameKind'`: with `'sameKind'`, a check item gets only check lists, and a bullet or numbered item gets only bullet or numbered lists. Typing, Tab, the toolbar, commands, paste and drop do not add another kind. Give the bullet and numbered plugins the same value: they share their item, and different values throw as a duplicate `listItem`.
- A block's `content: { blocks }` takes `kept`: more block types stored content may hold there, which no edit adds.
- Breaking: `checkListContent` is now a function that takes the plugin's options. Replace `checkListContent` with `checkListContent()`.
