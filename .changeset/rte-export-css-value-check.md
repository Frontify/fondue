---
"@frontify/fondue-rich-text-editor": patch
---

feat(RichTextEditor): export `isAllowedLookValue` so hosts can omit rejected CSS values before building a look. A style value with a comment (`/*`) or an unclosed quote or bracket is now dropped, and a look with one throws, as such a value hid the declarations after it; close it, as in `"Helvetica Neue", sans-serif` or `calc(1em + 2px)`.
