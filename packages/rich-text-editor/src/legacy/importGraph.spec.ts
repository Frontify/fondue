/* (c) Copyright Frontify Ltd., all rights reserved. */

import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

const FOLDER = import.meta.dirname;
const SPEC_SUFFIX = '.spec.ts';
const IMPORT_SPECIFIER_PATTERN = /\bfrom\s+'([^']+)'|\bimport\s*\(\s*'([^']+)'\s*\)|\brequire\s*\(\s*'([^']+)'\s*\)/g;
const RELATIVE_PREFIX = './';
/** Each package enters through one adapter file, so its types stay out of the rest of the converter. */
const PACKAGE_OWNERS = [
    { specifier: '#/documentFormat', file: 'types.ts' },
    { specifier: '#/core/model', file: 'types.ts' },
    { specifier: '@ctrl/tinycolor', file: 'color.ts' },
    { specifier: 'entities', file: 'link.ts' },
    { specifier: '#/core', file: 'withLegacyRichTextLimits.ts' },
    { specifier: '#/plugins/CheckList/CheckList', file: 'withLegacyRichTextLimits.ts' },
    { specifier: '#/plugins/List/List', file: 'withLegacyRichTextLimits.ts' },
];

const readImportSpecifiers = (source: string): string[] => {
    return [...source.matchAll(IMPORT_SPECIFIER_PATTERN)].map((match) => match[1] ?? match[2] ?? match[3]!);
};

const isAllowedSpecifier = (specifier: string, file: string): boolean => {
    if (specifier.startsWith(RELATIVE_PREFIX)) {
        return true;
    }

    return PACKAGE_OWNERS.some((owner) => owner.specifier === specifier && owner.file === file);
};

describe('legacyRichText imports', () => {
    const sourceFiles = readdirSync(FOLDER).filter((file) => file.endsWith('.ts') && !file.endsWith(SPEC_SUFFIX));

    it('should find the converter source files', () => {
        expect(sourceFiles).toContain('convertLegacyRichText.ts');
    });

    it.each(sourceFiles)('should import only relative paths and the packages it owns in %s', (file) => {
        const specifiers = readImportSpecifiers(readFileSync(join(FOLDER, file), 'utf8'));

        expect(specifiers.filter((specifier) => !isAllowedSpecifier(specifier, file))).toEqual([]);
    });
});
