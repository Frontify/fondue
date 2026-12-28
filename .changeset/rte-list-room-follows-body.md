---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): the indent and gap of bulleted and numbered lists are measured against the body text. A host that passes a body look sees list text move when the body size or line height differs from the document's: this applies to indents and gaps written in `em` or `lh`, Fondue's default indents included. Bullets take the body font family, weight and style. A custom or image text style in a list item that sets no line height takes the body look's line height; headings keep their own. Without a body look, nothing changes, except for page CSS in bare element rules (`ul { font-size }`, `li { font-size }`, a line height on `ul` or `ol`): these now lose to the list's. A class rule such as `.prose ul` still applies; for `.prose li`, stylesheet order decides.
