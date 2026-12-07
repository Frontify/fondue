---
name: rich-text-editor-architecture
description: "Enforces layer boundaries and public contracts in Fondue's rich text editor. ALWAYS apply when designing, implementing, or reviewing a cross-layer change, a shared editing operation, or a change to a public entry point. Skip local behavior, copy, and styling changes that keep those boundaries intact."
---

The document model is shared by live editing, read-only rendering, and conversion. Each surface should load only the layers it needs.

## Rules

1. Put each rule in the layer that owns it. The model describes stored values. The schema describes legal content and its format rules. Codecs convert or validate content. The plugin contract describes editing behavior and the operations it can call.

2. Point dependencies toward the model. Keep runtime editing dependencies out of the schema, renderer, and codecs. Pass content definitions to read-only surfaces so those surfaces can use them on their own.

3. Put focus, toolbar, and recovery behavior in the editor shell. Keep engine types and transactions inside the engine adapter. Pass document operations and selection state between them through the editor contract.

4. Keep a feature's decisions with that feature. Try the existing editing operations before adding a shared one. Share a rule only when more than one feature needs the same contract.

5. Trace changes to a public contract through editing, rendering, and conversion. If a boundary moves, check that each public entry still exposes the intended behavior and that read-only bundles can still drop editing code. If a public API changes, recheck published examples and exported types. The specs in `src/__tests__/architecture/` and the layer rules in `oxlint.config.ts` guard these boundaries: run them, and change them only with the boundary they guard.

    ```text
    read-only view → content definitions → document model
    editing surface → editing contract → engine adapter
    ```
