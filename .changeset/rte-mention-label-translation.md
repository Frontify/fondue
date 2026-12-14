---
"@frontify/fondue-rich-text-editor": minor
---

feat(RichTextEditor): translate the labels of a mention with no username

The labels of a mention with no stored username ("Unknown person", "Unknown group", "Unknown mention") are now editor strings. They follow the `ThemeProvider` locale, in the editor and in `RichTextRenderer`, and the host needs no setup.

The HTML and markdown exports stay English, because they know no language.

`RichTextRenderer` now ships the editor's strings so that it can translate, which adds about 8 KB gzip to a page that uses it.
