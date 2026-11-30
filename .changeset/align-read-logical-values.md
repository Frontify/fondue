---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): keep `start` and `end` alignment from stored and pasted content

Stored or pasted `start` and `end` now render and survive, and follow each block's direction. A browser copy writes `text-align: start`, which the editor used to drop. The toolbar checks the side a stored `start` or `end` resolves to in the editor's direction. The editor still writes `left`, `center`, `right` and `justify`.
