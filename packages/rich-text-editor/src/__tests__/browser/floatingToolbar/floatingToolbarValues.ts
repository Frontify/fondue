/* (c) Copyright Frontify Ltd., all rights reserved. */

// Kept out of the frame file because a component test replaces any import from a component file with a reference.

import { type RteDocument } from '../../../index';

/** The text the tests select in the frame's one paragraph. */
export const SELECTED_TEXT = 'Select some words here';

export const START_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ text: SELECTED_TEXT }] }],
};
