---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): keep the caret in text when a redone change is undone

Undoing a change after a redo could leave a horizontal rule, a column break or an unknown stored block next to it selected, so the next typed character replaced it. The caret now goes to the nearest text. The first undo of a change still brings back the selection from before it.
