---
"@frontify/fondue-rte": patch
---

fix(RichTextEditor): expose toolbar buttons as toggle buttons with `aria-pressed` instead of single radio buttons, name the toolbar, and give it one Tab stop with arrow-key navigation. Tab from the editor now reaches the floating toolbar and skips checkboxes in the content. The text style dropdown is a menu the keyboard can open, move through and pick from.
