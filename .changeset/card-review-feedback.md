---
"@frontify/fondue-components": patch
---

fix(Card): position the checkbox and badges from the banner, restore the white background and drop the minimum width. The card no longer has a minimum width, so set the column width in the layout that holds the cards. The card sets its icon sizes, 48px in the banner and 20px in the thumbnail, so don't pass `size` to those icons. The checkbox now renders inside `Card.Banner`, and the banner description starts below it, so the description no longer needs a fixed space for the checkbox. `Card.Banner`'s `tone` prop is replaced by `dropTarget`: use `dropTarget` instead of `tone="inverted"`, and remove `tone="dim"`, since the banner is always dim.
