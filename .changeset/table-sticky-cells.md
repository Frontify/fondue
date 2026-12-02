---
"@frontify/fondue-components": minor
---

feat(Table): add `sticky` and `stickyOffset` to `Table.HeaderCell` and `Table.RowCell` so several columns can be pinned to the start or end edge

`firstColumnSticky` and `lastColumnSticky` on `Table.Body` are deprecated. Set `sticky="start"` or `sticky="end"` on the cells of that column instead.
