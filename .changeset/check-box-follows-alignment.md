---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): keep a check item's box right before its text when the text is aligned

In a centred, end, left or right aligned check item, the checkbox now moves with the text and sits right before its first line, in the editor and the renderer, in left-to-right and right-to-left. Before, it stayed at the start of the row. Start and justified items do not change, and neither do items that hold a nested list or more than one paragraph: their box stays at the start of the row.
