---
"@frontify/fondue-rich-text-editor": patch
---

refactor(RichTextEditor): split the core into model, schema, codecs and plugin layers

Each layer imports only the layers below it, so a page that only shows a document never loads editing code. Nothing changes for hosts or plugin authors: the exports and their types stay the same.
