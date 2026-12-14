---
"@frontify/fondue-rich-text-editor": minor
---

feat(RichTextEditor): let a host translate the labels of a mention with no username

`mentionPlugin` takes `unknownLabels`, the text a stored mention with no username shows, for each kind (`user`, `group`, `all`). A kind left out keeps its English label ("Unknown person", "Unknown group", "Unknown mention"), so a host that passes nothing sees no change. A blank label is shown as given, with no fallback to English.

```tsx
mentionPlugin({
    items: people,
    unknownLabels: {
        user: "Unbekannte Person",
        group: "Unbekannte Gruppe",
        all: "Unbekannte Erwähnung",
    },
});
```

`mentionContent` takes the same option for a host that renders without the plugin.

The option is not tied to the editor's `locale`. A host that sets `locale` passes its labels once, here.
