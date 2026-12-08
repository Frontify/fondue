---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): keep the typed text when a mark shortcut such as `*text*` or a typed web address closes in input the browser reports as several characters at once

Typing ` * and *` right after italic text that was toggled off threw an error and lost the typed text. A web address and its space arriving in one input did the same.
