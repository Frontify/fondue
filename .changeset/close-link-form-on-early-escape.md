---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): close the link form when Escape comes right after it opens

Pressing Escape as soon as the link form appears, for example on a busy page, now closes the form instead of leaving it open or closing a dialog around the editor.
