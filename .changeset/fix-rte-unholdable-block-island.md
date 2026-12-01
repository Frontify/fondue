---
"@frontify/fondue-rich-text-editor": patch
"@frontify/fondue": patch
---

fix(RichTextEditor): a stored block its parent cannot hold now loads and is kept unchanged, instead of the editor failing to load. For example, a list inside a block that only holds paragraphs. A list holding something other than its items, and a block at the document root that only a parent can hold, still fail to load.
