/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type RteBlock, type RteDocument } from '../../index';

type ListItem = Extract<RteBlock, { type: 'bulletList' }>['children'][number];
type ItemContent = ListItem['children'][number];
type Paragraph = Extract<RteBlock, { type: 'paragraph' }>;

const paragraph = (text: string): Paragraph => ({ type: 'paragraph', children: [{ text }] });

const listItem = (text: string, ...nested: Exclude<ItemContent, Paragraph>[]): ListItem => ({
    type: 'listItem',
    children: [paragraph(text), ...nested],
});

export const ARABIC = 'مرحبا بالعالم';
export const ARABIC_LETTER = 'م';
export const ENGLISH = 'Hello world';
export const NEUTRAL = '123 – 456';

export const FRAME_WIDTH = '400px';

/** An empty paragraph, one of only digits and punctuation, an Arabic one and an English one. */
export const TEXT_DIRECTION_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [paragraph(''), paragraph(NEUTRAL), paragraph(ARABIC), paragraph(ENGLISH)],
};

export const ENGLISH_BULLET = 'English bullet';
export const ARABIC_BULLET = 'بند عربي';
export const ARABIC_FIRST = 'البند الأول';
export const ENGLISH_MIDDLE = 'Middle item';
export const ARABIC_LAST = 'البند الأخير';
export const ARABIC_OUTER = 'بند خارجي';
export const ENGLISH_NESTED = 'Nested English item';
export const ARABIC_TASK = 'مهمة عربية';
export const ARABIC_NUMBERED = 'بند مرقم';
export const ENGLISH_OUTER = 'Outer English item';
export const ARABIC_NESTED = 'بند متداخل';
export const NEUTRAL_BULLET = '42';

/** One list of each kind, as the tests need them: a single item, one of digits only, three mixed ones, a nested list each way round. */
export const LIST_DIRECTION_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [
        { type: 'bulletList', children: [listItem(ENGLISH_BULLET)] },
        { type: 'bulletList', children: [listItem(NEUTRAL_BULLET)] },
        { type: 'bulletList', children: [listItem(ARABIC_BULLET)] },
        { type: 'bulletList', children: [listItem(ARABIC_FIRST), listItem(ENGLISH_MIDDLE), listItem(ARABIC_LAST)] },
        {
            type: 'bulletList',
            children: [listItem(ARABIC_OUTER, { type: 'bulletList', children: [listItem(ENGLISH_NESTED)] })],
        },
        {
            type: 'bulletList',
            children: [listItem(ENGLISH_OUTER, { type: 'bulletList', children: [listItem(ARABIC_NESTED)] })],
        },
        { type: 'numberedList', children: [listItem(ARABIC_NUMBERED)] },
        {
            type: 'checkList',
            children: [{ type: 'checkItem', checked: false, children: [paragraph(ARABIC_TASK)] }],
        },
    ],
};

/** A bullet list with one empty item, for typing the first letter into. */
export const EMPTY_ITEM_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'bulletList', children: [listItem('')] }],
};
