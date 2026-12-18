---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): keep `start` and `end` alignment from stored and pasted content

Stored or pasted `start` and `end` now render and survive, and follow the direction the text is shown in. A browser copy writes `text-align: start`, which the editor used to drop. The toolbar checks the side a stored `start` or `end` resolves to in the editor's direction. The editor still writes `left`, `center`, `right` and `justify`. `AlignAttribute['align']` gains `start` and `end`, so an exhaustive `switch` over it needs two more cases. Clicking the lit button on a stored `start` or `end` writes that physical side rather than clearing it. A block attribute's `style` in `defineContent` may now return `null` for a value it does not write.
