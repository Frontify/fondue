/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type RteDocument } from '../../../index';
import { type AlignAttribute } from '../../../plugins/Align';

// Apart from the frame because a component test cannot import plain values from a file holding components.

export type BlockAlignment = NonNullable<AlignAttribute['align']>;

export type HostTextAlign = Extract<BlockAlignment, 'center' | 'start' | 'end'>;

export const DIRECTIONS = ['ltr', 'rtl'] as const;

export type Direction = (typeof DIRECTIONS)[number];

export type AlignmentCase =
    | { id: string; source: 'block'; alignment: BlockAlignment }
    | { id: string; source: 'host'; alignment: HostTextAlign }
    | { id: string; source: 'none' };

/** Short, so the ink is a small block far from the opposite edge. */
export const PLACEHOLDER_TEXT = 'Type';

/** Wide, so a start, center and end placement are far apart. */
export const FRAME_WIDTH = '400px';

/** A host's first-line indent, which the caret's line keeps whether or not a placeholder shows. */
export const HOST_TEXT_INDENT = '2em';

/** The frame's background colour channel, which the ink is told apart from. */
export const FRAME_BACKGROUND_CHANNEL = 255;

export const FRAME_BACKGROUND = `rgb(${FRAME_BACKGROUND_CHANNEL}, ${FRAME_BACKGROUND_CHANNEL}, ${FRAME_BACKGROUND_CHANNEL})`;

export const ALIGNMENT_CASES: readonly AlignmentCase[] = [
    { id: 'block-left', source: 'block', alignment: 'left' },
    { id: 'block-center', source: 'block', alignment: 'center' },
    { id: 'block-right', source: 'block', alignment: 'right' },
    { id: 'block-start', source: 'block', alignment: 'start' },
    { id: 'block-end', source: 'block', alignment: 'end' },
    { id: 'host-center', source: 'host', alignment: 'center' },
    { id: 'host-start', source: 'host', alignment: 'start' },
    { id: 'host-end', source: 'host', alignment: 'end' },
    { id: 'none', source: 'none' },
];

/** One empty paragraph that keeps the alignment of its host. */
export const UNALIGNED_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ text: '' }] }],
};

/** One empty paragraph stored with `alignment`. */
export const alignedDocument = (alignment: BlockAlignment): RteDocument => ({
    version: 1,
    blocks: [{ type: 'paragraph', align: alignment, children: [{ text: '' }] }],
});
