---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): show a plugin's changed options without a remount

What a plugin draws, such as the mention picker's `items`, follows the latest `plugins` prop. A plugin's `edit` or `drafts` view is called as a render function, so keep hooks in the component it returns.
