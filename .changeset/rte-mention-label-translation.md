---
"@frontify/fondue-rich-text-editor": minor
---

feat(RichTextEditor): translate the labels of a mention with no username

The labels of a mention with no stored username ("Unknown person", "Unknown group", "Unknown mention") are now editor strings. They follow the `ThemeProvider` locale, in the editor and in `RichTextRenderer`, and the host needs no setup.

The HTML and markdown exports stay English, because they know no language.

`RichTextRenderer` ships a small table of the strings its content shows, which adds about 5 KB gzip.
