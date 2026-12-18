/* (c) Copyright Frontify Ltd., all rights reserved. */

// @ts-expect-error - No types available for oxlint-config-react
import reactConfig from '@frontify/oxlint-config-react';
import { defineConfig } from 'oxlint';

/**
 * The layer boundaries, as import rings. Dependencies point inward: core ←
 * plugins / renderer / editor, with ProseMirror confined to
 * `editor/engines/prosemirror/`. The core is itself layered, each layer importing
 * only the ones before it: model ← schema ← plugin, and the core barrel
 * (`#/core`) is what the outer layers import. The codecs live outside the core, in
 * `src/codecs`: they import the model and the schema, and only type-import the
 * plugin layer, which may import the codecs. The shell and the plugins also draw
 * with the shared `ui/`, which the core, the renderer and the engine never import.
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

/** The core barrel by every specifier that resolves to it, which the layers below it never import. */
const CORE_BARREL = ['#/core', '#/core/index', '#/core/index.*'];

/** The core's plugin layer, which the codecs and the renderer name in signatures but never run. */
const CORE_PLUGIN_LAYER = ['#/core/plugin', '#/core/plugin/**'];

/** The core layers below the plugin layer. */
const CORE_LOWER_LAYERS = ['#/core/model', '#/core/model/**', '#/core/schema', '#/core/schema/**'];

const CODECS_LAYER = ['#/codecs', '#/codecs/**'];

/** An engine package by name or by any file inside it. */
const ENGINE_PACKAGES = ['prosemirror-*', 'prosemirror-*/**'];

/** A module a spec imports by its file name; production code never does. */
const SPEC_FIXTURES = ['**/*.fixture', '**/*.fixture.ts'];

/**
 * Every alias except the ones a ring allows, so an alias added later starts banned. A `!` re-allow
 * lifts the alias from every group of the ring, so never pass one another group bans.
 */
const aliasesExcept = (handled: readonly string[]) => ['#/**', ...handled.map((alias) => `!${alias}`)];

/** Every relative specifier that climbs `up` (`..`, `../..`, …) or further, with or without a leading `./`. */
const climbing = (up: string) => [up, `${up}/**`, `./${up}`, `./${up}/**`];

/** The browser globals a layer that runs in Node with no DOM may not read. */
const DOM_GLOBALS = [
    'window',
    'document',
    'navigator',
    'DOMParser',
    'getComputedStyle',
    'localStorage',
    'sessionStorage',
];

/** Bans the DOM globals, naming the layer as the message's subject (`The codecs`). */
const noDomGlobals = (subject: string) =>
    DOM_GLOBALS.map((name) => ({
        name,
        message: `${subject} runs in Node with no DOM, so it reads no browser global.`,
    }));

const CODECS_IMPORT_MESSAGE = 'The codecs import only the core layers below them (#/core/model, #/core/schema).';

const CORE_ENGINE_MESSAGE = 'The core may use React types, never an engine or a renderer.';

/** The codecs read and write the stored document: they import the model and the schema, and run no plugin. `up` is the relative path to `src/`. */
const codecsRing = (up: string) => [
    { group: ENGINE_PACKAGES, message: NO_ENGINE.message },
    {
        group: CORE_BARREL,
        message: 'The codecs import the layers below them (#/core/model, #/core/schema), never the core barrel.',
    },
    {
        group: CORE_PLUGIN_LAYER,
        allowTypeImports: true,
        message:
            'The codecs may name an RtePlugin in a signature (a type import), never import the plugin layer to run it.',
    },
    {
        group: ['#/documentFormat'],
        allowTypeImports: true,
        message: 'The codecs may name the public document types (a type import), never run the public entry.',
    },
    {
        group: ['react', 'react/**'],
        allowTypeImports: true,
        message: 'The codecs may use React types, never React itself.',
    },
    {
        group: ['react-dom', 'react-dom/**'],
        message: 'The codecs never import a renderer.',
    },
    {
        group: [...OUTER_LAYERS.filter((alias) => alias !== '#/documentFormat'), ...UI_LAYER, ...LOCALES_LAYER],
        message: CODECS_IMPORT_MESSAGE,
    },
    {
        group: aliasesExcept([...CORE_LOWER_LAYERS, ...CODECS_LAYER]),
        allowTypeImports: true,
        message: CODECS_IMPORT_MESSAGE,
    },
    {
        group: SPEC_FIXTURES,
        message: 'Only specs import a fixture.',
    },
    {
        group: climbing(up),
        message: 'The codecs reach other layers through their #/… alias, never a relative path.',
    },
];

