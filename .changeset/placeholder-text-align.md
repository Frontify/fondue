---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): show the placeholder at the empty block's text alignment

The placeholder now follows the block's computed `text-align`, whether the block's own alignment sets it or the host's container does, in left-to-right and right-to-left. In a right-to-left editor with no alignment, it now sits at the start (right) instead of the left. The caret does not move.
