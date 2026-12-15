---
"@frontify/fondue-rich-text-editor": minor
---

feat(RichTextEditor): add opt-in `withLegacyRichTextLimits(plugins)` for hosts saving to the legacy rich text format. It limits nested lists to bullet/number lists within regular items and checklists within check items, and keeps `[~] ` as text instead of starting an in-progress item. Imported in-progress checks become unchecked with a visible `[~] ` prefix. Native editor defaults and shipped plugin APIs stay unchanged.
