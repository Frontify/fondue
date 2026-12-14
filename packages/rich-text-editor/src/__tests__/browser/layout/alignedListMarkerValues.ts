/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type RteDocument } from '../../../index';
import { type AlignAttribute } from '../../../plugins/Align';

// Shared by the fixture and the tests. Apart from the fixture component, because a component
// test cannot import plain values from the file holding the components it mounts.

/** How wide each field is, so a marker left at the start edge sits far from centred or end aligned text. */
export const FIELD_WIDTH = '700px';

type ListType = 'bulletList' | 'numberedList';

type ItemAlign = NonNullable<AlignAttribute['align']>;

type AlignedListOptions = {
    type: ListType;
    align: ItemAlign;
    texts: string[];
};

/** One list whose items each hold one paragraph with the given alignment. */
export const alignedListDocument = ({ type, align, texts }: AlignedListOptions): RteDocument => ({
    version: 1,
    blocks: [
        {
            type,
            children: texts.map((text) => ({
                type: 'listItem',
                children: [{ type: 'paragraph', align, children: [{ text }] }],
            })),
        },
    ],
});

/** A start aligned item holding a nested bullet list whose one item is centred. */
export const NESTED_CENTRED_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [
        {
            type: 'bulletList',
            children: [
                {
                    type: 'listItem',
                    children: [
                        { type: 'paragraph', align: 'start', children: [{ text: 'Outer item' }] },
                        {
                            type: 'bulletList',
                            children: [
                                {
                                    type: 'listItem',
                                    children: [
                                        { type: 'paragraph', align: 'center', children: [{ text: 'Nested item' }] },
                                    ],
                                },
                            ],
                        },
                    ],
                },
            ],
        },
    ],
};

/** A centred first paragraph, with a second paragraph that sets no alignment of its own. */
export const SECOND_PARAGRAPH_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [
        {
            type: 'bulletList',
            children: [
                {
                    type: 'listItem',
                    children: [
                        { type: 'paragraph', align: 'center', children: [{ text: 'Centred first paragraph' }] },
                        { type: 'paragraph', children: [{ text: 'Second paragraph' }] },
                    ],
                },
            ],
        },
    ],
};

/** A list of two centred items, then a list of two start aligned ones, to compare the space between items. */
export const MARGIN_COMPARISON_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [
        ...alignedListDocument({ type: 'bulletList', align: 'center', texts: ['Centred one', 'Centred two'] }).blocks,
        ...alignedListDocument({ type: 'bulletList', align: 'start', texts: ['Start one', 'Start two'] }).blocks,
    ],
};
