/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it, vi } from 'vitest';

import {
    buildPluginRegistry,
    defineBlock,
    defineContent,
    definePlugin,
    type EditorControlApi,
    type RteBlockCommand,
    type RteSelectionSnapshot,
} from '#/core';

import { activeCommand, availableCommands, commandsOf, matchCommands } from './blockCommands';

const listBlock = (items: string) =>
    defineBlock({ content: { items }, toHtml: () => ({ tag: 'ul', children: true }), parse: [] });

const itemBlock = () =>
    defineBlock({ content: { blocks: ['paragraph'] }, toHtml: () => ({ tag: 'li', children: true }), parse: [] });

const registry = buildPluginRegistry([
    definePlugin({
        id: 'lists',
        content: defineContent({
            blocks: {
                bulletList: listBlock('listItem'),
                listItem: itemBlock(),
                taskList: listBlock('taskItem'),
                taskItem: itemBlock(),
            },
        }),
    }),
]);

const builtInText = (): RteBlockCommand => {
    const [first] = commandsOf(registry);
    if (first === undefined) {
        throw new Error('The built-in Text command is missing.');
    }

    return first;
};

// The menus hand over label-resolved copies of Text.
const text = { ...builtInText(), label: 'Text' };

const command = (label: string, keywords: string[] = [], group: RteBlockCommand['group'] = 'turnInto') => ({
    id: label,
    label,
    keywords,
    group,
    run: () => {},
});

const commands = [
    text,
    command('Heading 1', ['h1', 'title']),
    command('Heading 2', ['h2']),
    command('Bulleted list', ['ul']),
    command('Column break', [], 'insert'),
];

const labels = (query: string): string[] => matchCommands(commands, query).map(({ label }) => label);

describe('matching commands to what follows the slash', () => {
    it('offers everything for no query', () => {
        expect(labels('')).toHaveLength(commands.length);
    });

    it('matches the start of a word in the label, whatever the case', () => {
        expect(labels('hea')).toEqual(['Heading 1', 'Heading 2']);
        expect(labels('LIST')).toEqual(['Bulleted list']);
        expect(labels('eading')).toEqual([]);
    });

    it('matches the keywords too', () => {
        expect(labels('h2')).toEqual(['Heading 2']);
        expect(labels('tit')).toEqual(['Heading 1']);
    });

    it('needs every word typed to match', () => {
        expect(labels('head 2')).toEqual(['Heading 2']);
        expect(labels('head x')).toEqual([]);
    });
});

describe('the active command', () => {
    it('is the first that says the selection is it', () => {
        const heading = { ...command('Heading 1'), isActive: () => true };

        expect(
            activeCommand([text, heading], {
                kind: 'text' as const,
                grid: null,
                isCollapsed: true,
                text: '',
                block: { type: 'x' },
                blocks: [{ type: 'x' }],
                marks: {},
                history: { canUndo: false, canRedo: false },
            }),
        ).toBe(heading);
    });

    const listCommand = (type: string) => ({
        ...command(type),
        isActive: (selection: RteSelectionSnapshot) => selection.blocks.some((block) => block.type === type),
    });

    // Innermost block first, as the editor reports them.
    const selectionIn = (types: [string, ...string[]]): RteSelectionSnapshot => ({
        kind: 'text',
        grid: null,
        isCollapsed: true,
        text: '',
        block: { type: types[0] },
        blocks: types.map((type) => ({ type })),
        marks: {},
        history: { canUndo: false, canRedo: false },
    });

    it('is the innermost list when lists nest', () => {
        const bullet = listCommand('bulletList');
        const numbered = listCommand('numberedList');
        const selection = selectionIn(['paragraph', 'listItem', 'numberedList', 'listItem', 'bulletList']);

        expect(activeCommand([text, bullet, numbered], selection)).toBe(numbered);
    });

    it('is the built-in Text on a paragraph alone', () => {
        const bullet = listCommand('bulletList');

        expect(activeCommand([text, bullet], selectionIn(['paragraph']))).toBe(text);
    });

    it('is the built-in Text on a paragraph inside a table cell', () => {
        const bullet = listCommand('bulletList');
        const selection = selectionIn(['paragraph', 'tableCell', 'tableRow', 'table']);

        expect(activeCommand([text, bullet], selection)).toBe(text);
    });

    it('is the list rather than Text on a paragraph inside a list item', () => {
        const bullet = listCommand('bulletList');
        const selection = selectionIn(['paragraph', 'listItem', 'bulletList']);

        expect(activeCommand([text, bullet], selection)).toBe(bullet);
    });

    it('is the list on a paragraph in a list inside a table cell', () => {
        const bullet = listCommand('bulletList');
        const selection = selectionIn(['paragraph', 'listItem', 'bulletList', 'tableCell', 'tableRow', 'table']);

        expect(activeCommand([text, bullet], selection)).toBe(bullet);
    });

    it('is nothing on a paragraph inside a list item of a list with no command', () => {
        const selection = selectionIn(['paragraph', 'listItem', 'bulletList']);

        expect(activeCommand([text], selection)).toBeUndefined();
    });

    it('is nothing on a paragraph in a list whose items have their own type', () => {
        const selection = selectionIn(['paragraph', 'taskItem', 'taskList']);

        expect(activeCommand([text], selection)).toBeUndefined();
    });

    it('is nothing on a block no command claims', () => {
        const bullet = listCommand('bulletList');

        expect(activeCommand([text, bullet], selectionIn(['textStyle']))).toBeUndefined();
    });
});

describe('whether a command can run', () => {
    // Only handed through to the command, never called, so an empty api is enough.
    const api = {} as unknown as EditorControlApi;
    const selection: RteSelectionSnapshot = {
        kind: 'text',
        grid: null,
        isCollapsed: true,
        text: '',
        block: { type: 'paragraph' },
        blocks: [{ type: 'paragraph' }],
        marks: {},
        history: { canUndo: false, canRedo: false },
    };

    it('keeps a command that says nothing', () => {
        const always = command('Heading 1');

        expect(availableCommands([always], selection, api)).toEqual([always]);
    });

    it('drops a command that says it cannot run on the selection', () => {
        const limited: RteBlockCommand = {
            ...command('Add section'),
            isAvailable: (current) => current.block?.type !== 'paragraph',
        };

        expect(availableCommands([limited], selection, api)).toEqual([]);
        expect(availableCommands([limited], { ...selection, block: { type: 'heading' } }, api)).toEqual([limited]);
    });

    it('hands the api to the command', () => {
        const isAvailable = vi.fn(() => true);

        availableCommands([{ ...command('Heading 1'), isAvailable }], selection, api);

        expect(isAvailable).toHaveBeenCalledWith(selection, api);
    });
});
