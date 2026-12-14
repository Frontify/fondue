---
"@frontify/fondue-rich-text-editor": minor
---

feat(RichTextEditor): read legacy Slate links, buttons and mentions in `convertLegacyRichText`, and add `toLegacyPlainText`, which reads the plain text of a legacy Slate value. A new `resolveMention` option looks up a mention's names; without it, or when the lookup throws or returns anything but a resolved name and username, a mention reads its stored name and is reported as `mention-unresolved`. New review codes: `link-unsafe`, `link-conflict`, `button-style-unknown`, `mention-unresolved`. A link address is read only when it points somewhere safe both as stored and as an HTML attribute decodes it, so `&#106;avascript:` and an address that decodes to a control character, such as `&#9;//user@evil.test/`, are refused. A button address is read as the browser reaches it, decoded once (`?a=1&amp;b=2` reads as `?a=1&b=2`), and written back entity-encoded; an anchor address stays as stored.
