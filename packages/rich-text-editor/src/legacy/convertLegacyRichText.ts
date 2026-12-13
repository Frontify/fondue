/* (c) Copyright Frontify Ltd., all rights reserved. */

import { fromLegacyTree } from './fromLegacyTree';
import { coerceLeafTexts, inspectLegacyTree } from './inspectLegacyTree';
import { readStoredValue } from './readStoredValue';
import {
    DOCUMENT_VERSION,
    type ConvertLegacyRichTextOptions,
    type ConvertLegacyRichTextResult,
    type LegacyRichTextNormalizedDiagnostic,
    type LegacyRichTextPath,
    type LegacyRichTextReaderCode,
    type LegacyRichTextReaderDiagnostic,
    type RteDocument,
} from './types';

type RefusedResult = Extract<ConvertLegacyRichTextResult, { document: null }>;
type Refusal = {
    [TResult in RefusedResult as TResult['outcome']]: {
        outcome: TResult['outcome'];
        code: TResult['diagnostics'][number]['code'];
    };
}[RefusedResult['outcome']];

type ReaderOutcome = 'normalized' | 'requires-review';

const DOCUMENT_PATH: LegacyRichTextPath = [];

// The one place that decides whether a reported code leaves the document editable as it is or needs a person to look.
const OUTCOME_BY_CODE: Record<LegacyRichTextReaderCode, ReaderOutcome> = {
    'unknown-property': 'requires-review',
    'indent-jump': 'normalized',
    'link-unsafe': 'normalized',
    'link-conflict': 'normalized',
    'button-style-unknown': 'normalized',
    'mention-unresolved': 'normalized',
    'excluded-marks': 'normalized',
    'color-unparsed': 'normalized',
    'unknown-element': 'normalized',
    'column-break-moved': 'normalized',
    'list-empty': 'normalized',
    'text-coerced': 'normalized',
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
        case 'invalid-node':
            return refuse({ outcome: 'invalid', code: 'invalid-node' }, inspection.path);
        case 'valid':
            break;
    }

    const tree = coerceLeafTexts(inspection.tree, inspection.coercedTextPaths);
    const mapping = fromLegacyTree(tree, { resolveMention: options.resolveMention });
    switch (mapping.status) {
        case 'limit-exceeded':
            return refuse({ outcome: 'unsupported', code: 'limit-exceeded' }, DOCUMENT_PATH);
        case 'reserved-type':
            return refuse({ outcome: 'unsupported', code: 'reserved-type' }, mapping.path);
        case 'mapped':
            break;
    }

    const coercedDiagnostics: LegacyRichTextNormalizedDiagnostic[] = inspection.coercedTextPaths.map((path) => ({
        code: 'text-coerced',
        path,
    }));
    const { blocks } = mapping;
    const diagnostics = [...coercedDiagnostics, ...mapping.diagnostics];
    const [firstDiagnostic, ...otherDiagnostics] = diagnostics;
    if (firstDiagnostic === undefined) {
        // No diagnostic means every block and mark written is one the closed document declares.
        return { outcome: 'exact', document: { version: DOCUMENT_VERSION, blocks } as RteDocument, diagnostics: [] };
    }

    // Elements the reader still keeps whole are typed as the closed document until a later change maps them.
    if (isNormalizedDiagnostic(firstDiagnostic) && otherDiagnostics.every(isNormalizedDiagnostic)) {
        return {
            outcome: 'normalized',
            document: { version: DOCUMENT_VERSION, blocks } as RteDocument,
            diagnostics: [firstDiagnostic, ...otherDiagnostics],
        };
    }

    return {
        outcome: 'requires-review',
        document: { version: DOCUMENT_VERSION, blocks },
        diagnostics: [firstDiagnostic, ...otherDiagnostics],
    };
};
