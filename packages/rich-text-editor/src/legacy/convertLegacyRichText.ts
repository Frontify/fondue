/* (c) Copyright Frontify Ltd., all rights reserved. */

import { DEFAULT_COLUMNS } from './columnBreaks';
import { fromLegacyTree } from './fromLegacyTree';
import {
    type LegacyTreeRepair,
    createOriginalPathReader,
    inspectLegacyTree,
    repairLegacyTree,
} from './inspectLegacyTree';
import { readStoredValue } from './readStoredValue';
import {
    DOCUMENT_VERSION,
    type ConvertLegacyRichTextOptions,
    type ConvertLegacyRichTextResult,
    type LegacyRichTextNormalizedCode,
    type LegacyRichTextNormalizedDiagnostic,
    type LegacyRichTextPath,
    type LegacyRichTextReaderDiagnostic,
    type LegacyRichTextReviewCode,
    type RteDocument,
} from './types';

type RefusedResult = Extract<ConvertLegacyRichTextResult, { document: null }>;
type Refusal = {
    [TResult in RefusedResult as TResult['outcome']]: {
        outcome: TResult['outcome'];
        code: TResult['diagnostics'][number]['code'];
    };
}[RefusedResult['outcome']];

const DOCUMENT_PATH: LegacyRichTextPath = [];

// The one place that decides whether a reported code leaves the document editable as it is or needs a person to look.
const OUTCOME_BY_CODE: { [Code in LegacyRichTextReviewCode]: 'requires-review' } & {
    [Code in LegacyRichTextNormalizedCode]: 'normalized';
} = {
    'list-item-style': 'requires-review',
    'indent-jump': 'normalized',
    'link-unsafe': 'normalized',
    'link-conflict': 'normalized',
    'button-style-unknown': 'normalized',
    'button-line-break': 'normalized',
    'button-repeated': 'normalized',
    'link-merged': 'normalized',
    'link-empty': 'normalized',
    'mention-unresolved': 'normalized',
    'excluded-marks': 'normalized',
    'color-unparsed': 'normalized',
    'unknown-element': 'normalized',
    'check-item-flattened': 'normalized',
    'heading-in-item': 'normalized',
    'column-break-moved': 'normalized',
    'list-empty': 'normalized',
    'text-coerced': 'normalized',
    'unknown-property': 'normalized',
    'property-dropped': 'normalized',
    'paragraph-type': 'normalized',
    'type-missing': 'normalized',
    'node-dropped': 'normalized',
};

const readRepairCode = (repair: LegacyTreeRepair): LegacyRichTextNormalizedCode => {
    switch (repair.kind) {
        case 'text':
            return 'text-coerced';
        case 'type':
            return 'type-missing';
        case 'drop':
            return 'node-dropped';
    }
};

const isNormalizedDiagnostic = (
    diagnostic: LegacyRichTextReaderDiagnostic,
): diagnostic is LegacyRichTextNormalizedDiagnostic => {
    return OUTCOME_BY_CODE[diagnostic.code] === 'normalized';
};

const refuse = (refusal: Refusal, path: LegacyRichTextPath): RefusedResult => {
    switch (refusal.outcome) {
        case 'unsupported':
            return { outcome: 'unsupported', document: null, diagnostics: [{ code: refusal.code, path }] };
        case 'invalid':
            return { outcome: 'invalid', document: null, diagnostics: [{ code: refusal.code, path }] };
    }
};

/**
 * Converts a stored legacy rich text value to a document of the new format, or says why it cannot.
 * It never throws and gives the same result for the same input.
 *
 * @example
 * const result = convertLegacyRichText(storedValue);
 * if (result.outcome === 'exact') {
 *     save(result.document);
 * }
 */
export const convertLegacyRichText = (
    value: string | null | undefined,
    options: ConvertLegacyRichTextOptions = {},
): ConvertLegacyRichTextResult => {
    const stored = readStoredValue(value);

    switch (stored.kind) {
        case 'empty':
            return { outcome: 'exact', document: { version: DOCUMENT_VERSION, blocks: [] }, diagnostics: [] };
        case 'oversized':
            return refuse({ outcome: 'unsupported', code: 'limit-exceeded' }, DOCUMENT_PATH);
        case 'html':
            return refuse({ outcome: 'unsupported', code: 'html-value' }, DOCUMENT_PATH);
        case 'invalid':
            return refuse({ outcome: 'invalid', code: 'invalid-value' }, DOCUMENT_PATH);
        case 'legacyTree':
            break;
    }

    const inspection = inspectLegacyTree(stored.tree, 0);
    switch (inspection.status) {
        case 'limit-exceeded':
            return refuse({ outcome: 'unsupported', code: 'limit-exceeded' }, DOCUMENT_PATH);
        case 'valid':
            break;
    }

    const tree = repairLegacyTree(inspection.tree, inspection.repairs);
    const { columns = DEFAULT_COLUMNS, resolveMention } = options;
    const mapping = fromLegacyTree(tree, { resolveMention, columns });
    switch (mapping.status) {
        case 'limit-exceeded':
            return refuse({ outcome: 'unsupported', code: 'limit-exceeded' }, DOCUMENT_PATH);
        case 'mapped':
            break;
    }

    const repairDiagnostics: LegacyRichTextNormalizedDiagnostic[] = inspection.repairs.map((repair) => ({
        code: readRepairCode(repair),
        path: repair.path,
    }));
    const { blocks } = mapping;
    // The mapping saw the tree without the dropped members, so its paths shift; each diagnostic reports the path in the stored tree.
    const readOriginalPath = createOriginalPathReader(inspection.repairs);
    const mappingDiagnostics = mapping.diagnostics.map((diagnostic) => ({
        code: diagnostic.code,
        path: readOriginalPath(diagnostic.path),
    }));
    const diagnostics = [...repairDiagnostics, ...mappingDiagnostics];
    const [firstDiagnostic, ...otherDiagnostics] = diagnostics;
    // The document has the closed format's shape; undeclared keys the reader kept ride along so the writer can write them back, and the editor keeps them.
    const closedDocument = { version: DOCUMENT_VERSION, blocks } as RteDocument;
    if (firstDiagnostic === undefined) {
        return { outcome: 'exact', document: closedDocument, diagnostics: [] };
    }

    if (isNormalizedDiagnostic(firstDiagnostic) && otherDiagnostics.every(isNormalizedDiagnostic)) {
        return {
            outcome: 'normalized',
            document: closedDocument,
            diagnostics: [firstDiagnostic, ...otherDiagnostics],
        };
    }

    return {
        outcome: 'requires-review',
        document: { version: DOCUMENT_VERSION, blocks },
        diagnostics: [firstDiagnostic, ...otherDiagnostics],
    };
};
