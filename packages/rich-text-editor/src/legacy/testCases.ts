/* (c) Copyright Frontify Ltd., all rights reserved. */

/// <reference types="vite/client" />

import { type ConvertLegacyRichTextResult, type LegacyRichTextTree } from './types';

const CASE_PATH_PATTERN = /^\.\/testCases\/(([^/]+)\/[^/]+\/[^/]+)\.json$/;

// The rule list lives outside this repository, so its ids are copied here under the tag folder of their rows.
// oxfmt-ignore
const RULE_IDS_BY_TAG = {
    'a-read-core': ['read-value-empty', 'code-html-value', 'code-invalid-value', 'code-invalid-node', 'code-limit-exceeded', 'read-outcome-by-diagnostics', 'read-block-paragraph-quote', 'read-block-text-style', 'code-unknown-element', 'read-block-out-of-position', 'read-stray-text-leaf', 'code-reserved-type', 'read-reserved-horizontal-rule', 'read-reserved-code-block', 'code-unknown-property', 'read-own-keys-only', 'read-text-leaves-normalised', 'read-line-feed-break', 'read-emoji-text', 'read-mark-kept', 'code-excluded-marks', 'read-leaf-text-style', 'read-color-hex', 'code-color-unparsed', 'read-align-passthrough', 'read-align-unreadable', 'read-list-types', 'read-list-item-content', 'read-list-item-inline-run', 'read-list-item-empty', 'read-list-empty', 'read-check-run', 'read-check-indent', 'code-indent-jump', 'read-check-indent-unreadable', 'read-check-checked', 'read-check-item-keys', 'read-column-break-active', 'read-column-break-check-run', 'read-column-break-inactive', 'read-column-break-kept-key'],
} as const;

type RuleId = (typeof RULE_IDS_BY_TAG)[keyof typeof RULE_IDS_BY_TAG][number];
type ConvertOutcome = ConvertLegacyRichTextResult['outcome'];

/** A row file: `legacy` is the stored value it reads; an exact outcome is left out. */
type RowFile = {
    rule: RuleId;
    description: string;
    legacy: string | null | LegacyRichTextTree;
    outcome?: Exclude<ConvertOutcome, 'exact'>;
    document?: unknown[];
    diagnostics?: unknown[];
};
type TestCaseRow = { id: string } & RowFile;
type ExpectedRead = { outcome: ConvertOutcome; document: unknown; diagnostics: unknown[] };

// The case files are this suite's own data, so a file that differs from its type fails the assertions that read it.
const ROW_FILES = import.meta.glob<RowFile>('./testCases/*/*/*.json', { eager: true, import: 'default' });

/** Gives each row the id of its path and checks that its rule is one of its tag folder's rule ids. */
const readCases = (files: Record<string, RowFile>): TestCaseRow[] => {
    return Object.entries(files).map(([path, file]) => {
        const [, id = path, tag = ''] = CASE_PATH_PATTERN.exec(path) ?? [];
        const ruleIds: unknown = Reflect.get(RULE_IDS_BY_TAG, tag);
        if (!Array.isArray(ruleIds) || !ruleIds.includes(file.rule)) {
            throw new Error(`Test case ${id}: the rule ${file.rule} is not one of the ${tag} rule ids`);
        }

        return { id, ...file };
    });
};

/** The value as the host stores it: a tree as its JSON text. */
export const toStoredValue = ({ legacy }: TestCaseRow): string | null => {
    if (Array.isArray(legacy)) {
        return JSON.stringify(legacy);
    }

    return legacy;
};

/** What `convertLegacyRichText` gives for the row; a refused value has no document. */
export const toExpectedRead = ({ outcome, document, diagnostics = [] }: TestCaseRow): ExpectedRead => {
    if (outcome === 'unsupported' || outcome === 'invalid') {
        return { outcome, document: null, diagnostics };
    }

    return { outcome: outcome ?? 'exact', document: { version: 1, blocks: document }, diagnostics };
};

export const readRows = (): TestCaseRow[] => readCases(ROW_FILES);
