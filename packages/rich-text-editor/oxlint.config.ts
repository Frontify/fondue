/* (c) Copyright Frontify Ltd., all rights reserved. */

// @ts-expect-error - No types available for oxlint-config-react
import reactConfig from '@frontify/oxlint-config-react';
import { defineConfig } from 'oxlint';

/**
 * The layer boundaries, as import rings. Dependencies point inward: core ←
 * plugins / renderer / editor, with ProseMirror confined to
 * `editor/engines/prosemirror/`. The shell and the plugins also draw with the
 * shared `ui/`, which the core, the renderer and the engine never import.
 * Another layer is reached through its `#/…` alias only, so each ring bans the
 * aliases it may not use — always the bare alias too (`#/plugins`, not just
 * `#/plugins/**`) — and bans relative paths that climb out of the importing
 * file's own layer. How far `../` may climb depends on how deep the importing
 * file sits, hence one ring per depth.
 *
 * Patterns are globs matched against the import specifier: `*` stays within one
 * path segment, `**` crosses any number, and a later `!pattern` re-allows what
 * an earlier one banned.
 */
const NO_ENGINE = {
    group: ['prosemirror-*'],
    message:
        'ProseMirror imports are forbidden outside src/editor/engines/prosemirror/. Use the RtePlugin + EditorControlApi seam instead.',
};

const NO_SERVER_RENDER = {
    group: ['react-dom/server'],
    message:
        'The package never renders React to a string: serializeToHtml writes HTML itself. Only the server-rendering specs, standing in for a host, use react-dom/server.',
};

/** Every alias outside the core, which is all a plugin or the renderer may not use. */
const OUTER_LAYERS = [
    '#/editor',
    '#/editor/**',
    '#/renderer',
    '#/renderer/**',
    '#/plugins',
    '#/plugins/**',
    '#/index',
    '#/documentFormat',
];

/** The shared UI, which only the editor shell and the plugins may import. */
const UI_LAYER = ['#/ui', '#/ui/**'];

/** The interface strings, which only the editor shell, the shared UI and the plugins show. */
const LOCALES_LAYER = ['#/locales', '#/locales/**'];

/** Bans relative imports that climb `up` (`..`, `../..`, …) or further. */
const noRelativeEscape = (up: string, message: string) => ({
    group: [`${up}/**`],
    message,
});

const CORE_ONLY = {
    group: OUTER_LAYERS,
    message: 'Plugins may only import the core surface (#/core), the shared UI (#/ui) and the strings (#/locales).',
};

/**
 * One plugin reaching into another is how "anything a shipped plugin does, an
 * external author can do too" stops being true. A plugin's own subfolders are
 * fine, so what counts as another plugin — or as leaving `src/plugins/`
 * altogether — depends on how deep the importing file sits: `up` is the
 * relative path from the importing file to `src/plugins/`.
 */
const noSiblingPlugin = (up: string) => ({
    group: [`${up}/**`, `!${up}/shared`, `!${up}/shared/**`],
    message:
        'A plugin may not import another plugin, nor reach out of src/plugins/ by a relative path (use #/core). What several plugins are built out of belongs in src/plugins/shared/.',
});

/** The shell reaches the engine only through `useEditorHandle` and `parseHtml`; `up` is the relative path to `src/editor/`. */
const noEngineFromShell = (up: string) => ({
    group: ['#/editor/engines', '#/editor/engines/**', `${up}/engines`, `${up}/engines/**`],
    message: 'Only useEditorHandle and parseHtml wire an adapter in. Everything else uses the editor port.',
});

/** A shell file that wires the engine in reaches it through its barrel only; `up` as for `noEngineFromShell`. */
const engineBarrelOnly = (up: string) => ({
    group: [...noEngineFromShell(up).group, '!#/editor/engines/prosemirror'],
    message: 'Wire the engine in through #/editor/engines/prosemirror, never a file inside it.',
});

const SHELL_OUTER_LAYERS = {
    group: ['#/plugins', '#/plugins/**', '#/index', '#/documentFormat'],
    message: 'The editor shell may import core, the renderer, the port, and the shared UI (#/ui).',
};

const SHELL_ESCAPE_MESSAGE = 'The editor shell reaches other layers through their #/… alias, never a relative path.';

