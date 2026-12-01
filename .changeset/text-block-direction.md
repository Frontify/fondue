---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): let each text block take its direction from its own text

In the editor, the readonly renderer and `serializeToHtml`, each text block (paragraph, heading, quote) that holds a letter now carries `dir="auto"`, so a right-to-left paragraph in a left-to-right page reads right to left and starts on the right. List items and check items follow their text too, so a marker or checkbox sits on the side the text starts; this needs `:has()` and `:dir()` in the browser (Chrome 120, Safari 16.4, Firefox 121). A block with no letters (empty, digits only) carries no `dir` and follows its surroundings in every browser. In a left-to-right page, left-to-right content renders as before; in a right-to-left page, an English paragraph now reads left to right. The direction is not stored in the document. The alignment toolbar shows the side a block is laid out from, and the control API gains `selection.blockDirection()`.
