---
"@frontify/fondue-rich-text-editor": minor
---

feat(RichTextEditor)!: `convertLegacyRichText` reads every well-formed legacy value into an editable document. A new outcome, `normalized`, gives an editable `document` and diagnostics that say what the reader changed. Codes that used to need review now normalize: `indent-jump`, `link-unsafe`, `link-conflict`, `button-style-unknown`, `mention-unresolved`, `excluded-marks`, `color-unparsed`, `unknown-element` and `unknown-property`. New normalized codes: `text-coerced`, `type-missing`, `paragraph-type`, `column-break-moved`, `list-empty`, `button-line-break`, `button-repeated`, `link-merged` and `link-empty`. `requires-review` now comes only with `list-item-style`, for a text style on a list or check item's text. The `reserved-type` refusal is removed: an element the reader does not map is replaced by its content. Without `resolveMention`, a mention reads as its stored text.

A host that switches over `outcome` must handle `normalized`, or its exhaustive switch stops compiling:

```ts
const result = convertLegacyRichText(storedValue, { resolveMention });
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
