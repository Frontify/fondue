---
"@frontify/fondue-rich-text-editor": minor
---

feat(RichTextEditor): add `findUncoveredContent(document, { plugins })`, which lists each block, inline, code run key, misplaced block and misplaced text run of a document that the given plugins cannot hold, with its path. A key the editor carries as it is, such as an undeclared key on a block or an unknown mark on a text run, is covered.
