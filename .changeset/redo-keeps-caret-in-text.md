---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): keep the caret in text after a redo

A redo next to a horizontal rule, a column break or an unknown stored block could leave that block selected, so the next typed character replaced it. The caret now goes to the nearest text, from the toolbar, `api.history.redo()`, the redo keys and the browser's own redo.
