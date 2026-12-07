---
"@frontify/fondue-components": patch
---

fix(TextInput): keep the success and error icons at full size in narrow inputs

The status icon could shrink below 16px when the input was narrow or had slots, because it was the only shrinkable item next to the full-width input.
