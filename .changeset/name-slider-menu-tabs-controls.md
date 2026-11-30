---
"@frontify/fondue-components": patch
---

fix: give screen readers a name for the `Slider` thumb, `Dropdown.Group` and the `Tabs` overflow button. The `Slider` puts `aria-label`, `aria-labelledby` and `aria-describedby` on its thumb, or on a group around a range, names the thumbs of a range in the current locale and marks disabled thumbs with `aria-disabled`. A `Label` whose `htmlFor` points at a `Slider` now focuses its first thumb on click. `Dropdown.Group` names the group after its `heading`, and the `Tabs` overflow button is named "More tabs".
