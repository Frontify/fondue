/* (c) Copyright Frontify Ltd., all rights reserved. */

// Mounted by lineWrapping.ct.tsx: a component test mounts imported components, and the plugin list holds functions, which cannot travel as props.

import { RichTextEditor, RichTextRenderer, type RteDocument } from '../../../index';
import { defaultContent } from '../../../plugins';

const EMPTY_PARAGRAPH_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ text: '' }] }],
};

/** The renderer and the editor, each drawing one empty paragraph with the default plugins. */
export const LineWrappingFrame = () => (
    <>
        <div data-test-id="renderer">
            <RichTextRenderer value={EMPTY_PARAGRAPH_DOCUMENT} plugins={defaultContent} />
        </div>
        <div data-test-id="editor">
            <RichTextEditor value={EMPTY_PARAGRAPH_DOCUMENT} />
        </div>
    </>
);
