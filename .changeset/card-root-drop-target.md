---
"@frontify/fondue-components": minor
---

feat(Card)!: move `dropTarget` from `Card.Banner` to `Card.Root`. A drop target card now takes the secondary container color as a whole, the banner drops its background and border, and the banner icon shows in the primary color. Pass `dropTarget` to `Card.Root` instead of `Card.Banner`.
