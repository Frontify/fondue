---
"@frontify/fondue-rich-text-editor": minor
---

feat(RichTextEditor): `Ctrl-Shift-Enter` inserts a column break. The column break button also shows in the floating toolbar. Plugins can read how many top-level blocks of a type the document holds with `api.blocks.count`. `api.blocks` gains `insertAfter` and `neighbors`. A new plugin list with the same ids now also updates what its hotkeys do; a key the new list drops goes back to the editor and the browser, and a new key needs a remount.
