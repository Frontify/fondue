/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type ReactNode, useState } from 'react';

import { type RteDocument } from '../../../index';
import { EditorWithMentions } from '../editorWithMentions';

import { OUTSIDE_FIELD_LABEL } from './outsideFieldLabel';

const START_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ text: 'word' }] }],
};

/** The editor with mentions, a field outside it, and its stored document in an `<output>`. */
export const FocusAfterCloseFrame = (): ReactNode => {
    const [value, setValue] = useState<RteDocument>(START_DOCUMENT);

    return (
        <>
            <EditorWithMentions value={value} onChange={setValue} />
            <input aria-label={OUTSIDE_FIELD_LABEL} />
            <output>{JSON.stringify(value)}</output>
        </>
    );
};
