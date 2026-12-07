/* (c) Copyright Frontify Ltd., all rights reserved. */

// Mounted by placeholderAlignment.ct.tsx.

import { RichTextEditor, type RteDocument } from '../../../index';
import { defaultPlugins } from '../../../plugins';

import { FRAME_BACKGROUND, FRAME_WIDTH, type HostTextAlign, PLACEHOLDER_TEXT } from './placeholderAlignmentValues';

type PlaceholderAlignmentFrameProps = {
    value: RteDocument;
    direction: 'ltr' | 'rtl';
    hostTextAlign?: HostTextAlign;
    hostTextIndent?: string;
};

/** The same document in a host, once with a placeholder and once without, so the caret of the two can be compared. No toolbar: its controls paint into the block's screenshot. */
export const PlaceholderAlignmentFrame = ({
    value,
    direction,
    hostTextAlign,
    hostTextIndent,
}: PlaceholderAlignmentFrameProps) => (
    <>
        <section
            dir={direction}
            data-test-id="with-placeholder"
            style={{
                width: FRAME_WIDTH,
                textAlign: hostTextAlign,
                textIndent: hostTextIndent,
                background: FRAME_BACKGROUND,
            }}
        >
            <RichTextEditor value={value} plugins={defaultPlugins} placeholder={PLACEHOLDER_TEXT} showEditor={false} />
        </section>
        <section
            dir={direction}
            data-test-id="without-placeholder"
            style={{
                width: FRAME_WIDTH,
                textAlign: hostTextAlign,
                textIndent: hostTextIndent,
                background: FRAME_BACKGROUND,
            }}
        >
            <RichTextEditor value={value} plugins={defaultPlugins} showEditor={false} />
        </section>
    </>
);
