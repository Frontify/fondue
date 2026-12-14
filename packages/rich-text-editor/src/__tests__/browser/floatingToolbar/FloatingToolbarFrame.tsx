/* (c) Copyright Frontify Ltd., all rights reserved. */

// Mounted by floatingToolbar.ct.tsx: the host's plugin list, without the limits wrapper that another branch holds.

import { type ReactNode, useState } from 'react';

import { RichTextEditor, type RteDocument } from '../../../index';
import {
    alignPlugin,
    boldPlugin,
    bulletListPlugin,
    checkListPlugin,
    codePlugin,
    historyPlugin,
    italicPlugin,
    linkPlugin,
    numberedListPlugin,
    quotePlugin,
    resetFormattingPlugin,
    softBreakPlugin,
    strikethroughPlugin,
    textStylePlugin,
    typographyPlugin,
    underlinePlugin,
} from '../../../plugins';

import { START_DOCUMENT } from './floatingToolbarValues';

const PLUGINS = [
    historyPlugin(),
    softBreakPlugin(),
    textStylePlugin({ styles: ['paragraph', 'heading1', 'heading2', 'heading3', 'heading4'] }),
    quotePlugin(),
    boldPlugin(),
    italicPlugin(),
    underlinePlugin(),
    strikethroughPlugin(),
    linkPlugin({ kinds: ['text', 'button'] }),
    codePlugin(),
    alignPlugin(),
    bulletListPlugin(),
    checkListPlugin(),
    numberedListPlugin(),
    resetFormattingPlugin(),
    typographyPlugin(),
];

/** An editor with the floating toolbar, and the document it stores. */
export const FloatingToolbarFrame = (): ReactNode => {
    const [value, setValue] = useState<RteDocument>(START_DOCUMENT);

    return (
        <>
            <RichTextEditor value={value} onChange={setValue} plugins={PLUGINS} toolbarPlacement="floating" />
            <output>{JSON.stringify(value)}</output>
        </>
    );
};
