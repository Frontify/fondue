---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): wrap lines like the legacy editor

A space at the end of a line no longer pushes the last word to the next line, so text in the editor and the renderer breaks as it does in the legacy editor. Spaces typed past the end of a full line now leave the caret at the edge of the line until the next character.
