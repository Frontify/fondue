# AGENTS.md

Follow the [repo rules](../../AGENTS.md). Apply the [architecture skill](./.agents/skills/rich-text-editor-architecture/SKILL.md) when designing, changing, or reviewing layer boundaries, stored content, plugins, codecs, or public entries.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/index.ts`, `src/plugins/index.ts`, `src/codecs/index.ts` | Public entries for the editor, shipped plugins and content, and format conversion. |
| `src/core/`, `src/documentFormat.ts` | The document model, schema, plugin contract, and document types for the shipped content. |
| `src/plugins/` | Feature folders with content definitions and editing behavior. |
| `src/editor/`, `src/editor/engines/prosemirror/` | The React editor shell and the adapter to ProseMirror. |
| `src/renderer/`, `src/codecs/` | Read-only React rendering, format conversion, and document validation. |
| `src/ui/`, `src/locales/` | Shared editing controls and built-in UI strings. |
| `src/stories/`, `src/docs/`, `src/__tests__/` | Storybook examples and guides, and package-wide tests grouped by topic. |

## Local development

After the root build, run `pnpm storybook` in this package to preview the editor at <http://localhost:6012>. The [main Storybook](http://localhost:6010) also includes the editor's stories and guides when you run `pnpm storybook` from the repo root.

Run the [repo validation commands](../../AGENTS.md#validation) in this package. See [browser tests](./README.md#browser-tests) for Chromium, WebKit, and Firefox coverage.
