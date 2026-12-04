/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type RteDocument } from '../../../index';

import { ARABIC } from './textDirectionValues';

// Shared by the fixture and the tests. Apart from the fixture component, because a component
// test cannot import plain values from the file holding the components it mounts.

/** The text of the one paragraph in each document: digits only, so it has no direction of its own and follows the host's. */
const PARAGRAPH_TEXT = '123';

/** How wide each editor is, so the aligned text sits far from the opposite edge. */
export const EDITOR_WIDTH = '400px';

/** One paragraph, stored with the logical end alignment. */
export const END_ALIGNED_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'paragraph', align: 'end', children: [{ text: PARAGRAPH_TEXT }] }],
};

/** The same paragraph, stored with the start alignment. */
export const START_ALIGNED_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'paragraph', align: 'start', children: [{ text: PARAGRAPH_TEXT }] }],
};

/** The same paragraph, stored with the physical right alignment. */
export const RIGHT_ALIGNED_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'paragraph', align: 'right', children: [{ text: PARAGRAPH_TEXT }] }],
};

/** One Arabic paragraph, stored with no alignment. */
export const ARABIC_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ text: ARABIC }] }],
};
