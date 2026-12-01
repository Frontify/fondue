/* (c) Copyright Frontify Ltd., all rights reserved. */

// Mounted by textDirection.ct.tsx.

import { RichTextEditor, RichTextRenderer } from '../../index';
import { defaultPlugins } from '../../plugins';

import {
    ARABIC_ITEM_WITH_EMPTY_PARAGRAPH_DOCUMENT,
    EMPTY_ITEM_DOCUMENT,
    FRAME_WIDTH,
    LIST_DIRECTION_DOCUMENT,
    TEXT_DIRECTION_DOCUMENT,
} from './textDirectionValues';

type TextDirectionFrameProps = {
    content: 'paragraphs' | 'lists' | 'emptyItem' | 'arabicItemWithEmptyParagraph';
};

const DOCUMENTS = {
    paragraphs: TEXT_DIRECTION_DOCUMENT,
    lists: LIST_DIRECTION_DOCUMENT,
    emptyItem: EMPTY_ITEM_DOCUMENT,
    arabicItemWithEmptyParagraph: ARABIC_ITEM_WITH_EMPTY_PARAGRAPH_DOCUMENT,
};

/** The renderer and the editor, each drawn in a right-to-left host, a left-to-right one, and one that sets only CSS `direction`. */
export const TextDirectionFrame = ({ content }: TextDirectionFrameProps) => (
    <>
        <section dir="rtl" data-test-id="renderer-rtl" style={{ width: FRAME_WIDTH }}>
            <RichTextRenderer value={DOCUMENTS[content]} plugins={defaultPlugins} />
        </section>
        <section dir="ltr" data-test-id="renderer-ltr" style={{ width: FRAME_WIDTH }}>
            <RichTextRenderer value={DOCUMENTS[content]} plugins={defaultPlugins} />
        </section>
        <section data-test-id="renderer-css-rtl" style={{ width: FRAME_WIDTH, direction: 'rtl' }}>
            <RichTextRenderer value={DOCUMENTS[content]} plugins={defaultPlugins} />
        </section>
        <section dir="rtl" data-test-id="editor-rtl" style={{ width: FRAME_WIDTH }}>
            <RichTextEditor value={DOCUMENTS[content]} plugins={defaultPlugins} />
        </section>
        <section dir="ltr" data-test-id="editor-ltr" style={{ width: FRAME_WIDTH }}>
            <RichTextEditor value={DOCUMENTS[content]} plugins={defaultPlugins} />
        </section>
        <section data-test-id="editor-css-rtl" style={{ width: FRAME_WIDTH, direction: 'rtl' }}>
            <RichTextEditor value={DOCUMENTS[content]} plugins={defaultPlugins} />
        </section>
    </>
);
