---
"@frontify/fondue-rich-text-editor": minor
---

feat(RichTextEditor): add `alignPlugin({ logical: true })` to store alignment as `start` and `end`

A stored `align` of `left`, `right`, `start` or `end` renders as the same `text-align` value. Stored `start` and `end`, which no editor wrote before, used to render with no alignment.

With `alignPlugin({ logical: true })` the plugin stores `start` and `end` in place of `left` and `right`, so alignment follows the reading direction. Pasted `text-align: left` and `right` read as `start` and `end`, and the toolbar labels and icons mirror in a right-to-left Fondue `ThemeProvider`.

The default is unchanged: the plugin stores and pastes `left`, `center`, `right` and `justify`.
