/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type RteDocument } from '../../../index';

// Shared by the fixture and the tests. Apart from the fixture component, because a component
// test cannot import plain values from the file holding the components it mounts.

export const DOCUMENT_OUTPUT_TEST_ID = 'select-all-document';

export const OLD_TITLE = 'Old title';
export const BODY = 'Body';
export const TYPED_TEXT = 'New';
export const PASTED_TEXT = 'Pasted';
export const PASTED_HEADING_HTML = `<h1>${PASTED_TEXT}</h1>`;
export const PASTED_CENTRED_PARAGRAPH_HTML = `<p style="text-align: center">${PASTED_TEXT}</p>`;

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

/** One plain paragraph. */
export const PLAIN_PARAGRAPH_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ text: OLD_TITLE }] }],
};

/** What pasting a first level heading over the plain paragraph leaves. */
export const PASTED_HEADING_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'textStyle', style: 'heading1', children: [{ text: PASTED_TEXT }] }],
};

/** What pasting a centred paragraph over the centred heading leaves. */
export const PASTED_CENTRED_PARAGRAPH_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'paragraph', align: 'center', children: [{ text: PASTED_TEXT }] }],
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

/** The centred paragraph after the toolbar's left alignment is chosen. */
export const ALIGNED_LEFT_PARAGRAPH_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'paragraph', align: 'left', children: [{ text: OLD_TITLE }] }],
};

export const headingDocumentWithText = (text: string): RteDocument => ({
    version: 1,
    blocks: [{ type: 'textStyle', style: 'heading1', align: 'center', children: [{ text }] }],
});

export const paragraphDocumentWithText = (text: string): RteDocument => ({
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ text }] }],
});
