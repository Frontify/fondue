---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): show the alignment a block is laid out with in the toolbar

A block with no stored alignment now shows the side its text starts on as checked, so an Arabic paragraph in a left-to-right page shows "Align right". The control API gains `selection.blockDirection()`, the direction the browser lays out the selection's block in, or `null` when there is no block or no layout.
