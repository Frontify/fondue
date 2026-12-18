/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type LegacyElement, type LegacyRichTextNormalizedCode, type TextStyleName } from './types';
import {
    LEGACY_BULLET_LIST_TYPE,
    LEGACY_CHECKBOX_ITEM_TYPE,
    LEGACY_LIST_ITEM_PARAGRAPH_TYPE,
    LEGACY_LIST_ITEM_TYPE,
    LEGACY_NUMBERED_LIST_TYPE,
    LEGACY_PARAGRAPH_ALIAS_TYPE,
    LEGACY_PARAGRAPH_TYPE,
    LEGACY_QUOTE_TYPE,
    LEGACY_SAME_LINE_TYPES,
    TEXT_STYLE_NAME_LIST,
    isTextStyleName,
} from './vocabulary';

export type BlockPosition = 'topLevel' | 'nested';
/** Where a legacy block sits: at the top level, inside a list item, or as a child of a list. */
export type LegacyBlockPosition = BlockPosition | 'listChild';
export type TextBlockSpec = { type: 'paragraph' } | { type: 'quote' } | { type: 'textStyle'; style: TextStyleName };
export type ListType = 'bulletList' | 'numberedList';
export type BlockEntry = { positions: readonly BlockPosition[] } & (
    | { kind: 'text'; spec: TextBlockSpec }
    | { kind: 'list'; listType: ListType }
);

const TOP_LEVEL_ONLY: readonly BlockPosition[] = ['topLevel'];
const NESTED_ONLY: readonly BlockPosition[] = ['nested'];
const TOP_LEVEL_AND_NESTED: readonly BlockPosition[] = ['topLevel', 'nested'];

// A Map, because a stored type such as `constructor` must not find a member of Object.prototype.
export const BLOCK_ENTRIES = new Map<string, BlockEntry>([
    [LEGACY_PARAGRAPH_TYPE, { positions: TOP_LEVEL_ONLY, kind: 'text', spec: { type: 'paragraph' } }],
    [LEGACY_PARAGRAPH_ALIAS_TYPE, { positions: TOP_LEVEL_ONLY, kind: 'text', spec: { type: 'paragraph' } }],
    [LEGACY_QUOTE_TYPE, { positions: TOP_LEVEL_ONLY, kind: 'text', spec: { type: 'quote' } }],
    [LEGACY_LIST_ITEM_PARAGRAPH_TYPE, { positions: NESTED_ONLY, kind: 'text', spec: { type: 'paragraph' } }],
    [LEGACY_BULLET_LIST_TYPE, { positions: TOP_LEVEL_AND_NESTED, kind: 'list', listType: 'bulletList' }],
    [LEGACY_NUMBERED_LIST_TYPE, { positions: TOP_LEVEL_AND_NESTED, kind: 'list', listType: 'numberedList' }],
    ...TEXT_STYLE_NAME_LIST.map((style): [string, BlockEntry] => {
        return [style, { positions: TOP_LEVEL_ONLY, kind: 'text', spec: { type: 'textStyle', style } }];
    }),
]);

/** What the reader does with an element at a position, and the one place that decides it. */
export type BlockReading =
    | { kind: 'mapped'; entry: BlockEntry }
    | { kind: 'inline' }
    | { kind: 'headingInItem' }
    | { kind: 'checkRun' }
    | { kind: 'listItem' }
    | { kind: 'lifted'; code: LiftedCode };
/** The code a lifted element is reported with: a check item in a list or in the content of a block, or any other element. */
export type LiftedCode = Extract<LegacyRichTextNormalizedCode, 'check-item-flattened' | 'unknown-element'>;
type MappedReading = Extract<BlockReading, { kind: 'mapped' }>;
type LiftedReading = Extract<BlockReading, { kind: 'lifted' }>;
type ListChildReading = Extract<BlockReading, { kind: 'listItem' | 'lifted' }>;
type NestedReading = Extract<BlockReading, { kind: 'mapped' | 'inline' | 'headingInItem' | 'lifted' }>;
type TopLevelReading = Extract<BlockReading, { kind: 'mapped' | 'checkRun' | 'lifted' }>;
type BlockCandidate = Pick<LegacyElement, 'type'>;

const readLiftedReading = (type: string): LiftedReading => {
    if (type === LEGACY_CHECKBOX_ITEM_TYPE) {
        return { kind: 'lifted', code: 'check-item-flattened' };
    }

    return { kind: 'lifted', code: 'unknown-element' };
};

const readMappedEntry = (type: string, position: BlockPosition): MappedReading | undefined => {
    const entry = BLOCK_ENTRIES.get(type);
    if (!entry?.positions.includes(position)) {
        return undefined;
    }

    return { kind: 'mapped', entry };
};

const readTopLevelReading = (type: string): TopLevelReading => {
    if (type === LEGACY_CHECKBOX_ITEM_TYPE) {
        return { kind: 'checkRun' };
    }

    const mapped = readMappedEntry(type, 'topLevel');
    if (mapped !== undefined) {
        return mapped;
    }

    return readLiftedReading(type);
};

const readNestedReading = (type: string): NestedReading => {
    // The reader takes a same-line type in a list item as inline content of a paragraph.
    if (LEGACY_SAME_LINE_TYPES.includes(type)) {
        return { kind: 'inline' };
    }

    const mapped = readMappedEntry(type, 'nested');
    if (mapped !== undefined) {
        return mapped;
    }

    if (isTextStyleName(type)) {
        return { kind: 'headingInItem' };
    }

    return readLiftedReading(type);
};

const readListChildReading = (type: string): ListChildReading => {
    if (type === LEGACY_LIST_ITEM_TYPE) {
        return { kind: 'listItem' };
    }

    return readLiftedReading(type);
};

export function readBlockReading(element: BlockCandidate, position: 'topLevel'): TopLevelReading;
export function readBlockReading(element: BlockCandidate, position: 'nested'): NestedReading;
export function readBlockReading(element: BlockCandidate, position: BlockPosition): TopLevelReading | NestedReading;
export function readBlockReading(element: BlockCandidate, position: 'listChild'): ListChildReading;
export function readBlockReading(element: BlockCandidate, position: LegacyBlockPosition): BlockReading;
export function readBlockReading(element: BlockCandidate, position: LegacyBlockPosition): BlockReading {
    switch (position) {
        case 'topLevel':
            return readTopLevelReading(element.type);
        case 'nested':
            return readNestedReading(element.type);
        case 'listChild':
            return readListChildReading(element.type);
    }
}
