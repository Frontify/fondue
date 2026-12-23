---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): turn lists on and off for a selection that starts outside a list

Turning a list on or off now works when the selection starts above a list or covers the whole document. Before, it wrapped the existing list in a new one, which showed a double marker. A selection that starts in a list of that type takes its items out, as the pressed button shows. The selection stays over the same text. One click is one change and one undo step. Turning a list on changes nothing when the selection holds a block that cannot be a list item, such as a code block or a table; a divider in it stays as it is. Within a list, the selection behaves as before. With Select All, `api.selection.get()` now reports the first text block and its lists as `block` and `blocks`.
