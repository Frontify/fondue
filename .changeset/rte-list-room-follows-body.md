---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): the indent and gap of bulleted and numbered lists are measured against the body text. A host that passes a body look sees list text move when the body size or line height differs from the document's: this applies to indents and gaps written in `em` or `lh`, Fondue's default indents included. Bullets take the body font family, weight and style. A list item with a text style that sets no line height takes the body look's line height. Without a body look, nothing changes, except on a page whose own CSS sets a font size on `ul`, `ol` or `li` or a line height on `ul` or `ol`: a list now keeps the document's.
