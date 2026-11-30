---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): let each text block take its direction from its own text

In the editor, the readonly renderer and `serializeToHtml`, each text block (paragraph, heading, quote) now carries `dir="auto"`, so a right-to-left paragraph in a left-to-right page reads right to left and starts on the right. List items and check items follow their text too, so a marker or checkbox sits on the side the text starts; this needs `:has()` and `:dir()` in the browser (Chrome 120, Safari 16.4, Firefox 121). A block with no letters of its own, such as an empty one or one of digits, follows the page. Left-to-right content renders as before. The direction is not stored in the document.
