---
"@frontify/fondue-rich-text-editor": minor
---

feat(RichTextEditor): read legacy Slate links, buttons and mentions in `convertLegacyRichText`, and add `toLegacyPlainText`, which reads the plain text of a legacy Slate value. A new `resolveMention` option looks up a mention's names; without it, a mention reads its stored name and is reported as `mention-unresolved`. New review codes: `link-unsafe`, `link-conflict`, `button-style-unknown`, `mention-unresolved`. A link address is read only when it points somewhere safe both as stored and as an HTML attribute decodes it, and it is kept byte for byte, so `?a=1&amp;b=2` survives and `&#106;avascript:` is refused.
