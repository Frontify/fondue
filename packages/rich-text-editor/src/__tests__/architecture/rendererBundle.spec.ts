/* (c) Copyright Frontify Ltd., all rights reserved. */

import { fileURLToPath } from 'node:url';

import { build } from 'esbuild';
import { expect, it } from 'vitest';

const PACKAGE_ROOT = fileURLToPath(new URL('../../..', import.meta.url));
// A plugin's own top-level file, its helpers and its styles; never components/, another package or node_modules
const OWN_LAYERS = String.raw`index\.ts$|core/|renderer/|codecs/(html|text)/`;
const SHARED_PLUGIN_CODE = String.raw`defaultContent\.ts$|shared/helpers/`;
const PLUGIN_FILES = String.raw`(?<plugin>[A-Za-z]+)/(\k<plugin>\.tsx?$|helpers/|types\.ts$|\w+\.module\.scss$)`;
const CONTENT_CODE = new RegExp(`^src/(${OWN_LAYERS}|plugins/(${SHARED_PLUGIN_CODE}|${PLUGIN_FILES}))`);
const MENTION_READ_VIEW = 'src/plugins/Mention/components/MentionLink.tsx';
// Reads the translator, so a mention with no username shows its label in the language of the renderer
const MENTION_RENDERED_VIEW = 'src/plugins/Mention/components/MentionRendered.tsx';
// The strings that rendered content shows, and the translator that reads them
const CONTENT_TRANSLATION_CODE = /^src\/(ui\/contentTranslation\.ts$|locales\/content\/)/;
// The renderer's wrapper that gives the content the strings of the ThemeProvider's language, with the check of that language
const TRANSLATED_RENDERER_CODE = /^src\/editor\/(TranslatedRenderer\.tsx$|hooks\/useContentStrings\.ts$|warnings\.ts$)/;
// The strings and translator of the editor, which the renderer must not ship
const EDITOR_TRANSLATION_FILES = new Set(['src/locales/de-DE.ts', 'src/ui/translation.ts']);
// The packages pulled by `useFondueTheme`, which reads the language from the ThemeProvider
const THEME_PACKAGES = ['@radix-ui/react-compose-refs', '@radix-ui/react-slot', 'date-fns'];
// The workspace components package, pulled by `useFondueTheme`
const COMPONENTS_PACKAGE_DIST = '../components/dist/';
const RENDERER_ENTRY = `export { RichTextRenderer, serializeToHtml, toPlainText } from './src/index.ts';
export { columnBreakContent } from './src/plugins/index.ts';`;
const DEFAULT_CONTENT_FILE = 'src/plugins/defaultContent.ts';
const CORE_EDITING_LAYER = 'src/core/plugin/';
const GERMAN_CONTENT_STRINGS_FILE = 'src/locales/content/de-DE.ts';

const isThemePackageCode = (path: string): boolean =>
    path.startsWith(COMPONENTS_PACKAGE_DIST) || THEME_PACKAGES.some((name) => path.includes(`/node_modules/${name}/`));

const isRendererCode = (path: string): boolean =>
    CONTENT_CODE.test(path) ||
    CONTENT_TRANSLATION_CODE.test(path) ||
    TRANSLATED_RENDERER_CODE.test(path) ||
    isThemePackageCode(path) ||
    path === MENTION_RENDERED_VIEW;

const bundleInputs = async (exportLine: string): Promise<string[]> => {
    const result = await build({
        stdin: {
            contents: exportLine,
            resolveDir: PACKAGE_ROOT,
            sourcefile: 'entry.ts',
        },
        // Makes metafile input paths relative to the package, so the matcher is stable
        absWorkingDir: PACKAGE_ROOT,
        bundle: true,
        minify: true,
        format: 'esm',
        platform: 'browser',
        write: false,
        metafile: true,
        logLevel: 'silent',
        external: ['react', 'react-dom', 'react/jsx-runtime'],
        loader: { '.scss': 'empty', '.css': 'empty' },
        tsconfig: fileURLToPath(new URL('../../../tsconfig.json', import.meta.url)),
    });

    // Only what lands in the output: `metafile.inputs` also lists every file esbuild parsed and then shook out.
    const [output] = Object.values(result.metafile.outputs);
    const shipped = Object.entries(output?.inputs ?? {}).filter(([, input]) => input.bytesInOutput > 0);
    return shipped.map(([path]) => path);
};