/**
 * The engine adapter's allowed targets are listed positively: the core, and of
 * the editor only the port, never the codecs. `allowPluginBarrel` lets its test harness and specs
 * build editors from the shipped plugins (`#/plugins`), which the adapter itself
 * must never depend on.
 */
const engineRing = (allowPluginBarrel: boolean, up: string) => ({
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
        `${up}/**`,
    ],
    message:
        'The engine adapter may import #/core and #/editor/port, nothing further out (codecs included) — and never by a relative path out of the engine folder.',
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

const ASSERTION_HELPERS = [
    'expect',
    'expectLinkWritten',
    'expectNumericPaths',
    'expectOpensEditable',
    'expectReadSide',
    'expectRoundTrip',
    'expectSavesAfterEdit',
    'expectSettledValue',
    'expectValidDocument',
    'expectWriteSide',
];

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
            // Specs assert through these helpers, each of which calls `expect`.
            files: ['src/**/*.spec.{ts,tsx}'],
            plugins: ['vitest'],
            rules: {
                'vitest/expect-expect': ['warn', { assertFunctionNames: ASSERTION_HELPERS }],
            },
        },
        {
            // A browser test drives one page, so its steps and checks run in order.
            files: ['src/**/*.ct.tsx'],
            rules: {
                'no-await-in-loop': 'off',
            },
        },
        {
            // Specs check the attributes in the markup, on an `Element`, which has no `dataset`.
            files: ['src/**/*.spec.tsx'],
            rules: {
                'unicorn/prefer-dom-node-dataset': 'off',
            },
        },
        {
            // `Array.prototype.at` needs an ES2022 lib, which the package does not target (see tsconfig.json).
            files: ['src/{__tests__,codecs,editor,legacy}/**/*.{ts,tsx}'],
            rules: {
                'unicorn/prefer-at': 'off',
            },
        },
        {
            // Pickers run from the text or an input while focus stays there, which no native select or datalist does.
            files: [
                'src/editor/components/SlashMenu.tsx',
                'src/plugins/Emoji/components/EmojiDraft.tsx',
                'src/plugins/Mention/components/MentionDraft.tsx',
            ],
            rules: {
                'jsx-a11y/prefer-tag-over-role': 'off',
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
            excludeFiles: [
                'src/__tests__/rendering/serverRendering*.spec.tsx',
                'src/__tests__/browser/checkList/CheckBoxAlignmentFrame.tsx',
                `${ENGINE}/**/*.{ts,tsx}`,
            ],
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
            // Any core file outside the layer folders; the rings below replace this one for their files.
            files: ['src/core/**/*.{ts,tsx}'],
            rules: {
                'no-restricted-imports': [
                    'error',
                    {
                        patterns: [
                            NO_FLOATING_LIBRARY,
                            {
                                group: [...ENGINE_PACKAGES, 'react-dom', 'react-dom/**'],
                                message: CORE_ENGINE_MESSAGE,
                            },
                            {
                                group: [...aliasesExcept(['#/core', '#/core/**', ...CODECS_LAYER]), ...climbing('..')],
                                message:
                                    'A core file belongs in one of the layers (model, schema, plugin), and imports only the core.',
                            },
                        ],
                    },
                ],
            },
        },
        {
            files: ['src/core/model/**/*.{ts,tsx}'],
            rules: {
                'no-restricted-imports': [
                    'error',
                    {
                        patterns: [
                            {
                                group: [
                                    '#/**',
                                    ...climbing('..'),
                                    'react',
                                    'react/**',
                                    'react-dom',
                                    'react-dom/**',
                                    ...ENGINE_PACKAGES,
                                ],
                                message: 'The model is the stored document and its names, so it imports nothing.',
                            },
                        ],
                    },
                ],
                'no-restricted-globals': ['error', ...noDomGlobals('The model')],
            },
        },
        {
            files: ['src/core/schema/**/*.{ts,tsx}'],
            rules: {
                'no-restricted-imports': [
                    'error',
                    {
                        patterns: [
                            {
                                group: ['react', 'react/**'],
                                allowTypeImports: true,
                                message: 'The schema may use React types, never React itself.',
                            },
                            {
                                group: ['react-dom', 'react-dom/**', ...ENGINE_PACKAGES],
                                message: 'The schema may use React types, never an engine or a renderer.',
                            },
                            {
                                group: [...aliasesExcept(['#/core/model']), ...climbing('..')],
                                message: 'The schema imports only the model (#/core/model).',
                            },
                        ],
                    },
                ],
                'no-restricted-globals': ['error', ...noDomGlobals('The schema')],
            },
        },
        {
            files: ['src/core/plugin/**/*.{ts,tsx}'],
            rules: {
                'no-restricted-imports': [
                    'error',
                    {
                        patterns: [
                            {
                                group: ['react', 'react/**'],
                                allowTypeImports: true,
                                message: 'The plugin layer may use React types, never React itself.',
                            },
                            {
                                group: [...ENGINE_PACKAGES, 'react-dom', 'react-dom/**'],
                                message: 'The plugin layer may use React types, never an engine or a renderer.',
                            },
                            {
                                group: CORE_BARREL,
                                message:
                                    'The plugin layer imports the layers below it (#/core/model, #/core/schema), never the core barrel.',
                            },
                            {
                                group: [
                                    ...aliasesExcept([...CORE_LOWER_LAYERS, ...CODECS_LAYER, ...CORE_PLUGIN_LAYER]),
                                    ...climbing('..'),
                                ],
                                message:
                                    'The plugin layer imports only the model, the schema and the codecs, never an outer layer.',
                            },
                        ],
                    },
                ],
            },
        },
        {
            // The core barrel gathers the layers and re-exports what outer layers import.
            files: ['src/core/index.ts'],
            rules: {
                'no-restricted-imports': [
                    'error',
                    {
                        patterns: [
                            {
                                group: [...ENGINE_PACKAGES, 'react-dom', 'react-dom/**'],
                                message: CORE_ENGINE_MESSAGE,
                            },
                            {
                                group: [
                                    ...aliasesExcept([...CORE_LOWER_LAYERS, ...CORE_PLUGIN_LAYER, ...CODECS_LAYER]),
                                    ...climbing('..'),
                                ],
                                message: 'The core barrel gathers its own layers and the codecs, nothing further out.',
                            },
                        ],
                    },
                ],
            },
        },
        {
            files: ['src/codecs/*.{ts,tsx}'],
            excludeFiles: ['src/codecs/**/*.spec.{ts,tsx}', 'src/codecs/**/*.fixture.ts'],
            rules: {
                'no-restricted-imports': ['error', { patterns: codecsRing('..') }],
                'no-restricted-globals': ['error', ...noDomGlobals('The codecs')],
            },
        },
        {
            files: ['src/codecs/*/**/*.{ts,tsx}'],
            excludeFiles: ['src/codecs/**/*.spec.{ts,tsx}', 'src/codecs/**/*.fixture.ts'],
            rules: {
                'no-restricted-imports': ['error', { patterns: codecsRing('../..') }],
                'no-restricted-globals': ['error', ...noDomGlobals('The codecs')],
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
                                group: CORE_BARREL,
                                message:
                                    'The renderer imports the layers below the core barrel (#/core/model, #/core/schema, #/codecs).',
                            },
                            {
                                group: CORE_PLUGIN_LAYER,
                                allowTypeImports: true,
                                message:
                                    'The renderer may name an RtePlugin in a signature (a type import), never import the plugin layer to run it.',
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
                                message:
                                    'The renderer may import the model, the schema and the codecs, nothing further out.',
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
            files: [`${ENGINE}/*.{ts,tsx}`],
            rules: {
                'no-restricted-imports': [
                    'error',
                    { patterns: [NO_SERVER_RENDER, NO_FLOATING_LIBRARY, engineRing(false, '..'), NO_GRID_LIBRARY] },
                ],
            },
        },
        {
            files: [`${ENGINE}/*/**/*.{ts,tsx}`],
            excludeFiles: [`${ENGINE}/schema/grid.ts`],
            rules: {
                'no-restricted-imports': [
                    'error',
                    {
                        patterns: [NO_SERVER_RENDER, NO_FLOATING_LIBRARY, engineRing(false, '../..'), NO_GRID_LIBRARY],
                    },
                ],
            },
        },
        {
            files: [`${ENGINE}/schema/grid.ts`],
            rules: {
                'no-restricted-imports': [
                    'error',
                    { patterns: [NO_SERVER_RENDER, NO_FLOATING_LIBRARY, engineRing(false, '../..')] },
                ],
            },
        },
        {
            // The engine's test harness and specs build editors from the shipped plugins.
            files: [`${ENGINE}/*.spec.{ts,tsx}`],
            rules: {
                'no-restricted-imports': [
                    'error',
                    { patterns: [NO_SERVER_RENDER, NO_FLOATING_LIBRARY, engineRing(true, '..')] },
                ],
            },
        },
        {
            files: [`${ENGINE}/testing/testEditor.ts`, `${ENGINE}/*/**/*.spec.{ts,tsx}`],
            rules: {
                'no-restricted-imports': [
                    'error',
                    { patterns: [NO_SERVER_RENDER, NO_FLOATING_LIBRARY, engineRing(true, '../..')] },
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
