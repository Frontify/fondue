---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): save a document as legacy rich text when a column break has no block before it or follows another column break

`toLegacyRichText` leaves such a break out, reports `dropped-column-break`, and the result stays `exact`. Text and other blocks are written unchanged, and a dropped break does not count toward `columns`. An exhaustive `switch` over `LegacyRichTextParityCode` needs one more case.
