/* (c) Copyright Frontify Ltd., all rights reserved. */

// Mounted by checkBoxAlignment.ct.tsx.

import { renderToStaticMarkup } from 'react-dom/server';

import { RichTextEditor, RichTextRenderer, type RteDocument } from '../../../index';
import { defaultPlugins } from '../../../plugins';

import { type Direction, FRAME_WIDTH } from './checkBoxAlignmentValues';

type CheckBoxAlignmentFrameProps = {
    value: RteDocument;
    direction: Direction;
};

/** The same document in a host, once in the editor and once in the renderer. No toolbar: its controls are not part of the item. */
export const CheckBoxAlignmentFrame = ({ value, direction }: CheckBoxAlignmentFrameProps) => (
    <>
        <section dir={direction} style={{ width: FRAME_WIDTH }} data-test-id="editor">
            <RichTextEditor value={value} plugins={defaultPlugins} showEditor={false} />
        </section>
        <section dir={direction} style={{ width: FRAME_WIDTH }} data-test-id="renderer">
            <RichTextRenderer value={value} plugins={defaultPlugins} />
        </section>
        <section dir={direction} style={{ width: FRAME_WIDTH }} data-test-id="server">
            <div
                // oxlint-disable-next-line @eslint-react/dom-no-dangerously-set-innerhtml -- the markup is React's own server render, which the test measures as served
                dangerouslySetInnerHTML={{
                    __html: renderToStaticMarkup(<RichTextRenderer value={value} plugins={defaultPlugins} />),
                }}
            />
        </section>
    </>
);
