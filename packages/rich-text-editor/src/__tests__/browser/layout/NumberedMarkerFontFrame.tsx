/* (c) Copyright Frontify Ltd., all rights reserved. */

// Mounted by numberedMarkerFont.ct.tsx: a component test mounts imported components, and the plugin list holds functions, which cannot travel as props.

import { ThemeProvider } from '@frontify/fondue-components';
import { type CSSProperties } from 'react';

import { RichTextEditor, RichTextRenderer, type RteDocument } from '../../../index';
import { alignPlugin, numberedListPlugin, textStylePlugin } from '../../../plugins';

const PLUGINS = [alignPlugin(), numberedListPlugin(), textStylePlugin()];

const NUMBERED_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [
        {
            type: 'numberedList',
            children: [
                { type: 'listItem', children: [{ type: 'paragraph', children: [{ text: 'Start item' }] }] },
                {
                    type: 'listItem',
                    children: [{ type: 'paragraph', align: 'center', children: [{ text: 'Centred item' }] }],
                },
            ],
        },
    ],
};

// `CSSProperties` has no custom property names, so the object is cast.
/** A host's body face, set through the variables a text style reads. */
const HOST_BODY_FACE = {
    '--rte-body-font-family': 'Georgia, serif',
    '--rte-body-font-weight': '700',
    '--rte-body-font-style': 'italic',
} as CSSProperties;

type NumberedMarkerFontFrameProps = {
    hostFace: boolean;
};

/** The renderer and the editor draw a numbered list with a start item and a centred item, with or without a host's body face. */
export const NumberedMarkerFontFrame = ({ hostFace }: NumberedMarkerFontFrameProps) => {
    let style: CSSProperties | undefined;
    if (hostFace) {
        style = HOST_BODY_FACE;
    }

    return (
        <ThemeProvider>
            <div data-test-id="renderer" style={style}>
                <RichTextRenderer value={NUMBERED_DOCUMENT} plugins={PLUGINS} />
            </div>
            <div data-test-id="editor" style={style}>
                <RichTextEditor value={NUMBERED_DOCUMENT} plugins={PLUGINS} />
            </div>
        </ThemeProvider>
    );
};
