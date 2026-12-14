/* (c) Copyright Frontify Ltd., all rights reserved. */

// Mounted by listTab.ct.tsx.

import { useState } from 'react';

import { RichTextEditor, type RteDocument, toLegacyRichText } from '../../index';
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
    resetFormattingPlugin,
    softBreakPlugin,
    strikethroughPlugin,
    typographyPlugin,
    underlinePlugin,
} from '../../plugins';

// The plugins a blocks host uses, each with its default options.
const PLUGINS = [
    historyPlugin(),
    softBreakPlugin(),
    boldPlugin(),
    italicPlugin(),
    underlinePlugin(),
    strikethroughPlugin(),
    linkPlugin(),
    codePlugin(),
    alignPlugin(),
    bulletListPlugin(),
    checkListPlugin(),
    numberedListPlugin(),
    resetFormattingPlugin(),
    typographyPlugin(),
];

/** The editor, with the document it last reported and its legacy form printed beside it as JSON. */
export const ListTabFrame = () => {
    const [document, setDocument] = useState<RteDocument>({ version: 1, blocks: [] });

    return (
        <div>
            <RichTextEditor plugins={PLUGINS} onChange={setDocument} />
            <output data-test-id="list-tab-document">{JSON.stringify(document)}</output>
            <output data-test-id="list-tab-legacy">{JSON.stringify(toLegacyRichText(document))}</output>
        </div>
    );
};