/**
 * The engine adapter's allowed targets are listed positively: the core, and of
 * the editor only the port, never the codecs. `allowPluginBarrel` lets its test harness and specs
 * build editors from the shipped plugins (`#/plugins`), which the adapter itself
 * must never depend on.
 */
const engineRing = (allowPluginBarrel: boolean) => ({
    group: [
        '#/editor',
        '#/editor/**',
        '!#/editor/port',
        '#/renderer',
        '#/renderer/**',
        '#/codecs',
        '#/codecs/**',
        ...(allowPluginBarrel ? [] : ['#/plugins']),
        '#/plugins/**',
        ...UI_LAYER,
        ...LOCALES_LAYER,
        '#/index',
        '#/documentFormat',
        '../**',
    ],
    message:
        'The engine adapter may import #/core and #/editor/port, nothing further out (codecs included) — and never by a relative path out of its folder.',
});

const ENGINE = 'src/editor/engines/prosemirror';

/** The grid library speaks of tables and cells, so one engine file reaches it and renames it there. */
const NO_GRID_LIBRARY = {
    group: ['prosemirror-tables'],
    message: 'Only grid.ts imports prosemirror-tables. Use what grid.ts exports instead.',
};

/** The positioning library is wrapped once, so one shared file reaches it and every picker uses that. */
const NO_FLOATING_LIBRARY = {
    group: ['@floating-ui/*'],
    message: 'Only src/plugins/shared/components/AnchoredPopup.tsx imports floating-ui. Use AnchoredPopup instead.',
};

const ANCHORED_POPUP = 'src/plugins/shared/components/AnchoredPopup.tsx';

