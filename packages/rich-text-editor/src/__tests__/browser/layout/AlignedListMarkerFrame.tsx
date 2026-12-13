/* (c) Copyright Frontify Ltd., all rights reserved. */

// Mounted by alignedListMarker.ct.tsx: a component test mounts imported components, so the four surfaces share one frame.

import { ThemeProvider } from '@frontify/fondue-components';

import { RichTextEditor, RichTextRenderer, type RteDocument } from '../../../index';
import { alignPlugin, bulletListPlugin, numberedListPlugin } from '../../../plugins';

import { FIELD_WIDTH } from './alignedListMarkerValues';

const PLUGINS = [alignPlugin(), bulletListPlugin(), numberedListPlugin()];

type AlignedListMarkerFrameProps = {
    value: RteDocument;
};

/** The renderer and the editor draw the same document, each in a left to right and a right to left theme, one under the other. */
export const AlignedListMarkerFrame = ({ value }: AlignedListMarkerFrameProps) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', width: FIELD_WIDTH }}>
        <div data-test-id="renderer-ltr">
            <ThemeProvider dir="ltr">
                <RichTextRenderer value={value} plugins={PLUGINS} />
            </ThemeProvider>
        </div>
        <div data-test-id="renderer-rtl">
            <ThemeProvider dir="rtl">
                <RichTextRenderer value={value} plugins={PLUGINS} />
            </ThemeProvider>
        </div>
        <div data-test-id="editor-ltr">
            <ThemeProvider dir="ltr">
                <RichTextEditor value={value} plugins={PLUGINS} toolbarPlacement="top" />
            </ThemeProvider>
        </div>
        <div data-test-id="editor-rtl">
            <ThemeProvider dir="rtl">
                <RichTextEditor value={value} plugins={PLUGINS} toolbarPlacement="top" />
            </ThemeProvider>
        </div>
    </div>
);
