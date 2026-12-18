/* (c) Copyright Frontify Ltd., all rights reserved. */

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import ts from 'typescript';
import { expect, it } from 'vitest';

import { PARAGRAPH } from '#/core/model';
import { type RteContent } from '#/core/schema';

import * as plugins from '../../plugins';

const PACKAGE_ROOT = fileURLToPath(new URL('../../..', import.meta.url));
const SCANNED_LAYERS = ['src/core', 'src/codecs'];
const SCANNED_FILE = /\.tsx?$/;
const SKIPPED_FILE = /\.(spec|fixture)\./;
const TSX_EXTENSION = '.tsx';
const EXAMPLE_LAYER_FILE = 'src/codecs/example.ts';
const NAMES_DECLARED_BY_CORE = [PARAGRAPH];
const CONTENT_FACTORY_SUFFIX = 'Content';

type Hit = { path: string; line: number; name: string };

/** The strings and property names in the core layers and the codecs that equal a shipped feature name without naming the feature. */
const NAMES_WITH_OTHER_MEANINGS: readonly (readonly [path: string, name: string])[] = [
    ['src/codecs/findUncoveredContent.ts', 'code'], // a content model kind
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

/** A content factory whose options all have defaults, such as `bulletListContent`. */
const isContentFactory = (name: string, value: unknown): value is () => unknown =>
    typeof value === 'function' && value.length === 0 && name.endsWith(CONTENT_FACTORY_SUFFIX);

/** Every content the plugins entry exports, calling each content factory (`bulletListContent()`) with its defaults. */
const shippedContent = (): RteContent[] => {
    const contents: RteContent[] = [];
    for (const [name, exported] of Object.entries(plugins)) {
        let value: unknown = exported;
        if (isContentFactory(name, exported)) {
            value = exported();
        }

        if (isContent(value)) {
            contents.push(value);
        }
    }

    return contents;
};

const shippedFeatureNames = (): Set<string> => {
    const names = new Set<string>();
    for (const plugin of plugins.defaultPlugins) {
        names.add(plugin.id);
    }

    for (const content of shippedContent()) {
        for (const type of [
            ...Object.keys(content.blocks ?? {}),
            ...Object.keys(content.marks ?? {}),
            ...Object.keys(content.inlines ?? {}),
        ]) {
            names.add(type);
        }
    }

    for (const declaredByCore of NAMES_DECLARED_BY_CORE) {
        names.delete(declaredByCore);
    }

    return names;
};

/** The text that can name a stored feature: a string, or a property read or destructured, since a mark is stored as a property of its text (`text.bold`). */
const storedNameOf = (
    node: ts.Node,
): ts.StringLiteral | ts.NoSubstitutionTemplateLiteral | ts.Identifier | undefined => {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
        return node;
    }

    if (ts.isPropertyAccessExpression(node) && ts.isIdentifier(node.name)) {
        return node.name;
    }

    if (ts.isShorthandPropertyAssignment(node)) {
        return node.name;
    }

    if (ts.isBindingElement(node)) {
        const property = node.propertyName ?? node.name;
        if (ts.isIdentifier(property)) {
            return property;
        }
    }

    return undefined;
};

const scanSource = (path: string, text: string, featureNames: ReadonlySet<string>): Hit[] => {
    let kind = ts.ScriptKind.TS;
    if (path.endsWith(TSX_EXTENSION)) {
        kind = ts.ScriptKind.TSX;
    }

    const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, kind);
    const hits: Hit[] = [];

    const visit = (node: ts.Node) => {
        const name = storedNameOf(node);
        if (name !== undefined && featureNames.has(name.text)) {
            const { line } = source.getLineAndCharacterOfPosition(name.getStart(source));
            hits.push({ path, line: line + 1, name: name.text });
        }

        ts.forEachChild(node, visit);
    };
    visit(source);

    return hits;
};

const scanFile = (path: string, featureNames: ReadonlySet<string>): Hit[] =>
    scanSource(path, readFileSync(join(PACKAGE_ROOT, path), 'utf8'), featureNames);

/** A layer file that compares a block type with `name` and reads a mark called `name` off a text node. */
const comparingSource = (name: string): string =>
    `export const isIt = (block: { type: string }, text: Record<string, boolean>) => block.type === '${name}' && text.${name};\n`;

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

it('keeps every shipped feature stored name out of the core layers and the codecs', () => {
    const featureNames = shippedFeatureNames();

    const hits = layerFiles().flatMap((path) => scanFile(path, featureNames));

    const hitPairs = [...new Set(hits.map(({ path, name }) => pairKey(path, name)))].sort();
    expect(hitPairs).toEqual(NAMES_WITH_OTHER_MEANINGS.map(([path, name]) => pairKey(path, name)).sort());
});

// Proves the matcher can reject, so the scan cannot pass by matching nothing
it('finds a stored name compared as a string and one read as a property', () => {
    const featureNames = shippedFeatureNames();
    const [name = ''] = featureNames;

    const hits = scanSource(EXAMPLE_LAYER_FILE, comparingSource(name), featureNames);

    expect(hits.map((hit) => hit.name)).toEqual([name, name]);
});