export default defineConfig({
    extends: [reactConfig],
    options: {
        typeAware: true,
    },
    ignorePatterns: ['dist/', 'storybook-static/', 'lint-fixtures/src/'],
    /**
     * A later override's `no-restricted-imports` replaces an earlier one for the
     * same file rather than adding to it. So every override repeats each shared
     * group that applies to its files, which is what the constants and helpers
     * above are for.
     */
    overrides: [
        {
            files: ['**/*.{js,jsx,ts,tsx,mts,cts,cjs}'],
            jsPlugins: ['@tony.ganchev/eslint-plugin-header'],
            rules: {
                '@tony.ganchev/header/header': [
                    'error',
                    {
                        header: {
                            commentType: 'block',
                            lines: [' (c) Copyright Frontify Ltd., all rights reserved. '],
                        },
                        trailingEmptyLines: { minimum: 2 },
                    },
                ],

                'typescript/no-explicit-any': 'warn',
                'typescript/no-floating-promises': 'warn',
                'typescript/no-misused-promises': 'warn',
                'typescript/no-unsafe-argument': 'warn',
                'typescript/no-unsafe-assignment': 'warn',
                'typescript/no-unsafe-call': 'warn',
                'typescript/no-unsafe-member-access': 'warn',
                'typescript/no-unsafe-return': 'warn',
                'typescript/prefer-promise-reject-errors': 'warn',
                'promise/always-return': 'warn',
                'promise/catch-or-return': 'warn',
            },
        },
        {
            // Tests and stories set the editor's `autoFocus` as a host does. DOM elements stay checked.
            files: ['src/**/*.spec.tsx', 'src/**/*.ct.tsx', 'src/stories/**/*.tsx'],
            rules: {
                'jsx-a11y/no-autofocus': ['error', { ignoreNonDOM: true }],
            },
        },
        {
            files: ['**/*.stories.tsx'],
            rules: {
                '@eslint-react/rules-of-hooks': 'off',
                '@eslint-community/eslint-comments/disable-enable-pair': 'off',
            },
        },
        {
            files: ['src/**/*.{ts,tsx}'],
            excludeFiles: [`${ENGINE}/**/*.{ts,tsx}`],
            rules: {
                'no-restricted-imports': ['error', { patterns: [NO_ENGINE, NO_FLOATING_LIBRARY] }],
            },
        },
        {
            files: ['src/**/*.{ts,tsx}'],
            excludeFiles: ['src/__tests__/serverRendering*.spec.tsx', `${ENGINE}/**/*.{ts,tsx}`],
            rules: {
                'no-restricted-imports': ['error', { patterns: [NO_ENGINE, NO_SERVER_RENDER, NO_FLOATING_LIBRARY] }],
            },
        },
        {
            files: ['src/ui/**/*.{ts,tsx}'],
            rules: {
                'no-restricted-imports': [
                    'error',
                    {
                        patterns: [
                            NO_ENGINE,
                            NO_SERVER_RENDER,
                            NO_FLOATING_LIBRARY,
                            {
                                group: OUTER_LAYERS,
                                message:
                                    'The shared UI may import the core (#/core) and the strings (#/locales), nothing further out.',
                            },
                        ],
                    },
                ],
            },
        },
        {
            files: ['src/core/**/*.{ts,tsx}'],
            rules: {
                'no-restricted-imports': [
                    'error',
                    {
                        patterns: [
                            NO_FLOATING_LIBRARY,
                            {
                                group: ['prosemirror-*', 'react-dom', 'react-dom/**'],
                                message: 'The core may use React types, never an engine or a renderer.',
                            },
                            {
                                group: [...OUTER_LAYERS, ...UI_LAYER, ...LOCALES_LAYER, '../**'],
                                message: 'The core imports from no other layer — it is what the other layers import.',
                            },
                        ],
                    },
                ],
            },
        },
        {
            files: ['src/locales/*.ts'],
            rules: {
                'no-restricted-imports': [
                    'error',
                    {
                        patterns: [
                            NO_ENGINE,
                            NO_SERVER_RENDER,
                            NO_FLOATING_LIBRARY,
                            {
                                group: ['#/**', '../**', 'react', 'react/**'],
                                message: 'The strings are data every layer reads, so they import no other layer.',
                            },
                        ],
                    },
                ],
            },
        },
        {
            files: ['src/renderer/**/*.{ts,tsx}'],
            rules: {
                'no-restricted-imports': [
                    'error',
                    {
                        patterns: [
                            NO_SERVER_RENDER,
                            NO_FLOATING_LIBRARY,
                            {
                                group: ['prosemirror-*'],
                                message: 'The renderer never imports an engine.',
                            },
                            {
                                group: [
                                    '#/editor',
                                    '#/editor/**',
                                    '#/plugins',
                                    '#/plugins/**',
                                    ...UI_LAYER,
                                    ...LOCALES_LAYER,
                                    '#/index',
                                    '#/documentFormat',
                                    '../**',
                                ],
                                message: 'The renderer may import #/core and nothing else.',
                            },
                        ],
                    },
                ],
            },
        },
        {
            // The plugin barrel, `src/plugins/index.ts`, gathers the plugins and nothing from outside.
            files: ['src/plugins/*.{ts,tsx}'],
            rules: {
                'no-restricted-imports': [
                    'error',
                    {
                        patterns: [
                            NO_ENGINE,
                            NO_SERVER_RENDER,
                            NO_FLOATING_LIBRARY,
                            CORE_ONLY,
                            noRelativeEscape('..', 'Plugins reach the core through #/core, never a relative path.'),
                        ],
                    },
                ],
            },
        },
        {
            files: ['src/plugins/*/*.{ts,tsx}'],
            rules: {
                'no-restricted-imports': [
                    'error',
                    { patterns: [NO_ENGINE, NO_SERVER_RENDER, NO_FLOATING_LIBRARY, CORE_ONLY, noSiblingPlugin('..')] },
                ],
            },
        },
        {
            files: ['src/plugins/*/*/**/*.{ts,tsx}'],
            excludeFiles: [ANCHORED_POPUP],
            rules: {
                'no-restricted-imports': [
                    'error',
                    {
                        patterns: [
                            NO_ENGINE,
                            NO_SERVER_RENDER,
                            NO_FLOATING_LIBRARY,
                            CORE_ONLY,
                            noSiblingPlugin('../..'),
                        ],
                    },
                ],
            },
        },
        {
            // The one file that wraps the positioning library.
            files: [ANCHORED_POPUP],
            rules: {
                'no-restricted-imports': [
                    'error',
                    { patterns: [NO_ENGINE, NO_SERVER_RENDER, CORE_ONLY, noSiblingPlugin('../..')] },
                ],
            },
        },
        {
            files: ['src/editor/*.{ts,tsx}'],
            excludeFiles: ['src/editor/parseHtml.ts'],
            rules: {
                'no-restricted-imports': [
                    'error',
                    {
                        patterns: [
                            NO_SERVER_RENDER,
                            NO_ENGINE,
                            NO_FLOATING_LIBRARY,
                            noEngineFromShell('.'),
                            SHELL_OUTER_LAYERS,
                            noRelativeEscape('..', SHELL_ESCAPE_MESSAGE),
                        ],
                    },
                ],
            },
        },
        {
            // A spec drives the editor the way a host does, so it may import the public API.
            files: ['src/editor/*.spec.{ts,tsx}'],
            rules: {
                'no-restricted-imports': [
                    'error',
                    {
                        patterns: [
                            NO_SERVER_RENDER,
                            NO_ENGINE,
                            NO_FLOATING_LIBRARY,
                            noEngineFromShell('.'),
                            SHELL_OUTER_LAYERS,
                            {
                                ...noRelativeEscape('..', SHELL_ESCAPE_MESSAGE),
                                group: ['../**', '!../index', '!../plugins'],
                            },
                        ],
                    },
                ],
            },
        },
        {
            files: ['src/editor/{components,helpers,hooks}/**/*.{ts,tsx}'],
            excludeFiles: ['src/editor/hooks/useEditorHandle.ts'],
            rules: {
                'no-restricted-imports': [
                    'error',
                    {
                        patterns: [
                            NO_SERVER_RENDER,
                            NO_ENGINE,
                            NO_FLOATING_LIBRARY,
                            noEngineFromShell('..'),
                            SHELL_OUTER_LAYERS,
                            noRelativeEscape('../..', SHELL_ESCAPE_MESSAGE),
                        ],
                    },
                ],
            },
        },
        {
            // The one shell file that wires the engine in.
            files: ['src/editor/hooks/useEditorHandle.ts'],
            rules: {
                'no-restricted-imports': [
                    'error',
                    {
                        patterns: [
                            NO_SERVER_RENDER,
                            NO_ENGINE,
                            NO_FLOATING_LIBRARY,
                            SHELL_OUTER_LAYERS,
                            noRelativeEscape('../..', SHELL_ESCAPE_MESSAGE),
                        ],
                    },
                ],
            },
        },
        {
            // The shell file that reads HTML with the engine's parse rules, with no editor mounted.
            files: ['src/editor/parseHtml.ts'],
            rules: {
                'no-restricted-imports': [
                    'error',
                    {
                        patterns: [
                            NO_SERVER_RENDER,
                            NO_ENGINE,
                            NO_FLOATING_LIBRARY,
                            engineBarrelOnly('.'),
                            SHELL_OUTER_LAYERS,
                            noRelativeEscape('..', SHELL_ESCAPE_MESSAGE),
                        ],
                    },
                ],
            },
        },
        {
            files: [`${ENGINE}/**/*.{ts,tsx}`],
            excludeFiles: [`${ENGINE}/grid.ts`],
            rules: {
                'no-restricted-imports': [
                    'error',
                    { patterns: [NO_SERVER_RENDER, NO_FLOATING_LIBRARY, engineRing(false), NO_GRID_LIBRARY] },
                ],
            },
        },
        {
            files: [`${ENGINE}/grid.ts`],
            rules: {
                'no-restricted-imports': [
                    'error',
                    { patterns: [NO_SERVER_RENDER, NO_FLOATING_LIBRARY, engineRing(false)] },
                ],
            },
        },
        {
            // The engine's test harness and specs build editors from the shipped plugins.
            files: [`${ENGINE}/testEditor.ts`, `${ENGINE}/**/*.spec.{ts,tsx}`],
            rules: {
                'no-restricted-imports': [
                    'error',
                    { patterns: [NO_SERVER_RENDER, NO_FLOATING_LIBRARY, engineRing(true)] },
                ],
            },
        },
        {
            files: ['src/**/*.stories.tsx'],
            rules: {
                'no-restricted-imports': [
                    'error',
                    {
                        patterns: [
                            NO_SERVER_RENDER,
                            NO_ENGINE,
                            NO_FLOATING_LIBRARY,
                            {
                                group: ['#/**', './**', '../**', '!../index', '!../plugins', '!../codecs'],
                                message:
                                    'Stories may only import the package public API (../index, ../plugins, ../codecs).',
                            },
                        ],
                    },
                ],
            },
        },
    ],
});
