---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): show a plugin's changed options without a remount

A plugin's `edit` and `drafts` views, such as the mention picker and its `items`, follow the latest `plugins` prop. The editor calls each view as a render function, so keep hooks in the component it returns; a view with hooks must stay the same function for its type. A later list that drops a view for a type the editor already shows makes the editor show its error message: remount it with a new `key` instead.
