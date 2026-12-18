---
"@frontify/fondue-rich-text-editor": minor
---

fix(RichTextEditor): the text style select, Turn into menu and `/` menu leave out styles the block's parent cannot hold, such as headings in a table cell, instead of offering them and doing nothing. Adds `api.blocks.canSetType(type, value)`, and `RteBlockCommand.isAvailable` now receives the api as its second argument.
