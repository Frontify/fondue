/* (c) Copyright Frontify Ltd., all rights reserved. */

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import ts from 'typescript';
import { expect, it } from 'vitest';

import { PARAGRAPH } from '#/core/model';
import { type RteContent } from '#/core/schema';

import * as plugins from '../plugins';

const PACKAGE_ROOT = fileURLToPath(new URL('../..', import.meta.url));
const SCANNED_LAYERS = ['src/core', 'src/codecs'];
const SCANNED_FILE = /\.tsx?$/;
const SKIPPED_FILE = /\.(spec|fixture)\./;
const TSX_FILE = /\.tsx$/;
const SHIPPED_PLUGIN_FILE = 'src/plugins/Table/helpers/isInTable.ts';
const NAMES_DECLARED_BY_CORE = [PARAGRAPH];

type Hit = { path: string; line: number; name: string };

/** The strings in the core layers and the codecs that equal a shipped feature name without naming the feature. */
const NAMES_WITH_OTHER_MEANINGS: readonly (readonly [path: string, name: string])[] = [
    ['src/codecs/html/documentTree.ts', 'code'], // a content model kind
    ['src/codecs/html/toHtmlString.ts', 'link'], // an HTML element name
    ['src/codecs/markdown/flanking.ts', 'break'], // a token kind
    ['src/codecs/markdown/forms.ts', 'code'], // a content model kind
    ['src/codecs/markdown/inlineTokens.ts', 'break'], // a token kind
    ['src/codecs/markdown/markdownIt.ts', 'strikethrough'], // a markdown-it rule name
    ['src/codecs/markdown/markdownIt.ts', 'table'], // a markdown-it rule name
    ['src/codecs/markdown/write/blocks.ts', 'code'], // a content model kind
    ['src/codecs/markdown/write/blocks.ts', 'tableCell'], // a Markdown table cell line mode
    ['src/codecs/markdown/write/inlines.ts', 'break'], // a token kind
    ['src/codecs/markdown/write/inlines.ts', 'tableCell'], // a Markdown table cell line mode
    ['src/core/plugin/plugin.ts', 'align'], // a toolbar group name
    ['src/core/plugin/plugin.ts', 'history'], // a toolbar group name
    ['src/core/plugin/plugin.ts', 'link'], // a toolbar group name
    ['src/core/schema/definitions.ts', 'code'], // a content model kind
];

const isContent = (value: unknown): value is RteContent =>
    typeof value === 'object' && value !== null && 'kind' in value && value.kind === 'content';

const shippedFeatureNames = (): Set<string> => {
    const names = new Set<string>();
    for (const plugin of plugins.defaultPlugins) {
        names.add(plugin.id);
    }

    for (const exported of Object.values(plugins)) {
        if (!isContent(exported)) {
            continue;
        }
        for (const type of [
            ...Object.keys(exported.blocks ?? {}),
            ...Object.keys(exported.marks ?? {}),
            ...Object.keys(exported.inlines ?? {}),
        ]) {
            names.add(type);
        }
    }

    for (const declaredByCore of NAMES_DECLARED_BY_CORE) {
        names.delete(declaredByCore);
    }

    return names;
};

const scanFile = (path: string, featureNames: ReadonlySet<string>): Hit[] => {
    const text = readFileSync(join(PACKAGE_ROOT, path), 'utf8');
    const kind = TSX_FILE.test(path) ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
    const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, kind);
    const hits: Hit[] = [];

    const visit = (node: ts.Node) => {
        if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
            if (featureNames.has(node.text)) {
                const { line } = source.getLineAndCharacterOfPosition(node.getStart(source));
                hits.push({ path, line: line + 1, name: node.text });
            }
        }

        ts.forEachChild(node, visit);
    };
    visit(source);

    return hits;
};

const layerFiles = (): string[] => {
    const files: string[] = [];
    for (const layer of SCANNED_LAYERS) {
        const names = readdirSync(join(PACKAGE_ROOT, layer), { recursive: true, encoding: 'utf8' });
        for (const name of names) {
            if (SCANNED_FILE.test(name) && !SKIPPED_FILE.test(name)) {
                files.push(`${layer}/${name}`);
            }
        }
    }

    return files.sort();
};

const pairKey = (path: string, name: string): string => `${path} ${name}`;

it('compares or keys by no shipped feature stored name in the core layers or the codecs', () => {
    const featureNames = shippedFeatureNames();

    const hits = layerFiles().flatMap((path) => scanFile(path, featureNames));

    const hitPairs = [...new Set(hits.map(({ path, name }) => pairKey(path, name)))].sort();
    expect(hitPairs).toEqual(NAMES_WITH_OTHER_MEANINGS.map(([path, name]) => pairKey(path, name)).sort());
});

// Proves the matcher can reject, so the scan cannot pass by matching nothing
it('finds the stored name a shipped plugin file compares its own block type with', () => {
    const hits = scanFile(SHIPPED_PLUGIN_FILE, shippedFeatureNames());

    expect(hits.length).toBeGreaterThan(0);
});
