---
"@frontify/fondue-rich-text-editor": minor
---

feat(RichTextEditor): translate the labels of a mention with no username

The labels of a mention with no stored username ("Unknown person", "Unknown group", "Unknown mention") are now editor strings. They follow the `ThemeProvider` locale, in the editor and in `RichTextRenderer`, and a host passes nothing.

The HTML and markdown exports stay English, because they know no language.
