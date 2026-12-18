---
"@frontify/fondue-rich-text-editor": minor
---

feat(RichTextEditor): let the `quote` look set `borderInlineStartWidth` and `paddingInlineStart`, the width of the bar where a quote's lines start and the space after it. Set both to `0` to draw quotes without the bar, as legacy quotes did. The `quote` entry of `TextStyleLook` is now a `QuoteLook`: a `TextLook` with these two fields. Left out, they keep Fondue's bar and padding.
