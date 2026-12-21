---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): wrap lines like the legacy editor

Line wrapping in the editor and the renderer now matches the legacy editor on every host. The 1.0 view used to wrap one word earlier. Comments, themes, Markdown and settings already ship this style.
