/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { PARAGRAPH } from '#/core/model';
import {
    ANY_LIST,
    blockAttributeStyle,
    buildContentRegistry,
    childBlockTypesOf,
    defineBlock,
    defineContent,
    defineMark,
    keptOnlyBlockTypesOf,
} from '#/core/schema';

import { definePlugin } from './plugin';
import { buildPluginRegistry } from './registry';

const UNKNOWN_MODIFIER_HOTKEY = 'Hyper-b';

const bold = defineMark({ toHtml: () => ({ tag: 'strong', children: true }), parse: [] });

const icon = () => null;

const boldPlugin = definePlugin({
    id: 'bold',
    content: defineContent({ marks: { bold } }),
    hotkeys: { [UNKNOWN_MODIFIER_HOTKEY]: { label: 'Bold', run: () => {} } },
    toolbar: [{ icon, label: 'Bold' }],
});

describe('buildContentRegistry', () => {
    it('reads only the content of a plugin with hotkeys and a toolbar', () => {
        const registry = buildContentRegistry([boldPlugin]);

        expect(Object.keys(registry).sort()).toEqual([
            'blockAttributes',
            'blocks',
            'contentClassNames',
            'contentProperties',
            'inlines',
            'itemTypeByList',
            'marks',
        ]);
        expect([...registry.marks.keys()]).toEqual(['bold']);
    });

    it('does not parse hotkeys, which the plugin registry still rejects', () => {
        expect(() => buildContentRegistry([boldPlugin])).not.toThrow();
        expect(() => buildPluginRegistry([boldPlugin])).toThrow(
            `Unknown modifier "Hyper" in hotkey "${UNKNOWN_MODIFIER_HOTKEY}".`,
        );
    });

    it('names the first type of a hand-built plugin with no id', () => {
        // @ts-expect-error a hand-written plugin can leave out the `id`
        expect(() => buildContentRegistry([{ kind: 'plugin', content: defineContent({ marks: { bold } }) }])).toThrow(
            'Plugin has no id: bold',
        );
    });
});

describe('blockAttributeStyle', () => {
    const attributesPlugin = definePlugin({
        id: 'attributes',
        content: defineContent({
            blockAttributes: {
                tone: { style: (value) => ({ color: value }) },
                gap: { style: () => null },
                inset: { style: (value) => ({ 'padding-left': value }) },
            },
        }),
    });
    const registry = buildContentRegistry([attributesPlugin]);

    it('merges the style of every attribute that writes one', () => {
        expect(blockAttributeStyle(registry, { tone: 'red', inset: '4px' })).toEqual({
            color: 'red',
            'padding-left': '4px',
        });
    });

    it('skips an attribute whose style is null for the value', () => {
        expect(blockAttributeStyle(registry, { tone: 'red', gap: 'wide' })).toEqual({ color: 'red' });
    });

    it('skips an attribute that is missing, empty or not a string', () => {
        expect(blockAttributeStyle(registry, { tone: '', inset: 4 })).toEqual({});
    });
});

describe('a block that keeps stored child types', () => {
    const entry = defineBlock({
        content: 'text',
        toHtml: () => ({ tag: 'li', children: true }),
        parse: [{ tag: 'li' }],
    });
    const listOf = (tag: 'ul' | 'ol') =>
        defineBlock({ content: { items: 'entry' }, toHtml: () => ({ tag, children: true }), parse: [{ tag }] });
    const holder = defineBlock({
        content: { blocks: [PARAGRAPH, 'steps'], kept: [ANY_LIST] },
        toHtml: () => ({ tag: 'div', children: true }),
        parse: [{ tag: 'div' }],
    });
    const registry = buildContentRegistry([
        definePlugin({
            id: 'kept',
            content: defineContent({ blocks: { entry, bullets: listOf('ul'), steps: listOf('ol'), holder } }),
        }),
    ]);
    const content = { blocks: [PARAGRAPH, 'steps'], kept: [ANY_LIST] };

    it('holds its blocks first, then every list its kept types expand to, without repeats', () => {
        expect(childBlockTypesOf(content, registry)).toEqual([PARAGRAPH, 'steps', 'bullets']);
    });

    it('names the kept types its blocks do not already allow', () => {
        expect(keptOnlyBlockTypesOf(content, registry)).toEqual(['bullets']);
    });

    it('names none when it keeps nothing', () => {
        expect(keptOnlyBlockTypesOf({ blocks: [PARAGRAPH, ANY_LIST] }, registry)).toEqual([]);
    });
});
