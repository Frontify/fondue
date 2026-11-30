---
"@frontify/fondue-components": minor
---

fix: give screen readers a name for the `Slider` thumb, `Dropdown.Group` and the `Tabs` overflow button.

- `Slider`: `aria-label`, `aria-labelledby` and `aria-describedby` move from the root to the thumb. A range puts the label on a `role="group"` root, names its thumbs in the current locale and gives every thumb the description. Disabled thumbs get `aria-disabled`. Tests that read `aria-label` from the slider root now find it on the thumb, `getByRole('slider')`.
- `Label`: when `htmlFor` points at a `Slider`, a click focuses its first thumb.
- `Dropdown.Group`: the group is named after its `heading` through `aria-labelledby`. The heading no longer renders a `span[aria-label]` and is `aria-hidden`.
- `Tabs`: the overflow button is named "More tabs".
- Locales: new keys `Slider_minimum`, `Slider_maximum`, `Slider_valueOfCount` and `Tabs_moreTabs`. A custom locale built against `TranslationStrings` must add them.
