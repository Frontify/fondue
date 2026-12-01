/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { isEmpty, type RteDocument, toPlainText } from '../index';
import { defaultContent, defaultPlugins, mentionPlugin } from '../plugins';

// The document helpers against the shipped plugins; their rules are in `core/isEmpty.spec.ts` and `codecs/text/toPlainText.spec.ts`.

const doc: RteDocument = {
    version: 1,
    blocks: [
        { type: 'textStyle', style: 'heading2', children: [{ text: 'Title' }] },
        { type: 'paragraph', children: [{ text: 'line one' }, { type: 'break' }, { text: 'line two', bold: true }] },
        {
            type: 'bulletList',
            children: [{ type: 'listItem', children: [{ type: 'paragraph', children: [{ text: 'An item' }] }] }],
        },
        {
            type: 'paragraph',
            children: [{ text: 'Hi ' }, { type: 'mention', id: '1', username: 'jane', name: 'Jane' }],
        },
    ],
};

describe('toPlainText', () => {
    it('reads with the default content, leaving out an inline it does not define', () => {
        expect(toPlainText(doc, { plugins: defaultContent })).toBe('Title\nline one\nline two\nAn item\nHi ');
    });

    it('reads a mention the way its plugin writes it, trigger included', () => {
        const plugins = [...defaultPlugins, mentionPlugin({ items: [], href: () => '/', trigger: '#' })];

        expect(toPlainText(doc, { plugins })).toMatch(/\nHi #jane$/);
    });
});

describe('toPlainText of a code block', () => {
    it('reads its text as written, line breaks and spaces included', () => {
        const code: RteDocument = {
            version: 1,
            blocks: [
                { type: 'paragraph', children: [{ text: 'before' }] },
                { type: 'codeBlock', language: 'ts', children: [{ text: 'if (a) {\n  *b*\n}' }] },
            ],
        };

        expect(toPlainText(code, { plugins: defaultContent })).toBe('before\nif (a) {\n  *b*\n}');
    });

    it('counts a code block with text as content and an empty one as empty', () => {
        expect(isEmpty({ version: 1, blocks: [{ type: 'codeBlock', children: [{ text: 'a' }] }] })).toBe(false);
        expect(isEmpty({ version: 1, blocks: [{ type: 'codeBlock', children: [] }] })).toBe(true);
    });
});

describe('isEmpty', () => {
    it('is true for an empty list and false for a document with text', () => {
        const emptyList: RteDocument = {
            version: 1,
            blocks: [
                {
                    type: 'bulletList',
                    children: [{ type: 'listItem', children: [{ type: 'paragraph', children: [{ text: '' }] }] }],
                },
            ],
        };

        expect(isEmpty(emptyList)).toBe(true);
        expect(isEmpty(doc)).toBe(false);
    });
});
