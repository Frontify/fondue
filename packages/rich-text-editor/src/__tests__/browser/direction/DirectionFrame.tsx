/* (c) Copyright Frontify Ltd., all rights reserved. */

// Mounted by direction.ct.tsx: a component test mounts imported components, so the two directions share one frame.

import { ThemeProvider } from '@frontify/fondue-components';

import { RichTextEditor, RichTextRenderer, type RteDocument } from '../../../index';
import { alignPlugin, bulletListPlugin } from '../../../plugins';

import { EDITOR_WIDTH } from './directionValues';

const PLUGINS = [alignPlugin(), bulletListPlugin()];

type DirectionFrameProps = {
    value: RteDocument;
};

/** The renderer and the editor draw the same document, each in a left to right and a right to left theme, side by side. */
export const DirectionFrame = ({ value }: DirectionFrameProps) => (
    <div style={{ display: 'grid', gridTemplateColumns: `${EDITOR_WIDTH} ${EDITOR_WIDTH}`, gap: '24px' }}>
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
