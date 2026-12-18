---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): keep a single block's style when Select all is replaced. When the whole document is one text block, Select all followed by typing, Backspace, Delete or a paste of text keeps that block's type, text style and alignment. With two or more blocks, the result is still one plain paragraph.
