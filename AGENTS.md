# AGENTS.md

An app that uses Fondue needs a different guide: the Fondue skill and SDK in [`packages/sdk/skills/fondue/SKILL.md`](./packages/sdk/skills/fondue/SKILL.md).

## Repo map

```
fondue/                     @frontify/fondue: one package that re-exports the others
packages/components/        @frontify/fondue-components
packages/icons/             @frontify/fondue-icons
packages/tokens/            @frontify/fondue-tokens
packages/charts/            @frontify/fondue-charts
packages/rich-text-editor/  @frontify/fondue-rich-text-editor
packages/rte/               @frontify/fondue-rte, the legacy editor
packages/sdk/               @frontify/fondue-sdk: Fondue's components, icons and tokens as data for agents and tools
storybook-docs/             The main Storybook for workspace stories and guides
```

For work in `packages/rich-text-editor`, read the [editor's AGENTS.md](./packages/rich-text-editor/AGENTS.md).

## Commands

### Setup

Use the Node.js version in [`.nvmrc`](./.nvmrc) and the pnpm version in [`package.json`](./package.json). From the repo root, run `pnpm install` and then `pnpm build`.

### Local development

After the build, run `pnpm storybook` from the repo root to view the main Storybook at <http://localhost:6010>.

For the legacy editor, run `pnpm dev` in `packages/rte` to rebuild the library as you edit. Run `pnpm storybook:ref` in that package for its Storybook at <http://localhost:6011>.

### Validation

Run `pnpm typecheck` and `pnpm lint` in the package you changed. Run them from the repo root to check the workspace packages.

### Test

Run `pnpm test` in each changed package that defines a `test` script.

If you change `packages/components` or `packages/rich-text-editor`, run browser tests in that package. Before the first run, run `pnpm install:playwright`. Then run `pnpm test:components:ci`. See the [editor's browser test guide](./packages/rich-text-editor/README.md#browser-tests).

## Rules

1. **Mark a breaking change with `!`.** A change that removes, moves, or renames public API is breaking. Put `!` before the colon in the changeset description and PR title, as in `feat(RichTextEditor)!: …`. See the [release prefixes](./CONTRIBUTING.md#releasing-packages).
2. **Say when a barrel is a package entry.** When you create or edit the source file of a public entry, find it through `package.json` `exports` and the build configuration. If it is a barrel (`index.ts` that only re-exports), put this line under the copyright header: ``// The `<entry>` package entry: every export here is public API.``
