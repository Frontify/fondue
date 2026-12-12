/* (c) Copyright Frontify Ltd., all rights reserved. */

/// <reference types="vite/client" />

import { type ReadRow, type TestCaseRow, type WriteRow, readRows } from './testCases';
import { type LegacyRichTextDiagnostic } from './types';

const PROOF_CASE_PATH_PATTERN = /^\.\/(proofCases\/.+)\.json$/;

// The rule list lives outside this repository, so the ids of the proof rules are copied here.
// oxfmt-ignore
const PROOF_RULE_IDS = ['proof-hostile-inputs', 'proof-deterministic', 'proof-diagnostics-code-and-path', 'proof-round-trip', 'proof-exact-validates', 'proof-review-paths-diagnosed', 'proof-direct-json-mapping', 'proof-vocabulary-exhaustive', 'proof-rollback-legacy-editor', 'proof-editor-probe-same-line-types', 'proof-census-coverage'] as const;

export type ProofCaseFile = { rule: (typeof PROOF_RULE_IDS)[number]; description: string };

/** A proof row: `legacy` gives it a read side and `written` a write side, null for no tree; exact is left out. */
type ProofRowFile = ProofCaseFile &
    Pick<ReadRow, 'outcome' | 'document' | 'diagnostics' | 'mentions'> & {
        legacy?: Exclude<ReadRow['legacy'], null>;
        written?: WriteRow['written'];
        writeDiagnostics?: LegacyRichTextDiagnostic<string>[];
    };
export type ProofRow = { id: string } & ProofRowFile;

// The case files are this suite's own data, so a file that differs from its type fails the assertions that read it.
const PROOF_ROW_FILES = import.meta.glob<ProofRowFile>('./proofCases/rows/*/*.json', {
    eager: true,
    import: 'default',
});

/** Gives each case the id of its path and checks that its rule is one of the proof rule ids. */
export const readProofCases = <TFile extends ProofCaseFile>(
    files: Record<string, TFile>,
): ({ id: string } & TFile)[] => {
    return Object.entries(files).map(([path, file]) => {
        const id = PROOF_CASE_PATH_PATTERN.exec(path)?.[1];
        if (id === undefined) {
            throw new Error(`Proof case path ${path} does not match`);
        }

        if (!PROOF_RULE_IDS.includes(file.rule)) {
            throw new Error(`Proof case ${id}: the rule ${file.rule} is not one of the proof rule ids`);
        }

        return { id, ...file };
    });
};

export const readProofRows = (): ProofRow[] => readProofCases(PROOF_ROW_FILES);

/** The case rows and the proof rows together, for the proofs that hold for every row. */
export const readAllRows = (): (TestCaseRow | ProofRow)[] => [...readRows(), ...readProofRows()];
