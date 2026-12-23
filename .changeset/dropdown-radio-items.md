---
"@frontify/fondue-components": minor
---

feat(Dropdown): add `Dropdown.RadioGroup` and `Dropdown.RadioItem` for a single choice inside a menu

`Dropdown.RadioGroup` takes `value` and `onValueChange`, and an optional `heading` that names the group. Each `Dropdown.RadioItem` takes a `value` and shows a check mark when it matches the group's value. Screen readers announce the checked item as a menu radio item.
