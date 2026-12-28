---
"@frontify/fondue-rich-text-editor": minor
---

feat(RichTextEditor): a document, its placeholder included, can take its text colour and font from the element around it, such as a dark section or a button label. Pass `inheritText: true` to `textStylePlugin` and `textStyleContent`. A look still wins over what is inherited, and headings and other styles keep their sizes and weights. Defaults do not change. Links keep their own colour unless given a look, and mentions keep theirs.
