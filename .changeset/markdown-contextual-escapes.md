---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): escape `*`, `` ` ``, `[` and `@` in Markdown only where a reader would parse them

`serializeToMarkdown` no longer puts a backslash before every `*`, `` ` ``, `[` and `@`. These are now written as they are:

- a `*` that is alone in the block, or has spaces on both sides, unless it starts a bullet or a rule
- a `` ` `` with no `` ` `` after it, unless it starts a code fence or follows a code span
- a `[` with no `]` after it
- an `@` that does not follow a letter, a digit or a symbol an email address may hold

A character that starts the text right after a `\` keeps its backslash. An address typed as text now gets one backslash, `https\://`, instead of two. Stored Markdown that hosts show as raw text has fewer backslashes. The Markdown still reads back to the same document.
