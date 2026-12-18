/* (c) Copyright Frontify Ltd., all rights reserved. */

// Mounted by columnBreakCount.ct.tsx: a component test mounts imported components, and the plugin list holds functions, which cannot travel as props.

import { RichTextEditor, RichTextRenderer, type RteBlock, type RteDocumentWith } from '../../../index';
import { columnBreakContent, columnBreakPlugin, type ColumnBreakPluginOptions } from '../../../plugins';

const paragraph = (text: string): RteBlock => ({ type: 'paragraph', children: [{ text }] });

export type ColumnBreakCountDocument = RteDocumentWith<{ block: { type: 'columnBreak' } }>;

const COLUMN_DOCUMENT: ColumnBreakCountDocument = {
    version: 1,
    blocks: [
        paragraph('First'),
        { type: 'columnBreak' },
        paragraph('Second'),
        { type: 'columnBreak' },
        paragraph('Third'),
        { type: 'columnBreak' },
        paragraph('Fourth'),
    ],
};

type ColumnBreakCountFrameProps = Required<Pick<ColumnBreakPluginOptions, 'columns' | 'collapse'>> & {
    width: number;
    value?: ColumnBreakCountDocument;
};

/** The renderer with the plugin, the renderer with only the content, and the editor, each in a host box of the given width, drawing the given document, by default one with three column breaks. */
export const ColumnBreakCountFrame = ({
    columns,
    collapse,
    width,
    value = COLUMN_DOCUMENT,
}: ColumnBreakCountFrameProps) => {
    const plugins = [columnBreakPlugin({ columns, collapse })];
    const contents = [columnBreakContent({ columns, collapse })];

    return (
        <>
            <div data-test-id="renderer" style={{ width }}>
                <RichTextRenderer value={value} plugins={plugins} />
            </div>
            <div data-test-id="renderer-content" style={{ width }}>
                <RichTextRenderer value={value} plugins={contents} />
            </div>
            <div data-test-id="editor" style={{ width }}>
                <RichTextEditor value={value} plugins={plugins} />
            </div>
        </>
    );
};
