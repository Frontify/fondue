---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): escape `*`, `` ` `` and `[` in Markdown only where a reader would parse them

`serializeToMarkdown` no longer puts a backslash before every `*`, `` ` `` and `[`. A `*` with whitespace on both sides, a `` ` `` with no `` ` `` after it, unless it starts the text, and a `[` with no `]` after it are written as they are. An address typed as text now gets one backslash, `https\://`, instead of two. Stored Markdown that hosts show as raw text has fewer backslashes. The Markdown still reads back to the same document.
