---
"@frontify/fondue-components": minor
---

feat(Card): allow `onSelect` on `Card.Root` without `href`, for an item that can be selected but not opened. The card shows its selection checkbox and is not a link: the surface of an unselected card does nothing and has no pointer cursor or hover tint, and the checkbox is described by the card title. A selected card still deselects from its surface. Use it instead of a placeholder `href="#"`.
