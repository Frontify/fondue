/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type RteDocument } from '../../../index';

// Shared by the fixture and the tests. Apart from the fixture component, because a component
// test cannot import plain values from the file holding the components it mounts.

export const DOCUMENT_OUTPUT_TEST_ID = 'select-all-document';

export const OLD_TITLE = 'Old title';
export const BODY = 'Body';
export const TYPED_TEXT = 'New';
export const PASTED_TEXT = 'Pasted';

/** One centred heading: the whole document is a single text block. */
export const CENTRED_HEADING_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'textStyle', style: 'heading1', align: 'center', children: [{ text: OLD_TITLE }] }],
};

/** One centred paragraph. */
export const CENTRED_PARAGRAPH_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'paragraph', align: 'center', children: [{ text: OLD_TITLE }] }],
};

/** What emptying the centred heading leaves: the editor reports an empty block without a text child. */
export const EMPTY_HEADING_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'textStyle', style: 'heading1', align: 'center', children: [] }],
};

/** The centred heading with a paragraph after it. */
export const HEADING_AND_PARAGRAPH_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [
        { type: 'textStyle', style: 'heading1', align: 'center', children: [{ text: OLD_TITLE }] },
        { type: 'paragraph', children: [{ text: BODY }] },
    ],
};
