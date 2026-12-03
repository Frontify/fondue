---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): escape `*`, `` ` ``, `[` and `@` in Markdown only where a reader would parse them

`serializeToMarkdown` no longer puts a backslash before every `*`, `` ` ``, `[` and `@`. These are written as they are: a `*` that is alone in the block or has spaces on both sides (but not one that starts a bullet or a rule), a `` ` `` with no `` ` `` after it, a `[` with no `]` after it, and an `@` that does not follow a letter, a digit or a symbol an email address may start with. An address typed as text now gets one backslash, `https\://`, instead of two. Stored Markdown that hosts show as raw text has fewer backslashes. The Markdown still reads back to the same document.
