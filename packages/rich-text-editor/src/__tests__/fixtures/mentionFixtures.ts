/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type RteDocument } from '../../index';
import { type MentionValue } from '../../plugins';

export const NO_USERNAME: MentionValue = { id: 'x', username: '', name: '' };
export const JANE: MentionValue = { id: 'jane', username: 'jane', name: 'Jane Doe' };

/** A document of one paragraph holding the mention. */
export const documentWithMention = (mention: MentionValue): RteDocument => ({
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ type: 'mention', ...mention }] }],
});
