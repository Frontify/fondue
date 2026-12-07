---
name: rich-text-editor-plugin-authoring
description: "Guides authoring and shipping plugins for Fondue's rich text editor. ALWAYS apply when designing, implementing, or reviewing a plugin's stored content, editing controls, configuration, defaults, or public exports. Skip engine-wide interaction fixes and changes that only affect format conversion or host styling."
---

A plugin can define what the document stores and how users edit it. Decide what belongs on each side before adding a control or a stored value.

## Rules

1. Pick the stored shape from the feature's meaning. A block carries structure, a mark applies to a text range, and an inline is an object inside text. For a picker that exists only while editing, register a temporary draft under the plugin's `drafts` field. A draft never reaches stored content.

    ```text
    open picker → temporary draft
    confirm choice → stored inline
    cancel → remove draft
    ```

2. Make the content definitions available on their own. Keep the stored shape and its format rules together. Put controls, shortcuts, and temporary editing views in the editing part of the plugin. Let readers use the same feature settings as the editor.

3. Route edits through the editor's commands. Read selection and command state from the editor when drawing controls. Preserve stored names and values when changing editing controls so existing documents still resolve to the same content.

4. Decide whether every host needs the feature. Keep features that require host data, change established editing behavior, or add optional controls opt-in. When changing a default, account for both the editing set and the matching content set. Check public exports and stored document types for both default and opt-in features.

5. Give controls and commands localizable, accessible names. Use the editor's language for built-in labels. Let hosts supply their own labels and preserve user-authored text.

6. Verify the feature through its public entry. Check what the editor emits and what the content alone renders. For an authoring example, show the smallest scenario that demonstrates the feature's stored result or editing behavior.
