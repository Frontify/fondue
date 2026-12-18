---
"@frontify/fondue-components": patch
---

fix(Select): expose `Select.Group` as a group to screen readers. The group gets `role="group"` and, with a `heading`, is named after it through `aria-labelledby`. The heading is `aria-hidden`, since a group in a listbox may only contain options.
