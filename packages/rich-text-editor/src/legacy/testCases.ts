/* (c) Copyright Frontify Ltd., all rights reserved. */

/// <reference types="vite/client" />

import {
    type ConvertLegacyRichTextResult,
    type LegacyRichTextDiagnostic,
    type LegacyRichTextTree,
    type MentionLookup,
    type ResolveMention,
    type ToLegacyPlainTextResult,
} from './types';

const UNRESOLVED_MENTION: MentionLookup = { status: 'unresolved' };
const CASE_PATH_PATTERN = /^\.\/testCases\/(([^/]+)\/[^/]+\/[^/]+)\.json$/;

// The rule list lives outside this repository, so its ids are copied here under the tag folder of their rows.
// oxfmt-ignore
const RULE_IDS_BY_TAG = {
    'a-read-core': ['read-value-empty', 'code-html-value', 'code-invalid-value', 'code-invalid-node', 'code-limit-exceeded', 'read-outcome-by-diagnostics', 'read-block-paragraph-quote', 'read-block-text-style', 'code-unknown-element', 'read-block-out-of-position', 'read-stray-text-leaf', 'code-reserved-type', 'read-reserved-horizontal-rule', 'read-reserved-code-block', 'code-unknown-property', 'read-own-keys-only', 'read-text-leaves-normalised', 'read-line-feed-break', 'read-emoji-text', 'read-mark-kept', 'code-excluded-marks', 'read-leaf-text-style', 'read-color-hex', 'code-color-unparsed', 'read-align-passthrough', 'read-align-unreadable', 'read-list-types', 'read-list-item-content', 'read-list-item-inline-run', 'read-list-item-empty', 'read-list-empty', 'read-check-run', 'read-check-indent', 'code-indent-jump', 'read-check-indent-unreadable', 'read-check-checked', 'read-check-item-keys', 'read-column-break-active', 'read-column-break-check-run', 'read-column-break-inactive', 'read-column-break-kept-key'],
    'b-read-inline': ['read-link-anchor', 'read-link-target', 'read-link-chosen-link', 'code-link-conflict', 'read-link-chosen-link-unreadable', 'read-link-chosen-link-falsy', 'read-link-chosen-link-address-not-string', 'code-link-unsafe', 'read-link-safe-href', 'read-link-extra-key', 'read-link-unmappable-content', 'read-link-child-element', 'read-link-line-feed', 'read-inline-other-type', 'read-button-link', 'read-button-defaults', 'code-button-style-unknown', 'read-button-kept-whole', 'read-mention-inline', 'read-mention-kind', 'read-mention-resolved', 'code-mention-unresolved', 'read-mention-value-known', 'read-mention-extra-key', 'read-mention-unusable', 'plain-text-lines', 'plain-text-inline', 'plain-text-mention', 'plain-text-value-kinds', 'plain-text-no-limits', 'plain-text-skip-non-nodes', 'read-kept-whole-unsafe-address'],
    'c-write': ['code-lost-document', 'write-outcome', 'write-one-diagnostic-per-path', 'code-lost-block', 'code-lost-inline', 'code-lost-mark', 'code-lost-property', 'code-lost-alignment', 'write-child-not-node', 'write-block-paragraph-quote', 'write-text-style', 'write-lost-block-horizontal-rule', 'write-lost-block-code-block', 'write-unknown-whole', 'write-unknown-closest', 'write-empty-leaf-padding', 'write-marks', 'write-color', 'write-break', 'write-leaves-normalised', 'write-link', 'write-link-whole-target', 'write-link-run', 'write-link-closest', 'write-mention', 'write-mention-closest', 'write-list', 'write-list-item-quote-or-style', 'write-list-closest', 'write-check-flatten', 'write-check-indent', 'write-check-checked', 'write-check-adjacent', 'write-check-closest', 'write-check-paragraph-key', 'write-column-break', 'write-column-break-inactive', 'write-column-break-orphan', 'write-column-break-check-list', 'write-break-node-keys', 'write-column-break-kept-inactive', 'write-align-passthrough', 'write-undeclared-keys', 'write-unsafe-address', 'write-limit-exceeded'],
    'd-proof': ['proof-hostile-inputs', 'proof-deterministic', 'proof-diagnostics-code-and-path', 'proof-round-trip', 'proof-exact-validates', 'proof-review-paths-diagnosed', 'proof-direct-json-mapping', 'proof-vocabulary-exhaustive', 'proof-census-coverage'],
} as const;

