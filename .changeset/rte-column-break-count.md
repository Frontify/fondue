---
"@frontify/fondue-rich-text-editor": minor
---

fix(RichTextEditor): a column break past `columns - 1` now starts no column in the editor, the renderer and HTML export, as in the legacy format. The break stays in the document and starts a column again when `columns` goes up. The editor shows it as a dotted line; published output draws nothing for it. Block definitions get an optional `classNameAt(index)`, a class for a top-level block from how many blocks of its type come before it.
