/* (c) Copyright Frontify Ltd., all rights reserved. */

// Mounted by columnBreakMaximum.ct.tsx: a component test mounts imported components, and the plugin list holds functions, which cannot travel as props.

import { useState } from 'react';

import { RichTextEditor, type RichTextEditorProps, type RteDocument } from '../../../index';
import { columnBreakPlugin, type ColumnBreakPluginOptions } from '../../../plugins';

const EMPTY_DOCUMENT: RteDocument = { version: 1, blocks: [{ type: 'paragraph', children: [{ text: '' }] }] };

type ColumnBreakMaximumFrameProps = Required<Pick<ColumnBreakPluginOptions, 'columns'>> &
    Pick<RichTextEditorProps, 'toolbarPlacement'>;

/** An editor whose content starts empty and takes column breaks up to the columns. */
export const ColumnBreakMaximumFrame = ({ columns, toolbarPlacement }: ColumnBreakMaximumFrameProps) => {
    const [document, setDocument] = useState<RteDocument>(EMPTY_DOCUMENT);

    return (
        <RichTextEditor
            value={document}
            onChange={setDocument}
            plugins={[columnBreakPlugin({ columns })]}
            toolbarPlacement={toolbarPlacement}
        />
    );
};
