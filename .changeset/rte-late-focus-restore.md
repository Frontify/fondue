---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): keep what the user typed when the link popover closes

Text gets focus back at once after Save, Cancel or Escape in the link, font colour or emoji popover, or after a choice in the table menu, so what the user types next is kept.
