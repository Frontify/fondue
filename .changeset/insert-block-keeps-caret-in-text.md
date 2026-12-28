---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): typing after an inserted divider no longer replaces a divider. The caret goes to the next text after the inserted block. When no text follows, `api.insert` of a void block adds a new empty paragraph after it, and one undo takes back both.
