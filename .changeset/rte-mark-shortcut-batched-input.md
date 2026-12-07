---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): keep the typed text when a mark shortcut such as `*text*` closes in input the browser reports as several characters at once

Typing ` * and *` right after italic text that was toggled off threw an error and lost the typed text.