type RuleId = (typeof RULE_IDS_BY_TAG)[keyof typeof RULE_IDS_BY_TAG][number];
type ConvertOutcome = ConvertLegacyRichTextResult['outcome'];

/** What the reader gives for the stored legacy value; an exact outcome is left out. */
type ReadSide = {
    legacy: string | null | LegacyRichTextTree;
    outcome?: Exclude<ConvertOutcome, 'exact'>;
    document?: unknown[];
    diagnostics?: unknown[];
    /** What the host's mention lookup answers, by mention id; an id not listed is unresolved. */
    mentions?: Partial<Record<string, MentionLookup>>;
    /** What `toLegacyPlainText` gives; left out when the row does not check it. */
    plainText?: ToLegacyPlainTextResult;
};
/** What the writer gives for `storedDocument`, or else for `document`; `written` is null for no tree. */
type WriteSide = {
    document?: unknown[];
    storedDocument?: unknown;
    written: unknown[] | null;
    /** Left out unless a tree with diagnostics stays exact, because none of them names a loss of what legacy can hold. */
    writeOutcome?: 'exact';
    writeDiagnostics?: LegacyRichTextDiagnostic<string>[];
};
type RowFile = {
    rule: RuleId;
    description: string;
    /** The column count the row reads and writes with; the default when left out. */
    columns?: number;
} & (ReadSide | WriteSide | (ReadSide & WriteSide));
export type TestCaseRow = { id: string } & RowFile;
export type ReadRow = TestCaseRow & ReadSide;
export type WriteRow = TestCaseRow & WriteSide;
type ExpectedRead = { outcome: ConvertOutcome; document: unknown; diagnostics: unknown[] };
type ExpectedWrite =
    | { outcome: 'exact' | 'lossy'; value: unknown[]; diagnostics: unknown[] }
    | { outcome: 'not-reversible'; diagnostics: unknown[] };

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
export const toStoredValue = ({ legacy }: Pick<ReadRow, 'legacy'>): string | null => {
    if (Array.isArray(legacy)) {
        return JSON.stringify(legacy);
    }

    return legacy;
};

/** What `convertLegacyRichText` gives for the row's read side; a refused value has no document. */
export const toExpectedRead = (row: Pick<ReadRow, 'outcome' | 'document' | 'diagnostics'>): ExpectedRead => {
    const { outcome, document, diagnostics = [] } = row;
    if (outcome === 'unsupported' || outcome === 'invalid') {
        return { outcome, document: null, diagnostics };
    }

    return { outcome: outcome ?? 'exact', document: { version: 1, blocks: document }, diagnostics };
};

/** What the writer gives for a write side: no tree for a null tree; diagnostics make it lossy unless the row says exact. */
export const toExpectedWrite = (
    row: Pick<WriteRow, 'written' | 'writeOutcome' | 'writeDiagnostics'>,
): ExpectedWrite => {
    const { written, writeOutcome, writeDiagnostics: diagnostics = [] } = row;
    if (written === null) {
        return { outcome: 'not-reversible', diagnostics };
    }

    if (writeOutcome !== 'exact' && diagnostics.length > 0) {
        return { outcome: 'lossy', value: written, diagnostics };
    }

    return { outcome: 'exact', value: written, diagnostics };
};

/** Answers the row's mention lookup by mention id; an id not listed is unresolved. */
export const toResolveMention = ({ mentions }: Pick<ReadRow, 'mentions'>): ResolveMention | undefined => {
    if (mentions === undefined) {
        return undefined;
    }

    return (_kind, id) => mentions[id] ?? UNRESOLVED_MENTION;
};

export const readRows = (): TestCaseRow[] => readCases(ROW_FILES);
