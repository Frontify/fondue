---
name: rich-text-editor-architecture
description: "Enforces layer boundaries and feature ownership in Fondue's rich text editor. ALWAYS apply before adding or moving a plugin, changing stored content or a codec, adding a cross-layer import, or changing the editor port, renderer, or package exports. Apply when designing, implementing, or reviewing those changes. Skip copy, styling, and local fixes that leave these boundaries intact."
---

Imports point toward the document model. A renderer or codec that loads editing code makes read-only pages carry dependencies meant for the live editor.

## Rules

1. Put each change in the layer that owns it. Use the layer aliases across boundaries. The table lists runtime dependencies between the four inner layers. The codecs and renderer can also import plugin types.

    | Layer | Owns | Can import |
    | --- | --- | --- |
    | [`#/core/model`](../../../src/core/model) | Stored document types, shared names, and document queries. | Its own files only. |
    | [`#/core/schema`](../../../src/core/schema) | Content definitions, HTML and Markdown forms, and the content registry. | Model. |
    | [`#/codecs`](../../../src/codecs) | HTML and text output, Markdown input and output, and document validation. | Model and schema. |
    | [`#/core/plugin`](../../../src/core/plugin) | Editing contract, plugin registry, commands, and key bindings. | Model, schema, and codecs. |

    The `#/core` barrel also exports editing code. Select the individual runtime layers in read-only paths. The [codec entry](../../../src/codecs/index.ts) uses these imports.

    ```ts
    import { emptyDocument, type RteBlockNode } from '#/core/model';
    import { type RtePlugin } from '#/core/plugin';
    import { buildContentRegistry, type RteContent } from '#/core/schema';
    ```

2. Keep feature code in `src/plugins/`. Plugins reach the inner layers through `#/core`. Put code that several plugins use in `plugins/shared/`. Use `#/ui` for shared controls and `#/locales` for strings. Add a core or engine API only when a second plugin needs it and the existing API falls short.

3. Export a feature's `defineContent` result and a factory that calls `definePlugin`. Keep each stored block, mark, or inline's HTML and Markdown forms with its definition. Route document edits through `EditorControlApi`. Put an editor-only picker under `drafts` so it stays out of the stored document. When a feature has a `look` option, pass the same value to the plugin and content, as with `textStylePlugin({ look })` and `textStyleContent({ look })`. See the [plugin authoring guide](../../../src/docs/authoring.mdx) for working examples.

4. Keep ProseMirror inside the [engine adapter](../../../src/editor/engines/prosemirror). The [React shell](../../../src/editor/RichTextEditor.tsx) owns the toolbar, focus, and recovery. It talks to the engine through [`editor/port.ts`](../../../src/editor/port.ts). Only [`parseHtml.ts`](../../../src/editor/parseHtml.ts) and [`useEditorHandle.ts`](../../../src/editor/hooks/useEditorHandle.ts) load the `#/editor/engines/prosemirror` barrel. In the adapter, find document conversion in `schema/`, typing and keys in `input/`, HTML and paste in `clipboard/`, commands in `control/`, and node views in `views/`.

5. Keep read paths independent of live editing. The [renderer](../../../src/renderer/RichTextRenderer.tsx) uses the [HTML document tree](../../../src/codecs/html/documentTree.ts) and draws React on the client or server. Codecs take content definitions and run without a DOM or React at runtime. `parseHtml` uses engine parse rules without mounting an editor. Outside a browser, pass a DOM `document` to `parseHtml`. For [Markdown](../../../src/codecs/markdown), start in `read.ts` or `write.ts` and follow the block and inline modules. Check Markdown losses before saving over the original.

6. Preserve existing document and typing behavior. Parse unknown values once at each entry point. The [font color plugin](../../../src/plugins/FontColor/FontColor.tsx) converts an HTML color to hex and skips an invalid color. If a new delimiter must stay literal inside a word, set `wordBounded`. For `__`, check that `__bold__` formats and that `self.__dict__` and `path/__init__` stay literal. The shipped `**` rule still formats inside a word.

7. Take built-in editor UI strings from [`src/locales/`](../../../src/locales). The editor takes its language from `ThemeProvider`. Use `translatedLabel(key)` for shipped toolbar and command labels and `useTranslate()` in shipped controls. Host plugins supply text or a function that receives `{ lang }`. The keyboard reference and built-in content fallbacks such as “Unknown person” use English. The [label spec](../../../src/plugins/labels.spec.ts) covers shipped toolbar and command labels.

8. Check [package exports](../../../package.json) and [Vite entries](../../../vite.config.ts) before changing a public API. `.` exposes the editor, renderer, plugin authoring API, HTML parsing, and validation. `./plugins` exposes the shipped factories and their content. `./codecs` exposes Markdown, HTML output, and text output. `./styles` exposes the stylesheet. After a public API change or a rebase that includes one, check the prose and excerpt anchors in [`src/docs/`](../../../src/docs). Use [`excerptOf`](../../../src/docs/authoringExcerpts.ts) for examples drawn from a story or plugin.

9. Run the [package checks](../../../../../AGENTS.md#validation) for the affected layer. The [import rules](../../../oxlint.config.ts) check the layer boundaries. The [architecture specs](../../../src/__tests__/architecture) cover public entries, the core layers, and bundle contents.
