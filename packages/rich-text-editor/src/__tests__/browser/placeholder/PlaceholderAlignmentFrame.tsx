/* (c) Copyright Frontify Ltd., all rights reserved. */

// Mounted by placeholderAlignment.ct.tsx.

import { type CSSProperties } from 'react';

import { RichTextEditor, type RteDocument } from '../../../index';
import { defaultPlugins } from '../../../plugins';

import {
    type Direction,
    FRAME_BACKGROUND,
    FRAME_WIDTH,
    type HostTextAlign,
    PLACEHOLDER_TEXT,
} from './placeholderAlignmentValues';

type PlaceholderAlignmentFrameProps = {
    value: RteDocument;
    direction: Direction;
    hostTextAlign?: HostTextAlign;
    hostTextIndent?: CSSProperties['textIndent'];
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
            style={{
                width: FRAME_WIDTH,
                textAlign: hostTextAlign,
                textIndent: hostTextIndent,
                background: FRAME_BACKGROUND,
            }}
            data-test-id="with-placeholder"
        >
            <RichTextEditor value={value} plugins={defaultPlugins} placeholder={PLACEHOLDER_TEXT} showEditor={false} />
        </section>
        <section
            dir={direction}
            style={{
                width: FRAME_WIDTH,
                textAlign: hostTextAlign,
                textIndent: hostTextIndent,
                background: FRAME_BACKGROUND,
            }}
            data-test-id="without-placeholder"
        >
            <RichTextEditor value={value} plugins={defaultPlugins} showEditor={false} />
        </section>
    </>
);
