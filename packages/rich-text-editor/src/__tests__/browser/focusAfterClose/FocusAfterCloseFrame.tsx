/* (c) Copyright Frontify Ltd., all rights reserved. */

// Mounted by focusAfterClose.ct.tsx: the editor with mentions, and its document written out beside it.

import { type ReactNode, useState } from 'react';

import { type RteDocument } from '../../../index';
import { EditorWithMentions } from '../editorWithMentions';

const START_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ text: 'word' }] }],
};

/** The accessible name of the field outside the editor. */
const ELSEWHERE_LABEL = 'Elsewhere';

/** The editor holding one paragraph, `word`, with its stored document in an `<output>`, and a field outside the editor. */
export const FocusAfterCloseFrame = (): ReactNode => {
    const [value, setValue] = useState<RteDocument>(START_DOCUMENT);

    return (
        <>
            <EditorWithMentions value={value} onChange={setValue} />
            <input aria-label={ELSEWHERE_LABEL} />
            <output>{JSON.stringify(value)}</output>
        </>
    );
};
