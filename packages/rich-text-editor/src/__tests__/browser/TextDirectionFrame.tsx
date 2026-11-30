/* (c) Copyright Frontify Ltd., all rights reserved. */

// Mounted by textDirection.ct.tsx.

import { RichTextEditor, RichTextRenderer } from '../../index';
import { defaultPlugins } from '../../plugins';

import { FRAME_WIDTH, LIST_DIRECTION_DOCUMENT, TEXT_DIRECTION_DOCUMENT } from './textDirectionValues';

type TextDirectionFrameProps = {
    content: 'paragraphs' | 'lists';
};

const DOCUMENTS = {
    paragraphs: TEXT_DIRECTION_DOCUMENT,
    lists: LIST_DIRECTION_DOCUMENT,
};

/** The renderer and the editor, each drawn in a right-to-left host and in a left-to-right one. */
export const TextDirectionFrame = ({ content }: TextDirectionFrameProps) => (
    <>
        <section dir="rtl" data-test-id="renderer-rtl" style={{ width: FRAME_WIDTH }}>
            <RichTextRenderer value={DOCUMENTS[content]} plugins={defaultPlugins} />
        </section>
        <section dir="ltr" data-test-id="renderer-ltr" style={{ width: FRAME_WIDTH }}>
            <RichTextRenderer value={DOCUMENTS[content]} plugins={defaultPlugins} />
        </section>
        <section dir="rtl" data-test-id="editor-rtl" style={{ width: FRAME_WIDTH }}>
            <RichTextEditor value={DOCUMENTS[content]} plugins={defaultPlugins} />
        </section>
        <section dir="ltr" data-test-id="editor-ltr" style={{ width: FRAME_WIDTH }}>
            <RichTextEditor value={DOCUMENTS[content]} plugins={defaultPlugins} />
        </section>
    </>
);
