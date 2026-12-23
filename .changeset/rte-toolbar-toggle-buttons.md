---
"@frontify/fondue-rte": minor
---

fix(RichTextEditor): expose toolbar buttons as toggle buttons with `aria-pressed` instead of single radio buttons, name the toolbar, and give it one Tab stop with arrow-key navigation. Tab from the editor now reaches the floating toolbar and skips checkboxes in the content. The text style dropdown is a menu the keyboard can open, move through and pick from.

Upgrading: toolbar buttons no longer render `data-state="on|off"` or `data-disabled`; select on `[aria-pressed="true"]` and `:disabled` instead. Text style options now apply on click rather than on mouse down.
