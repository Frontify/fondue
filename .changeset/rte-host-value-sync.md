---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): keep the caret in place when a new value changes text elsewhere, wait for IME input to finish (keeping the composed text only if the waiting value matches what was there before it), and clear undo history when a new value changes the content
