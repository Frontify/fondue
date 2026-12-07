---
name: rich-text-editor-document-compatibility
description: "Preserves stored rich text across document, HTML, clipboard, and Markdown changes. ALWAYS apply when designing, implementing, or reviewing stored shapes, parse rules, paste cleanup, validation, conversion, or format loss. Skip controls and visual changes that leave stored content and conversion intact."
---

Stored HTML, clipboard markup, and Markdown can describe the same text with different amounts of information. Preserve the content each format can express and make loss visible to the caller.

## Rules

1. Identify the input path before changing conversion. Use shared content rules for saved HTML and paste. Keep cleanup for office apps and clipboard fragments at the paste boundary, where it cannot alter a saved HTML import.

2. Parse unknown values at the boundary and pass known shapes onward. Preserve readable text from old or unsupported content when the contract allows it. Keep imported markup from creating trusted application entities without the feature's explicit rule.

3. Change a feature's format mapping with its content definition. Preserve accepted older forms and keep one canonical form for writing. Exercise nesting, delimiters, whitespace, and escaping when those change the meaning.

4. Compare the resulting document on a round trip. Check the written form too when callers rely on it. For a lossy format, verify the readable fallback and the reported loss. Check losses before replacing the source. Markdown round trips live in `src/codecs/markdown/roundTrip.spec.ts`. Stored documents per feature live in `src/__tests__/goldens/`, checked by `formatRegression.spec.tsx`.

    ```text
    unsupported inline → readable text and one reported loss
    reported loss → keep original until the caller decides
    ```

5. Leave a DOM dependency at the HTML input boundary that needs it. Check pure conversion and validation in an environment without browser globals.

6. Keep a regression case for the broken input. For vendor paste, use a small representative clipboard fragment. For stored values, exercise the older document shape directly. Keep those cases separate so a fix in one path cannot hide a break in the other.
