/* (c) Copyright Frontify Ltd., all rights reserved. */

// Mounted by typeAhead.ct.tsx.

import { RichTextEditor, type RteDocument } from '../../../index';
import { linkPlugin } from '../../../plugins';

import { HOST_FIELD_LABEL, TEXT } from './typeAheadValues';

const PLUGINS = [linkPlugin()];

const DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ text: TEXT }] }],
};

export const TypeAheadFrame = () => (
    <>
        <RichTextEditor value={DOCUMENT} plugins={PLUGINS} />
        <input aria-label={HOST_FIELD_LABEL} />
    </>
);
