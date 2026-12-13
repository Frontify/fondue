/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { ANY_LIST, type HtmlSpec, PARAGRAPH } from '#/core';

import { checkListContent, checkListPlugin } from './CheckList';

const checkItem = checkListContent().blocks?.checkItem;

const IN_PROGRESS_MATCH = '[~] ';

const matchesOf = (options: Parameters<typeof checkListPlugin>[0]): string[] =>
    (checkListPlugin(options).inputRules ?? []).flatMap((rule) => {
        if ('kind' in rule && rule.kind === 'list') {
            return [rule.match];
        }
        return [];
    });

/** What the item's parse rule reads from a stored `data-checked`. */
const parsedChecked = (item: ReturnType<typeof checkListContent>['blocks'], data: string): unknown => {
    const rule = item?.checkItem?.parse[0];
    const element = { dataset: { checked: data } } as unknown as HTMLElement;
    if (rule === undefined || !('value' in rule)) {
        throw new Error('The check item has no parse rule that reads a value.');
    }
    return rule.value?.(element);
};

const checkbox = (value: unknown): HtmlSpec | undefined => {
    const children = checkItem?.toHtml(value as never).children;
    return Array.isArray(children) ? (children[0] as HtmlSpec) : undefined;
};

describe('the check item', () => {
    it('draws a checked box only for `checked: true`', () => {
        expect(checkbox({ checked: true })?.attrs?.checked).toBe(true);
        for (const value of [{ checked: false }, { checked: 'false' }, { checked: 1 }, {}]) {
            expect(checkbox(value)?.attrs?.checked).toBe(false);
        }
    });

    it('exports an item in progress as an unchecked box named by its state', () => {
        const item = checkItem?.toHtml({ checked: 'inProgress' });

        expect(item?.attrs?.['data-checked']).toBe('inProgress');
        expect(checkbox({ checked: 'inProgress' })?.attrs).toMatchObject({
            checked: false,
            'aria-label': 'In progress',
        });
    });
});

describe('the check list options', () => {
    it('lets an item hold paragraphs and every list, with an item in progress, by default', () => {
        expect(checkItem?.content).toEqual({ blocks: [PARAGRAPH, ANY_LIST] });
        expect(matchesOf(undefined)).toContain(IN_PROGRESS_MATCH);
        expect(parsedChecked(checkListContent().blocks, 'inProgress')).toEqual({ checked: 'inProgress' });
    });

    it('shares one definition between calls, so the content can be mounted next to the plugin', () => {
        expect(checkListContent().blocks?.checkItem).toBe(checkListContent().blocks?.checkItem);
        expect(checkListPlugin().content?.blocks?.checkItem).toBe(checkListContent().blocks?.checkItem);
        expect(checkListContent({ inProgress: false }).blocks?.checkItem).toBe(
            checkListContent({ inProgress: false }).blocks?.checkItem,
        );
    });

    it('lets an item be given check lists only with `nestedLists: "sameKind"`, and keeps every other list it stores', () => {
        const blocks = checkListContent({ nestedLists: 'sameKind' }).blocks;

        expect(blocks?.checkItem?.content).toEqual({ blocks: [PARAGRAPH, 'checkList'], kept: [ANY_LIST] });
        expect(checkListPlugin({ nestedLists: 'sameKind' }).content?.blocks?.checkItem).toBe(blocks?.checkItem);
    });

    it('leaves out `[~] ` and parses an item in progress from HTML as not done with `inProgress: false`', () => {
        const blocks = checkListContent({ inProgress: false }).blocks;

        expect(matchesOf({ inProgress: false })).not.toContain(IN_PROGRESS_MATCH);
        expect(matchesOf({ inProgress: false })).toContain('[x] ');
        expect(parsedChecked(blocks, 'inProgress')).toEqual({ checked: false });
        expect(parsedChecked(blocks, 'true')).toEqual({ checked: true });
    });

    it('still draws an item stored in progress with `inProgress: false`', () => {
        const item = checkListContent({ inProgress: false }).blocks?.checkItem?.toHtml({ checked: 'inProgress' });

        expect(item?.attrs?.['data-checked']).toBe('inProgress');
    });
});
