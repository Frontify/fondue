/* (c) Copyright Frontify Ltd., all rights reserved. */

// Mounted by selectAll.ct.tsx.

import { useState } from 'react';

import { RichTextEditor, type RteDocument } from '../../../index';

import { DOCUMENT_OUTPUT_TEST_ID } from './selectAllValues';

type SelectAllFrameProps = {
    initialDocument: RteDocument;
};

/** The editor with the default plugins, and the document it last reported as JSON. */
export const SelectAllFrame = ({ initialDocument }: SelectAllFrameProps) => {
    const [document, setDocument] = useState<RteDocument>(initialDocument);

    return (
        <>
            <RichTextEditor value={document} onChange={setDocument} />
            <output data-test-id={DOCUMENT_OUTPUT_TEST_ID}>{JSON.stringify(document)}</output>
        </>
    );
};
