---
"@frontify/fondue-rich-text-editor": minor
---

fix(RichTextEditor): a column break past `columns - 1` starts no column in the editor, the renderer and HTML export, up to 6 columns. It stays in the document and starts a column again when `columns` goes up. The editor shows it as a dotted line, and published content draws no line for any column break. When the document has `columns - 1` breaks, or a break is right next to the insert place, the toolbar button is disabled and gives the reason, and the `/` entry is left out. A new break goes after the block or the top-level list item that holds the caret, so it can split a list. It takes the place of an empty paragraph, unless it would then come first or follow another break. It never goes right next to another break.
