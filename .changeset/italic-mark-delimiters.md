---
"@frontify/fondue-rich-text-editor": patch
---

Italic, bold `**`, strikethrough `~~`, and inline-code backticks use the same word-boundary rule as bold `__`. This keeps expression-like input and delimiters before an existing word or full stop literal. Delimiters immediately after punctuation such as `:` or `-` also stay literal, and a word typed after the closing delimiter cannot prevent formatting that has already fired.
