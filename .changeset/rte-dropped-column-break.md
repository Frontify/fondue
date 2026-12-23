---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): a column break that is first, or right after another one, no longer makes `toLegacyRichText` lossy. It is left out of the legacy value and reported as `dropped-column-break`, which leaves the result `exact`. A document of column breaks only is written as one empty paragraph. An exhaustive `switch` over the write diagnostic codes needs a case for the new code.
