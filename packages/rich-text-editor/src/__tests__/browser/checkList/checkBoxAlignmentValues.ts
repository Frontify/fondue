/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type RteDocument } from '../../../index';
import { type AlignAttribute } from '../../../plugins/Align';

// Apart from the frame because a component test cannot import plain values from a file holding components.

export type BlockAlignment = NonNullable<AlignAttribute['align']>;

/** An item with no alignment stored, which keeps the host's. */
export type ItemAlignment = BlockAlignment | 'unset';

export const ALIGNMENTS: readonly ItemAlignment[] = ['left', 'center', 'right', 'justify', 'start', 'end', 'unset'];

export const DIRECTIONS = ['ltr', 'rtl'] as const;

export type Direction = (typeof DIRECTIONS)[number];

export const SURFACES = ['editor', 'renderer', 'server'] as const;

export type Surface = (typeof SURFACES)[number];

/** Wide, so a start, center and end placement are far apart. */
export const FRAME_WIDTH = '400px';

/** Text in each direction's script: the editor gives a paragraph `dir=auto`, so Latin text would turn an item in a right to left host left to right. */
type Words = { short: string; letter: string; long: string };

const WORDS: Record<Direction, Words> = {
    ltr: { short: 'Task', letter: 'a', long: 'Another task nested inside the item' },
    rtl: { short: 'مهمة', letter: 'م', long: 'مهمة أخرى متداخلة داخل هذا العنصر' },
};

/** Enough one-letter words to wrap onto several lines at `FRAME_WIDTH`, and short enough that the first line leaves little slack. */
const WRAPPING_WORD_COUNT = 80;

type CheckItemDocumentParams = {
    alignment: ItemAlignment;
    text: string;
};

/** What a paragraph stores for `alignment`: nothing for an item that keeps the host's. */
const storedAlignmentOf = (alignment: ItemAlignment): BlockAlignment | undefined => {
    if (alignment === 'unset') {
        return undefined;
    }

    return alignment;
};

const checkItemDocument = ({ alignment, text }: CheckItemDocumentParams): RteDocument => ({
    version: 1,
    blocks: [
        {
            type: 'checkList',
            children: [
                {
                    type: 'checkItem',
                    checked: false,
                    children: [{ type: 'paragraph', align: storedAlignmentOf(alignment), children: [{ text }] }],
                },
            ],
        },
    ],
});

/** One unchecked item holding a short paragraph stored with `alignment`, in the script of `direction`. */
export const shortItemDocument = (alignment: ItemAlignment, direction: Direction): RteDocument =>
    checkItemDocument({ alignment, text: WORDS[direction].short });

/** One unchecked item holding a paragraph stored with `alignment`, whose text wraps. */
export const wrappingItemDocument = (alignment: ItemAlignment, direction: Direction): RteDocument =>
    checkItemDocument({
        alignment,
        text: Array.from({ length: WRAPPING_WORD_COUNT }, () => WORDS[direction].letter).join(' '),
    });

/** One unchecked item holding a short paragraph stored with `alignment`, then a nested list whose item holds a paragraph wider than it, on one line. */
export const nestedItemDocument = (alignment: ItemAlignment, direction: Direction): RteDocument => ({
    version: 1,
    blocks: [
        {
            type: 'checkList',
            children: [
                {
                    type: 'checkItem',
                    checked: false,
                    children: [
                        {
                            type: 'paragraph',
                            align: storedAlignmentOf(alignment),
                            children: [{ text: WORDS[direction].short }],
                        },
                        {
                            type: 'checkList',
                            children: [
                                {
                                    type: 'checkItem',
                                    checked: false,
                                    children: [{ type: 'paragraph', children: [{ text: WORDS[direction].long }] }],
                                },
                            ],
                        },
                    ],
                },
            ],
        },
    ],
});
