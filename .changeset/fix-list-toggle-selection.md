---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): turn lists on and off for a selection that starts outside a list

Turning a list on or off now works when the selection starts above a list or covers the whole document. Before, it wrapped the existing list in a new one, which showed a double marker.
