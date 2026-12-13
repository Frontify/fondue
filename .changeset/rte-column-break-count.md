---
"@frontify/fondue-rich-text-editor": minor
---

fix(RichTextEditor): a column break past `columns - 1` now starts no column in the editor, the renderer and HTML export, as in the legacy format. The break stays in the document and starts a column again when `columns` goes up. The editor shows it as a dotted line; published output draws nothing for it. Block definitions get an optional `classNameAt(index)`, a class for a top-level block from how many blocks of its type come before it. The column break toolbar button is disabled, its `/` entry is left out and the new `Ctrl-Shift-Enter` shortcut inserts nothing once the document holds `columns - 1` column breaks; `maximumReachedDescription` sets the text the disabled button is described by. Plugins can read how many blocks of a type the document holds with `api.blocks.count`. The column break button also shows in the floating toolbar.
