---
"@frontify/fondue-rich-text-editor": minor
---

feat(RichTextEditor): a list or check item can carry a text style. `withLegacyRichTextLimits` fits the editor to what the legacy format holds: it limits what legacy cannot hold and allows a text style on a list or check item, only when a text style plugin is present. Default editors and renderers are unchanged.

- Inside such an editor, choosing a text style or "Text" on a list or check item styles or unstyles that item in place. It no longer lifts the item out of the list. Outside it, the item still leaves the list.
- Turning a heading into a list keeps the heading inside the item. So does typing `# ` (up to `#### `) in an item, and a heading inside a list item in pasted HTML or parsed Markdown.
- Enter at the end of a styled item starts the next item in the same style. Enter at the start puts a plain empty item above.
- The legacy reader draws an item's text style as a text style block. It returns `exact` when all of an item's text shares one text style name, or when an item without text has it on its empty text nodes, and `requires-review` (code `list-item-style`) only for mixed styles, `quote`, or other names the format does not have.
- Saving to the legacy format writes an item's style on its text, replacing a style the text kept from before. An item without text keeps the style on its empty text. An empty text node beside a link or a mention is written without a style.
- The `RteDocument` type allows a text style block in list and check items.

Hosts that read legacy data should pass their plugins through `withLegacyRichTextLimits`: the reader can now return a text style block inside a list or check item, which editors built from the default plugins do not hold.
