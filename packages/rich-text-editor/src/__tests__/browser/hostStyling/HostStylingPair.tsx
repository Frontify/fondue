/* (c) Copyright Frontify Ltd., all rights reserved. */

// Mounted by hostStyling.ct.tsx: a component test mounts imported components, and the plugin list holds functions, which cannot travel as props.

import { RichTextEditor, RichTextRenderer, type RteDocument, withLegacyRichTextLimits } from '../../../index';
import { bulletListPlugin, textStylePlugin, type TextStylePluginOptions } from '../../../plugins';

import { ALL_LOOKS_DOCUMENT } from './hostStylingValues';

type HostStylingPairProps = {
    look?: TextStylePluginOptions['look'];
    /**
     * The document both surfaces draw.
     * @default ALL_LOOKS_DOCUMENT
     */
    value?: RteDocument;
};

/** The renderer and the editor side by side, drawing the same document with the same looks. */
export const HostStylingPair = ({ look, value = ALL_LOOKS_DOCUMENT }: HostStylingPairProps) => {
    // The legacy limits let a list item hold a text style.
    const plugins = withLegacyRichTextLimits([textStylePlugin({ look }), bulletListPlugin()]);

    return (
        <>
            <div data-test-id="renderer">
                <RichTextRenderer value={value} plugins={plugins} />
            </div>
            <div data-test-id="editor">
                <RichTextEditor value={value} plugins={plugins} />
            </div>
        </>
    );
};
