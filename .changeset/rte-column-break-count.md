---
"@frontify/fondue-rich-text-editor": minor
---

fix(RichTextEditor): a column break past `columns - 1` starts no column in the editor, the renderer and HTML export, up to 6 columns. It stays in the document and starts a column again when `columns` goes up. The editor shows it as a dotted line, and published content draws no line for any column break. When the document has `columns - 1` breaks, the toolbar button is disabled and gives the reason, and the `/` entry is left out. A new break goes after the block that holds the caret, and never right next to another break.
