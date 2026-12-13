---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): keep what the user typed when the link popover closes

After Save, Cancel or Escape in a toolbar popover (link, font colour, emoji), the text gets focus back at once, so what the user types next is kept.
