---
"@frontify/fondue-components": minor
---

feat(Card): make the surface of `Card.Root` independent of selection. `onSelect` now shows the checkbox on any card. `href` gives a link surface, the new `onClick` gives a button surface for a card that acts but does not navigate, and a card with neither has no surface: no pointer cursor, no hover tint, and the checkbox is described by the card title. A selected card with a surface still deselects from it. Use `onClick` or no surface instead of a placeholder `href="#"`.
