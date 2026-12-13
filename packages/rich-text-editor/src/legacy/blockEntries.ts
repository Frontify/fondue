/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type TextStyleName } from './types';
import {
    LEGACY_BULLET_LIST_TYPE,
    LEGACY_LIST_ITEM_PARAGRAPH_TYPE,
    LEGACY_NUMBERED_LIST_TYPE,
    LEGACY_PARAGRAPH_ALIAS_TYPE,
    LEGACY_PARAGRAPH_TYPE,
    LEGACY_QUOTE_TYPE,
    TEXT_STYLE_NAME_LIST,
} from './vocabulary';

export type BlockPosition = 'topLevel' | 'nested';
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
