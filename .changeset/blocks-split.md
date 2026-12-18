---
"@frontify/fondue-rich-text-editor": minor
---

feat(RichTextEditor): add `api.blocks.split()`, which splits the text block at the selection as Enter does outside a list, keeping its alignment, and returns false where Enter would not split. A host whose Enter submits can bind Shift-Enter to a new paragraph: `hotkeys: { 'Shift-Enter': { label, run: (api) => api.lists.split() || api.blocks.split() } }`.
