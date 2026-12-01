/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type RteDocument } from '../../index';

// The RteDocument annotations check these literals, so the helpers need no types of their own.
const paragraph = (text: string) => ({ type: 'paragraph' as const, children: [{ text }] });

const listItem = (text: string) => ({ type: 'listItem' as const, children: [paragraph(text)] });

const itemWithNestedList = (text: string, nested: ReturnType<typeof listItem>) => ({
    type: 'listItem' as const,
    children: [paragraph(text), { type: 'bulletList' as const, children: [nested] }],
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
            children: [itemWithNestedList(ARABIC_OUTER, listItem(ENGLISH_NESTED))],
        },
        {
            type: 'bulletList',
            children: [itemWithNestedList(ENGLISH_OUTER, listItem(ARABIC_NESTED))],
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

/** A bullet list whose one item holds an Arabic paragraph and then an empty one. */
export const ARABIC_ITEM_WITH_EMPTY_PARAGRAPH_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [
        {
            type: 'bulletList',
            children: [{ type: 'listItem', children: [paragraph(ARABIC_BULLET), paragraph('')] }],
        },
    ],
};