// An allowlist, not a blocklist: a side effect in a plugin file keeps the plugin and its editing UI in the renderer.
it(
    'bundles the renderer, serializeToHtml, toPlainText and columnBreakContent from content, translation and theme-reading code only',
    { timeout: 30_000 },
    async () => {
        const inputs = await bundleInputs(RENDERER_ENTRY);

        expect(inputs.filter((path) => !isRendererCode(path))).toEqual([]);
    },
);

it(
    'bundles the renderer, serializeToHtml and toPlainText without the core editing layer',
    { timeout: 30_000 },
    async () => {
        const inputs = await bundleInputs(RENDERER_ENTRY);

        expect(inputs.filter((path) => path.startsWith(CORE_EDITING_LAYER))).toEqual([]);
    },
);

it(
    'bundles the renderer without defaultContent, so a view ships only the plugins it passes',
    { timeout: 30_000 },
    async () => {
        const inputs = await bundleInputs(`export { RichTextRenderer } from './src/index.ts';`);

        expect(inputs).not.toContain(DEFAULT_CONTENT_FILE);
    },
);

// The read view of a mention links with the icon and component libraries, so only src/ is checked
it('bundles mentionContent without the mention picker', { timeout: 30_000 }, async () => {
    const inputs = await bundleInputs(`export { mentionContent } from './src/plugins/index.ts';`);

    const isAllowed = (path: string): boolean =>
        CONTENT_CODE.test(path) ||
        CONTENT_TRANSLATION_CODE.test(path) ||
        path === MENTION_READ_VIEW ||
        path === MENTION_RENDERED_VIEW;
    const sourceInputs = inputs.filter((path) => path.startsWith('src/'));
    expect(sourceInputs.filter((path) => !isAllowed(path))).toEqual([]);
});

it('accepts only the packages useFondueTheme pulls', () => {
    const unlisted = 'node_modules/.pnpm/lodash@4.17.21/node_modules/lodash/lodash.js';
    const listed = '../../node_modules/.pnpm/date-fns@3.6.0/node_modules/date-fns/locale/en-US.mjs';

    expect(isRendererCode(unlisted)).toBe(false);
    expect(isRendererCode(listed)).toBe(true);
});

it(
    'bundles the German content strings in the public renderer, without the German editor strings or the editor translator',
    { timeout: 30_000 },
    async () => {
        const inputs = await bundleInputs(`export { RichTextRenderer } from './src/index.ts';`);

        expect(inputs).toContain(GERMAN_CONTENT_STRINGS_FILE);
        expect(inputs.filter((path) => EDITOR_TRANSLATION_FILES.has(path))).toEqual([]);
    },
);

// Proves the allowlist can reject, so the renderer checks cannot pass by matching everything
it('ships code outside content code when the editor is bundled', { timeout: 30_000 }, async () => {
    const inputs = await bundleInputs(`export { RichTextEditor } from './src/index.ts';`);

    expect(inputs.filter((path) => !CONTENT_CODE.test(path)).length).toBeGreaterThan(0);
});

// Proves the core editing layer check can reject, so it cannot pass after that layer moves
it('ships the core editing layer when the editor is bundled', { timeout: 30_000 }, async () => {
    const inputs = await bundleInputs(`export { RichTextEditor } from './src/index.ts';`);

    expect(inputs.filter((path) => path.startsWith(CORE_EDITING_LAYER)).length).toBeGreaterThan(0);
});
