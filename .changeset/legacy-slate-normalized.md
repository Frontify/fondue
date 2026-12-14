---
"@frontify/fondue-rich-text-editor": minor
---

feat(RichTextEditor)!: `convertLegacyRichText` reads every well-formed legacy value into an editable document. A new outcome, `normalized`, gives an editable `document` and diagnostics that say what the reader changed. Codes that used to need review now normalize: `indent-jump`, `link-unsafe`, `link-conflict`, `button-style-unknown`, `mention-unresolved`, `excluded-marks`, `color-unparsed`, `unknown-element` and `unknown-property`. New normalized codes: `text-coerced`, `type-missing`, `paragraph-type`, `column-break-moved`, `list-empty`, `check-item-flattened`, `button-line-break`, `button-repeated`, `link-merged`, `link-empty`, `property-dropped` and `node-dropped`. `requires-review` now comes only with `list-item-style`, for a text style on a list or check item's text. The `reserved-type` refusal is removed: an element the reader does not map is replaced by its content. The `invalid-node` refusal is removed: a member that is neither text nor an element is dropped and reported as `node-dropped`, so only a value that is not an array of nodes is `invalid`. A mention reads as its stored text without `resolveMention`, or with an unknown category. With `resolveMention` and a known category, a mention it cannot look up keeps its stored `value`, or takes its id as the name without one, and reports `mention-unresolved`; on save its name is written as `value`, so a mention stored without one gains `value` set to its id. A leaf `textStyle` equal to its block's style is kept and written back, so an exact read of a heading or a styled list item saves as equal JSON.

`convertLegacyRichText` takes the `columns` option of `toLegacyRichText`, with the same default of 1. Only the first `columns - 1` stored active column breaks read as column breaks; a later one stays on its block and is written back unchanged. A host that lays text out in columns must now pass its column count to read, as it already does to save, or its breaks no longer read as column breaks. Legacy keys the editor keeps but no plugin draws, such as an inactive or surplus `breakAfterColumn`, log once per key in development.

A host that switches over `outcome` must handle `normalized`, or its exhaustive switch stops compiling:

```ts
const result = convertLegacyRichText(storedValue, { columns, resolveMention });
switch (result.outcome) {
    case 'exact':
    case 'normalized':
        // Editable. For `normalized`, `result.diagnostics` says what changed.
        return result.document;
    case 'requires-review':
        return result.document; // Open for a person to check.
    case 'unsupported':
    case 'invalid':
        return null; // Keep the legacy value.
}
```

Save with the same options: `toLegacyRichText(document, { columns })`.
