---
"@frontify/fondue-rich-text-editor": minor
---

feat(RichTextEditor): a list or check item can carry a text style. `withLegacyRichTextLimits` fits the editor to what the legacy format holds: it limits what legacy cannot hold and allows a text style on a list or check item, only when a text style plugin is present. Default editors and renderers are unchanged.

- Inside such an editor, choosing a text style or "Text" on a list or check item styles or unstyles that item in place. It no longer lifts the item out of the list. Outside it, the item still leaves the list.
- Enter at the end of a styled item starts the next item in the same style. Enter at the start puts a plain empty item above.
- The legacy reader draws an item's text style as a text style block. It returns `exact` when all of an item's text shares one text style name, and `requires-review` (code `list-item-style`) only for mixed styles, `quote`, or other names the format does not have. Write-back is unchanged.
- The `RteDocument` type allows a text style block in list and check items.

Hosts that read legacy data should pass their plugins through `withLegacyRichTextLimits`: the reader can now return a text style block inside a list or check item, which editors built from the default plugins do not hold.
