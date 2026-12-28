---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): typing after an inserted divider or column break no longer replaces it, or the one after it. The caret goes to the next text in the same container. When there is none, `api.insert` of a void block adds a new empty paragraph right after the block, and one undo takes back both.
