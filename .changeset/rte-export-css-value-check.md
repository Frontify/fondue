---
"@frontify/fondue-rich-text-editor": patch
---

feat(RichTextEditor): export `isAllowedLookValue` so hosts can omit rejected CSS values before building a look. A look now accepts only identifiers, numbers with units, hex colours, quoted strings, commas and calls to `var`, `calc`, `min`, `max`, `clamp`, `rgb`/`rgba` and `hsl`/`hsla`, so it throws on comments, an unclosed bracket or quote, `!important` and any other function; use a form such as `var(--f-theme-settings-heading1-font-size)` or `"Helvetica Neue", sans-serif`.
