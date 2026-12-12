---
"@frontify/fondue-rich-text-editor": minor
---

feat(RichTextEditor): read legacy Slate links, buttons and mentions in `convertLegacyRichText`, and add `toLegacyPlainText`, which reads the plain text of a legacy Slate value. A new `resolveMention` option looks up a mention's names; without it, a mention reads its stored name and is reported as `mention-unresolved`. New review codes: `link-unsafe`, `link-conflict`, `button-style-unknown`, `mention-unresolved`.
