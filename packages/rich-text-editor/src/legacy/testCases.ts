/* (c) Copyright Frontify Ltd., all rights reserved. */

/// <reference types="vite/client" />

import {
    type ConvertLegacyRichTextResult,
    type LegacyRichTextTree,
    type MentionLookup,
    type ToLegacyPlainTextResult,
} from './types';

const CASE_PATH_PATTERN = /^\.\/testCases\/(([^/]+)\/[^/]+\/[^/]+)\.json$/;

// The rule list lives outside this repository, so its ids are copied here under the tag folder of their rows.
// oxfmt-ignore
const RULE_IDS_BY_TAG = {
    'a-read-core': ['read-value-empty', 'code-html-value', 'code-invalid-value', 'code-invalid-node', 'code-limit-exceeded', 'read-outcome-by-diagnostics', 'read-block-paragraph-quote', 'read-block-text-style', 'code-unknown-element', 'read-block-out-of-position', 'read-stray-text-leaf', 'code-reserved-type', 'read-reserved-horizontal-rule', 'read-reserved-code-block', 'code-unknown-property', 'read-own-keys-only', 'read-text-leaves-normalised', 'read-line-feed-break', 'read-emoji-text', 'read-mark-kept', 'code-excluded-marks', 'read-leaf-text-style', 'read-color-hex', 'code-color-unparsed', 'read-align-passthrough', 'read-align-unreadable', 'read-list-types', 'read-list-item-content', 'read-list-item-inline-run', 'read-list-item-empty', 'read-list-empty', 'read-check-run', 'read-check-indent', 'code-indent-jump', 'read-check-indent-unreadable', 'read-check-checked', 'read-check-item-keys', 'read-column-break-active', 'read-column-break-check-run', 'read-column-break-inactive', 'read-column-break-kept-key'],
    'b-read-inline': ['read-link-anchor', 'read-link-target', 'read-link-chosen-link', 'code-link-conflict', 'read-link-chosen-link-unreadable', 'read-link-chosen-link-falsy', 'read-link-chosen-link-address-not-string', 'code-link-unsafe', 'read-link-safe-href', 'read-link-extra-key', 'read-link-unmappable-content', 'read-link-child-element', 'read-link-line-feed', 'read-inline-other-type', 'read-button-link', 'read-button-defaults', 'code-button-style-unknown', 'read-button-kept-whole', 'read-mention-inline', 'read-mention-kind', 'read-mention-resolved', 'code-mention-unresolved', 'read-mention-value-known', 'read-mention-extra-key', 'read-mention-unusable', 'plain-text-lines', 'plain-text-inline', 'plain-text-mention', 'plain-text-value-kinds', 'plain-text-no-limits', 'plain-text-skip-non-nodes', 'read-kept-whole-unsafe-address'],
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
    /** What the host's mention lookup answers, by mention id; an id not listed is unknown. */
    mentions?: Partial<Record<string, MentionLookup>>;
    /** What `toLegacyPlainText` gives; left out when the row does not check it. */
    plainText?: ToLegacyPlainTextResult;
};
export type TestCaseRow = { id: string } & RowFile;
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
