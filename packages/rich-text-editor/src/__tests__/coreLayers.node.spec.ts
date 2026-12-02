/* (c) Copyright Frontify Ltd., all rights reserved. */

import { assert, expect, it } from 'vitest';

import { parseMarkdown, serializeToHtml, serializeToMarkdown, toPlainText } from '#/codecs';
import { validateDocument } from '#/codecs/validateDocument';
import { emptyDocument, isEmpty, PARAGRAPH, type RteDocumentOf } from '#/core/model';
import { blockHtml, buildContentRegistry, defineBlock, defineContent, defineMark } from '#/core/schema';

const NOTE = 'note';
const LOUD = 'loud';

const genericContent = defineContent({
    blocks: {
        [NOTE]: defineBlock({
            content: 'text',
            toHtml: () => ({ tag: 'aside', children: true }),
            parse: [{ tag: 'aside' }],
            markdown: { read: [{ token: 'blockquote_open' }], write: () => ({ first: '> ', rest: '> ' }) },
        }),
    },
    marks: {
        [LOUD]: defineMark({
            tag: 'strong',
            markdown: { read: [{ token: 'strong_open' }], write: () => ({ open: '**', close: '**' }) },
        }),
    },
});

const OPTIONS = { plugins: [genericContent] };

const genericDocument: RteDocumentOf = {
    version: 1,
    blocks: [
        { type: NOTE, children: [{ text: 'Careful' }] },
        { type: PARAGRAPH, children: [{ text: 'Say ' }, { text: 'it', [LOUD]: true }, { text: ' twice' }] },
    ],
};

it('runs without a DOM', () => {
    expect(typeof document).toBe('undefined');
    expect(typeof window).toBe('undefined');
});

it('loads the model layer through its barrel', () => {
    expect(emptyDocument()).toEqual({ version: 1, blocks: [{ type: PARAGRAPH, children: [{ text: '' }] }] });
    expect(isEmpty(emptyDocument())).toBe(true);
    expect(isEmpty(genericDocument)).toBe(false);
});

it('loads the schema layer through its barrel', () => {
    const registry = buildContentRegistry([genericContent]);
    const note = registry.blocks.get(NOTE);

    expect(registry.marks.has(LOUD)).toBe(true);
    assert(note !== undefined);
    expect(blockHtml(registry, note, {})).toEqual({ tag: 'aside', children: true });
});

it('loads the codecs through their entry', () => {
    expect(validateDocument(genericDocument)).toEqual({ valid: true, document: genericDocument });

    expect(serializeToHtml(genericDocument, { ...OPTIONS, wrap: false })).toBe(
        '<aside dir="auto">Careful</aside><p dir="auto">Say <strong>it</strong> twice</p>',
    );
    expect(toPlainText(genericDocument, OPTIONS)).toBe('Careful\nSay it twice');

    const { markdown, losses } = serializeToMarkdown(genericDocument, OPTIONS);
    expect(markdown).toBe('> Careful\n\nSay **it** twice');
    expect(losses).toEqual([]);
    expect(parseMarkdown(markdown, OPTIONS)).toEqual(genericDocument);
});
