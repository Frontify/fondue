/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { ANY_LIST, PARAGRAPH } from '#/core';

import { bulletListContent, bulletListPlugin, numberedListContent, numberedListPlugin, withNestedLists } from './List';

describe('list looks', () => {
    it('sets no custom property without a look', () => {
        expect(bulletListPlugin().content?.contentProperties).toEqual({});
        expect(numberedListPlugin().content?.contentProperties).toEqual({});
    });

    it('names each field of a bullet level after the list and the level, skipping a level left out', () => {
        const plugin = bulletListPlugin({
            look: [
                { marker: "'–'", color: 'red', size: '1.2em', indent: '1em', gap: '0.5em' },
                undefined,
                { marker: 'square' },
            ],
        });

        expect(plugin.content?.contentProperties).toEqual({
            '--rte-bullet-list1-marker': "'–'",
            '--rte-bullet-list1-color': 'red',
            '--rte-bullet-list1-size': '1.2em',
            '--rte-bullet-list1-indent': '1em',
            '--rte-bullet-list1-gap': '0.5em',
            '--rte-bullet-list3-marker': 'square',
        });
    });

    it('names each field of a numbered level after the list and the level', () => {
        const plugin = numberedListPlugin({
            look: [{}, { marker: 'upper-roman', color: 'blue', indent: '3em', gap: '1em' }],
        });

        expect(plugin.content?.contentProperties).toEqual({
            '--rte-numbered-list2-marker': 'upper-roman',
            '--rte-numbered-list2-color': 'blue',
            '--rte-numbered-list2-indent': '3em',
            '--rte-numbered-list2-gap': '1em',
        });
    });

    for (const value of ['red; display: none', '}', '']) {
        it(`throws, naming the level and the field, for ${JSON.stringify(value)}`, () => {
            expect(() => bulletListPlugin({ look: [undefined, { color: value }] })).toThrow(/"color".*"bulletList2"/);
        });
    }
});

describe('nested lists', () => {
    it('lets an item hold paragraphs and every list by default', () => {
        expect(bulletListContent().blocks?.listItem?.content).toEqual({ blocks: [PARAGRAPH, ANY_LIST] });
        expect(numberedListContent().blocks?.listItem?.content).toEqual({ blocks: [PARAGRAPH, ANY_LIST] });
    });

    it('lets an item be given bulleted and numbered lists only with `nestedLists: "sameKind"`, and keeps every other list it stores', () => {
        const content = { blocks: [PARAGRAPH, 'bulletList', 'numberedList'], kept: [ANY_LIST] };

        expect(bulletListContent({ nestedLists: 'sameKind' }).blocks?.listItem?.content).toEqual(content);
        expect(numberedListContent({ nestedLists: 'sameKind' }).blocks?.listItem?.content).toEqual(content);
    });

    it('shares one item between the two lists for one value, as the registry needs', () => {
        expect(bulletListContent({ nestedLists: 'sameKind' }).blocks?.listItem).toBe(
            numberedListContent({ nestedLists: 'sameKind' }).blocks?.listItem,
        );
        expect(bulletListPlugin().content?.blocks?.listItem).toBe(numberedListPlugin().content?.blocks?.listItem);
    });

    it('swaps the item of a built plugin and keeps its look and its other parts', () => {
        const look = [{ marker: 'square' }] as const;
        const plugin = bulletListPlugin({ look });

        const limited = withNestedLists(plugin, 'sameKind');

        expect(limited.content?.blocks?.listItem).toBe(bulletListContent({ nestedLists: 'sameKind' }).blocks?.listItem);
        expect(limited.content?.blocks?.bulletList).toBe(plugin.content?.blocks?.bulletList);
        expect(limited.content?.contentProperties).toEqual(plugin.content?.contentProperties);
        expect(limited.toolbar).toBe(plugin.toolbar);
        expect(limited.id).toBe(plugin.id);
    });

    it('gives the item back with `any`', () => {
        const plugin = withNestedLists(numberedListPlugin({ nestedLists: 'sameKind' }), 'any');

        expect(plugin.content?.blocks?.listItem).toBe(numberedListContent().blocks?.listItem);
    });
});
