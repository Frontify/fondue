---
"@frontify/fondue-components": major
---

feat(Table)!: add `sticky` to `Table.HeaderCell` and `Table.RowCell` so several columns can be pinned to the start or end edge; the table measures the offsets

`firstColumnSticky` and `lastColumnSticky` have been removed from `Table.Body`. Set `sticky="start"` or `sticky="end"` on the header cell and the body cells of that column instead.
