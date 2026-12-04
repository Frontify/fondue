---
name: rich-text-editor-editing-interactions
description: "Preserves keyboard, focus, selection, and text input behavior in Fondue's rich text editor. ALWAYS apply when designing, implementing, or reviewing shortcuts, typing rules, text composition, popup focus, editor commands, or host updates to an active editor. Skip stored format changes and visual changes that leave those interactions intact."
---

Browser focus and document selection can move independently. A command can change the right text and still leave the user unable to continue typing.

## Rules

1. Identify which surface owns the input in each state. Consider the editable text, toolbar, active popup, and surrounding host. Consume a key only where its intended action runs. Check keys that fall through as well as keys the editor handles.

2. Track focus and selection separately. Preserve the selected text when users open controls that act on it. On close, return focus to the surface that should receive the next key. Keep the accessible name, active item, and expanded state in sync with that interaction.

    ```text
    select text → open popup → cancel
    focus returns to text and selection stays intact
    ```

3. Let text composition complete before running typing rewrites. Check the key that commits the composition and modifiers that enter text on other keyboard layouts. Verify ordinary typing still takes its expected path.

4. Keep the limits of existing typing rules. When adding a delimiter, decide where it should remain literal. Test a valid trigger, the same characters inside technical text, and a nearby sequence that belongs to a different rule.

5. Distinguish a host echo of the editor's latest value from an intentional replacement. Check that an echo preserves the user's position and that a real replacement displays the new content.

6. Use engine-level checks for document and selection changes. Use a real browser for focus, event order, popup behavior, and input methods. If a test uses browser-specific input tooling, state what it exercises and check affected behavior on the supported browsers.
