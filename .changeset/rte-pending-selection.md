---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): act on the current caret when a key or click arrives before the browser reports the last caret move

On a busy page, input right after an arrow key could act on the old selection: Enter split the paragraph in the wrong place, the link shortcut and link button missed the selected text, and leaving the editor brought the old caret back.
