---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): show the list buttons in the floating toolbar

The floating toolbar shows the bullet, numbered and checkbox list buttons, as the legacy editor's did. A host that wants the marks-only bar can leave the list plugins out of its `plugins` or keep `toolbarPlacement="top"`.
