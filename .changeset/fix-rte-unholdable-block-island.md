---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): a stored block its parent cannot hold now loads and is kept unchanged, instead of the editor failing to load. For example, a list inside a block that only holds paragraphs. A list holding something other than its items still fails to load.
