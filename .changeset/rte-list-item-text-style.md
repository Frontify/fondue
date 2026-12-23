---
"@frontify/fondue-rich-text-editor": minor
---

feat(RichTextEditor): a list or check item can carry a text style. `withLegacyRichTextLimits` fits the editor to what the legacy format holds: it limits what legacy cannot hold and allows a text style on a list or check item, only when a text style plugin is present. Default editors and renderers are unchanged.

- Inside such an editor, choosing a text style on a list or check item styles that item in place. "Text" takes the style off a styled item in place, and takes a plain item out of its list. Either choice also drops the style the block's text stored in the legacy format, so the choice survives a save. Outside such an editor, the item leaves the list.
- `api.blocks.setType` takes a third argument, `{ leaveLists: true }`, that takes the blocks out of their lists even where their items can hold the type. Reset formatting uses it.
- Turning a heading into a list keeps the heading inside the item. So does typing `# ` (up to `#### `) in an item, and a heading inside a list item in pasted HTML or parsed Markdown.
- Enter at the end of a styled item starts the next item in the same style. Enter at the start puts a plain empty item above.
- The legacy reader draws an item's text style as a text style block. It returns `exact` when all of an item's text shares one text style name, or when an item without text has it on its empty text nodes, and `requires-review` (code `list-item-style`) only for mixed styles, `quote`, or other names the format does not have.
- Blank text (spaces, line breaks, empty) beside styled text does not decide an item's style. Spaces and line breaks are saved in the item's style.
- A heading element directly in a list item with one style reads as `normalized`, with the code `heading-in-item`, and is written back as the item's paragraph.
- Saving to the legacy format writes an item's style on its text, replacing a style the text kept from before. An item without text keeps the style on its empty text. An empty text node beside a link or a mention is written without a style.
- The `RteDocument` type allows a text style block in list and check items.

Hosts that read legacy data should pass their plugins through `withLegacyRichTextLimits`: the reader can return a text style block inside a list or check item, which editors built from the default plugins do not hold. Such an editor loads the block as an opaque unknown block inside the item, kept but not editable, while a renderer with the default plugins draws it.
