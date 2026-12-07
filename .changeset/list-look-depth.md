---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): give a list nested in the other list type the look of its depth

A bulleted list inside a numbered list, or the other way round, used to start again at its first level's marker and indent. Lists now count their depth across both types, and each type keeps its own look for each level. A list nested in a list of its own type looks as before. A check list still does not count as a level.
