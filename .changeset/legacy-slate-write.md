---
"@frontify/fondue-rich-text-editor": minor
---

feat(RichTextEditor): add `toLegacyRichText`, which writes an editor document as a legacy Slate value and reports what the legacy format cannot hold. A column break past the column count is written inactive, as legacy saves it: its `inactive-column-break` diagnostic leaves the result `exact`.
