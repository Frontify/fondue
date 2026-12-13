---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): keep what the user typed when the link popover closes

After Save, Cancel, Escape or a choice in the link, font colour or emoji popover or the table menu, the text gets focus back at once, so what the user types next is kept.
