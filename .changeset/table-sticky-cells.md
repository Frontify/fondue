---
"@frontify/fondue-components": minor
---

feat(Table): add `sticky` to `Table.HeaderCell` and `Table.RowCell` so several columns can be pinned to the start or end edge; the table measures the offsets

`firstColumnSticky` and `lastColumnSticky` on `Table.Body` are deprecated. Set `sticky="start"` or `sticky="end"` on the cells of that column instead.
