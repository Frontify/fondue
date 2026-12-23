---
"@frontify/fondue-components": minor
---

feat(Dropdown): add `Dropdown.RadioGroup`, `Dropdown.RadioItem` and `Dropdown.CheckboxItem` for choices inside a menu

`Dropdown.RadioGroup` takes `value` and `onValueChange`, and an optional `heading` that names the group. Each `Dropdown.RadioItem` takes a `value` and shows a check mark when it matches the group's value. Screen readers announce the checked item as a menu radio item.

`Dropdown.CheckboxItem` takes `checked` and `onCheckedChange` for an on/off toggle and shows a check mark while it is checked. It works alone or inside a group. Selecting a radio or checkbox item closes the menu, as every menu item does.
