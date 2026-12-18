---
"@frontify/fondue-rich-text-editor": patch
---

refactor(RichTextEditor): move naming, retry recovery and focus out of the editor component

The editor's own naming rule, its recovery after a crash, the focus a new editor takes, and its toolbar hotkeys each move into their own module. Nothing changes for hosts or plugin authors: the exports and their types stay the same.
