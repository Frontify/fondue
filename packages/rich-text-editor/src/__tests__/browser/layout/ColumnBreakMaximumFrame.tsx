/* (c) Copyright Frontify Ltd., all rights reserved. */

// Mounted by columnBreakMaximum.ct.tsx: a component test mounts imported components, and the plugin list holds functions, which cannot travel as props.

import { useState } from 'react';

import { RichTextEditor, type RichTextEditorProps, type RteBlock } from '../../../index';
import { bulletListPlugin, columnBreakPlugin, type ColumnBreakPluginOptions } from '../../../plugins';
import { type ColumnBreakBlock } from '../../../plugins/ColumnBreak';

/** The blocks the editor holds, column breaks included. */
type ColumnBreakMaximumBlock = RteBlock | ColumnBreakBlock;

export type ColumnBreakMaximumDocument = NonNullable<RichTextEditorProps<ColumnBreakMaximumBlock>['value']>;

const EMPTY_DOCUMENT: ColumnBreakMaximumDocument = {
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ text: '' }] }],
};

type ColumnBreakMaximumFrameProps = Required<Pick<ColumnBreakPluginOptions, 'columns'>> &
    Pick<RichTextEditorProps<ColumnBreakMaximumBlock>, 'toolbarPlacement' | 'value'>;

/** An editor taking up to `columns - 1` column breaks, empty unless given a value, with its document as JSON. */
export const ColumnBreakMaximumFrame = ({
    columns,
    toolbarPlacement,
    value = EMPTY_DOCUMENT,
}: ColumnBreakMaximumFrameProps) => {
    const [document, setDocument] = useState<ColumnBreakMaximumDocument>(value);

    return (
        <>
            <RichTextEditor
                value={document}
                onChange={setDocument}
                plugins={[bulletListPlugin(), columnBreakPlugin({ columns })]}
                toolbarPlacement={toolbarPlacement}
            />
            <output data-test-id="document">{JSON.stringify(document)}</output>
        </>
    );
};
