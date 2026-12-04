---
name: rich-text-editor-host-styling
description: "Preserves host appearance options and rendering parity in Fondue's rich text editor. ALWAYS apply when designing, implementing, or reviewing host looks, shared content styles, block spacing, logical alignment, or text direction. Skip editing controls and format changes that leave content appearance intact."
---

Hosts can display the same document in an editor, a read-only view, or exported HTML. The same content settings should carry through those surfaces.

## Rules

1. Keep appearance options with the content they style. Pass the same options to editing, rendering, and HTML export where each surface supports them. Keep editor-only controls and chrome separate from content appearance.

2. Preserve the existing cascade. An option the host leaves out keeps the established default. If the host supplies a value that resolves in its own theme, let it resolve where the content appears. Validate accepted style values within the property they set.

3. Use logical start and end for direction-sensitive spacing and alignment. Check content whose text direction differs from its host. Include an empty or neutral block when inheritance matters.

    ```text
    left-to-right host + right-to-left paragraph
    paragraph start → right edge
    ```

4. Give block spacing one owner. Check first and last blocks, adjacent blocks with different looks, and nested content. Include a host reset when the change depends on which margins win.

5. Compare the editor and renderer with the same document and options. Check written HTML when markup or exported styles change. Use browser-computed styles for inheritance, wrapping, logical layout, and forced colors when those are part of the behavior.
