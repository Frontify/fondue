---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): keep focus in the text when Tab can't indent a list item. In a list, Tab and Shift-Tab are always handled by the editor: on a first item Tab does nothing, instead of moving focus to the item's checkbox or out of the editor. Escape still leaves the editor, and Shift-Tab in a grid's first slot still moves focus out.
