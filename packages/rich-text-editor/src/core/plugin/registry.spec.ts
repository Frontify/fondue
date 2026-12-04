/* (c) Copyright Frontify Ltd., all rights reserved. */

import { afterEach, describe, expect, it, vi } from 'vitest';

import { defineBlock, defineContent, defineInline, defineMark, type GridRole, gridSpanOf } from '#/core/schema';

import { EDITOR_SHORTCUTS, type EditorControlApi, type RteSelectionSnapshot } from './commands';
import { definePlugin, type RteInputRule, type RtePlugin } from './plugin';
import { buildPluginRegistry, ownTypeOf } from './registry';

/**
 * The registry is the one place plugins are read: it gathers their
 * declarations, orders what has an order, and rejects what cannot work.
 */

const mark = (nesting?: number) => defineMark({ nesting, toHtml: () => ({ tag: 'span', children: true }), parse: [] });

const textBlock = () => defineBlock({ content: 'text', toHtml: () => ({ tag: 'p', children: true }), parse: [] });

const inline = () => defineInline({ toHtml: () => ({ tag: 'br' }), parse: [] });

const button = () => null;

const icon = () => null;

/** An api whose `marks.toggle` records the type it was given. */
const apiToggling = (toggled: string[]): EditorControlApi =>
    ({
        selection: { get: () => ({ blocks: [] }) },
        marks: { toggle: (type: string) => toggled.push(type) },
    }) as unknown as EditorControlApi;

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
});

describe('the marks of a registry', () => {
    it('are ordered by nesting, lower wrapping higher', () => {
        const registry = buildPluginRegistry([
            definePlugin({ id: 'inner', content: defineContent({ marks: { inner: mark(10) } }) }),
            definePlugin({ id: 'outer', content: defineContent({ marks: { outer: mark(-10) } }) }),
            definePlugin({ id: 'middle', content: defineContent({ marks: { middle: mark() } }) }),
        ]);

        expect([...registry.marks.keys()]).toEqual(['outer', 'middle', 'inner']);
    });

    it('keep the order their plugins were passed in on a tie', () => {
        const registry = buildPluginRegistry([
            definePlugin({ id: 'b', content: defineContent({ marks: { b: mark(1) } }) }),
            definePlugin({ id: 'a', content: defineContent({ marks: { a: mark(1) } }) }),
            definePlugin({ id: 'c', content: defineContent({ marks: { c: mark(1) } }) }),
        ]);

        expect([...registry.marks.keys()]).toEqual(['b', 'a', 'c']);
    });

    it('exclude each other when only one names the other', () => {
        const excluding = defineMark({
            excludes: ['plain', 'unmounted'],
            toHtml: () => ({ tag: 'span', children: true }),
            parse: [],
        });
        const registry = buildPluginRegistry([
            definePlugin({ id: 'excluding', content: defineContent({ marks: { excluding } }) }),
            definePlugin({ id: 'plain', content: defineContent({ marks: { plain: mark() } }) }),
            definePlugin({ id: 'other', content: defineContent({ marks: { other: mark() } }) }),
        ]);

        expect(registry.marks.get('excluding')?.excludes).toEqual(['plain']);
        expect(registry.marks.get('plain')?.excludes).toEqual(['excluding']);
        expect(registry.marks.get('other')?.excludes).toBeUndefined();
        expect(excluding.excludes).toEqual(['plain', 'unmounted']);
    });
});

describe('the typing rules of a registry', () => {
    it('put mark rules first, longest delimiter first, and keep everything else as declared', () => {
        const italic: RteInputRule = { kind: 'mark', key: 'italic', delimiter: '*' };
        const bold: RteInputRule = { kind: 'mark', key: 'bold', delimiter: '**' };
        const bullets: RteInputRule = { kind: 'list', match: '- ', list: 'bulletList' };
        const heading: RteInputRule = { kind: 'block', match: '# ', block: 'heading' };

        const registry = buildPluginRegistry([
            definePlugin({ id: 'bullets', inputRules: [bullets] }),
            definePlugin({ id: 'italic', inputRules: [italic] }),
            definePlugin({ id: 'heading', inputRules: [heading] }),
            definePlugin({ id: 'bold', inputRules: [bold] }),
        ]);

        expect(registry.inputRules).toEqual([bold, italic, bullets, heading]);
    });
});

describe('the paste handlers of a registry', () => {
    it('are collected in the order plugins were passed', () => {
        const first = () => false;
        const second = () => true;

        const registry = buildPluginRegistry([
            definePlugin({ id: 'a', onPaste: first }),
            definePlugin({ id: 'none' }),
            definePlugin({ id: 'b', onPaste: second }),
        ]);

        expect(registry.pasteHandlers).toEqual([first, second]);
    });
});

describe('a type declared twice', () => {
    it('is an error when two plugins declare different blocks under it', () => {
        const plugins: RtePlugin[] = [
            definePlugin({ id: 'a', content: defineContent({ blocks: { callout: textBlock() } }) }),
            definePlugin({ id: 'b', content: defineContent({ blocks: { callout: textBlock() } }) }),
        ];

        expect(() => buildPluginRegistry(plugins)).toThrow(
            'Duplicate block type "callout": declared by plugin "a" and plugin "b".',
        );
    });

    it('is an error for marks and inlines alike', () => {
        expect(() =>
            buildPluginRegistry([
                definePlugin({ id: 'a', content: defineContent({ marks: { highlight: mark() } }) }),
                definePlugin({ id: 'b', content: defineContent({ marks: { highlight: mark() } }) }),
            ]),
        ).toThrow('Duplicate mark type "highlight": declared by plugin "a" and plugin "b".');
        expect(() =>
            buildPluginRegistry([
                definePlugin({ id: 'a', content: defineContent({ inlines: { embed: inline() } }) }),
                definePlugin({ id: 'b', content: defineContent({ inlines: { embed: inline() } }) }),
            ]),
        ).toThrow('Duplicate inline type "embed": declared by plugin "a" and plugin "b".');
    });

    it('is an error for block attributes too', () => {
        const attribute = () => ({ style: (value: string) => ({ 'text-align': value }), parse: () => null });

        expect(() =>
            buildPluginRegistry([
                definePlugin({ id: 'a', content: defineContent({ blockAttributes: { align: attribute() } }) }),
                definePlugin({ id: 'b', content: defineContent({ blockAttributes: { align: attribute() } }) }),
            ]),
        ).toThrow('Duplicate block attribute "align": declared by plugin "a" and plugin "b".');
    });

    it('is an error when a plugin replaces the paragraph the editor brings', () => {
        expect(() =>
            buildPluginRegistry([
                definePlugin({ id: 'a', content: defineContent({ blocks: { paragraph: textBlock() } }) }),
            ]),
        ).toThrow('Duplicate block type "paragraph": built into the editor and declared by plugin "a".');
    });

    it('is fine when it is the very same definition, the way both list plugins share their item', () => {
        const shared = textBlock();

        const registry = buildPluginRegistry([
            definePlugin({ id: 'a', content: defineContent({ blocks: { item: shared } }) }),
            definePlugin({ id: 'b', content: defineContent({ blocks: { item: shared } }) }),
        ]);

        expect(registry.blocks.get('item')).toBe(shared);
    });
});

describe('a node value', () => {
    it('declares defaults typed by the value, for marks and inlines too', () => {
        const colour = defineMark<{ color: string }>({
            defaults: { color: 'inherit' },
            toHtml: ({ color }) => ({ tag: 'span', attrs: { style: { color } }, children: true }),
            parse: [],
        });
        const embed = defineInline<{ provider: string }>({
            defaults: { provider: 'figma' },
            toHtml: ({ provider }) => ({ tag: 'span', children: provider }),
            parse: [],
        });
        defineMark<{ color: string }>({
            // @ts-expect-error defaults must have the value's shape
            defaults: { colour: 'red' },
            toHtml: () => ({ tag: 'span', children: true }),
            parse: [],
        });

        // @ts-expect-error `tag` is the shorthand for `toHtml` and `parse`, so it excludes `toHtml`
        defineMark({ tag: 'b', toHtml: () => ({ tag: 'b', children: true }) });

        expect(colour.defaults).toEqual({ color: 'inherit' });
        expect(embed.defaults).toEqual({ provider: 'figma' });
    });
});

describe('the block commands of a registry', () => {
    const command = (id: string, group: 'turnInto' | 'insert' = 'turnInto') => ({
        id,
        label: id,
        group,
        run: () => {},
    });

    it('are collected in plugin order', () => {
        const registry = buildPluginRegistry([
            definePlugin({ id: 'a', commands: [command('one'), command('two', 'insert')] }),
            definePlugin({ id: 'b' }),
            definePlugin({ id: 'c', commands: [command('three')] }),
        ]);

        expect(registry.commands.map(({ id }) => id)).toEqual(['one', 'two', 'three']);
    });

    it('may not share an id across plugins', () => {
        expect(() =>
            buildPluginRegistry([
                definePlugin({ id: 'a', commands: [command('same')] }),
                definePlugin({ id: 'b', commands: [command('same')] }),
            ]),
        ).toThrow('Duplicate command id "same": declared by plugin "a" and plugin "b".');
    });
});

describe('where a toolbar entry goes in the floating bar', () => {
    const placementOf = (plugin: RtePlugin, floating?: 'inline' | 'hidden') =>
        buildPluginRegistry([
            { ...plugin, toolbar: [{ toggles: onlyType(plugin), label: 'Label', render: button, floating }] },
        ]).toolbarItems[0]?.floating;
    const onlyType = (plugin: RtePlugin) => Object.keys({ ...plugin.content?.marks, ...plugin.content?.blocks })[0];

    it('is inline for a mark', () => {
        expect(placementOf(definePlugin({ id: 'bold', content: defineContent({ marks: { bold: mark() } }) }))).toBe(
            'inline',
        );
    });

    it('is hidden for anything else, which reaches the bar through commands', () => {
        expect(
            placementOf(definePlugin({ id: 'quote', content: defineContent({ blocks: { quote: textBlock() } }) })),
        ).toBe('hidden');
        expect(
            buildPluginRegistry([
                definePlugin({
                    id: 'mention',
                    content: defineContent({ inlines: { mention: inline() } }),
                    toolbar: [{ label: 'Label', render: button }],
                }),
            ]).toolbarItems[0]?.floating,
        ).toBe('hidden');
        expect(
            buildPluginRegistry([definePlugin({ id: 'nothing', toolbar: [{ label: 'Label', render: button }] })])
                .toolbarItems[0]?.floating,
        ).toBe('hidden');
    });

    it('is what the entry says, over the default', () => {
        expect(
            placementOf(definePlugin({ id: 'bold', content: defineContent({ marks: { bold: mark() } }) }), 'hidden'),
        ).toBe('hidden');
        expect(
            placementOf(
                definePlugin({ id: 'quote', content: defineContent({ blocks: { quote: textBlock() } }) }),
                'inline',
            ),
        ).toBe('inline');
        expect(
            buildPluginRegistry([
                definePlugin({ id: 'align', toolbar: [{ label: 'Label', render: button, floating: 'inline' }] }),
            ]).toolbarItems[0]?.floating,
        ).toBe('inline');
    });
});

describe('plugins sharing an id', () => {
    it('are reported, and their toolbar controls still keyed apart', () => {
        const registry = buildPluginRegistry([
            definePlugin({ id: 'same', toolbar: [{ label: 'Label', render: button }] }),
            definePlugin({ id: 'other', toolbar: [{ label: 'Label', render: button }] }),
            definePlugin({ id: 'same', toolbar: [{ label: 'Label', render: button }] }),
        ]);

        expect(registry.duplicateIds).toEqual(['same']);
        expect(registry.toolbarItems.map(({ key }) => key)).toEqual(['same', 'other', 'same#1']);
    });
});

describe('a plugin id', () => {
    it('defaults to the only type its content declares', () => {
        expect(definePlugin({ content: defineContent({ marks: { bold: mark() } }) }).id).toBe('bold');
        expect(definePlugin({ content: defineContent({ inlines: { embed: inline() } }) }).id).toBe('embed');
    });

    it('is what was given, over the default', () => {
        expect(definePlugin({ id: 'strong', content: defineContent({ marks: { bold: mark() } }) }).id).toBe('strong');
    });

    it('is required when the content declares no type, or several, and lists them', () => {
        const several = 'A plugin that declares several types (a, b) needs an `id`.';

        expect(() => definePlugin({})).toThrow('A plugin that declares no type needs an `id`.');
        expect(() => definePlugin({ content: defineContent({ marks: { a: mark(), b: mark() } }) })).toThrow(several);
        expect(() =>
            definePlugin({ content: defineContent({ marks: { a: mark() }, blocks: { b: textBlock() } }) }),
        ).toThrow(several);
    });

    it('cannot be empty', () => {
        expect(() => definePlugin({ id: '', content: defineContent({ marks: { bold: mark() } }) })).toThrow(
            'A plugin `id` cannot be empty.',
        );
    });

    it('rejects a toggled type that only exists on Object.prototype', () => {
        expect(() =>
            buildPluginRegistry([
                definePlugin({ id: 'odd', toolbar: [{ icon, label: 'Odd', toggles: 'constructor' }] }),
            ]),
        ).toThrow('Plugin "odd" toggles "constructor", which its content does not declare.');
    });

    it('is required of a plugin written by hand', () => {
        // @ts-expect-error a hand-written plugin can leave out the `id`
        expect(() => buildPluginRegistry([{ kind: 'plugin', toolbar: [{ icon }] }])).toThrow(
            'Plugin has no id: no type declared',
        );
    });
});

describe('an entry without a known kind', () => {
    it('is an error, not read as a plugin or a content', () => {
        // @ts-expect-error a plain object has no `kind`
        expect(() => buildPluginRegistry([{ id: 'plain', toolbar: [{ icon, label: 'Plain' }] }])).toThrow(
            'Unknown entry kind undefined',
        );
        // @ts-expect-error `kind` is `'plugin'` or `'content'`
        expect(() => buildPluginRegistry([{ kind: 'widget', id: 'widget' }])).toThrow('Unknown entry kind "widget"');
    });
});

describe('the type a toolbar entry toggles', () => {
    const content = defineContent({ marks: { bold: mark() }, blocks: { quote: textBlock() } });

    it('defaults to the only type the content declares', () => {
        const registry = buildPluginRegistry([
            definePlugin({
                id: 'bold',
                content: defineContent({ marks: { bold: mark() } }),
                toolbar: [{ icon, label: 'Bold' }],
            }),
        ]);

        expect(registry.toolbarItems[0]?.own).toEqual({ kind: 'mark', type: 'bold' });
    });

    it('is a text block for a block that keeps its text as written', () => {
        const registry = buildPluginRegistry([
            definePlugin({
                id: 'verbatim',
                content: defineContent({
                    blocks: {
                        verbatim: defineBlock({
                            content: 'code',
                            toHtml: () => ({ tag: 'pre', children: true }),
                            parse: [],
                        }),
                    },
                }),
                toolbar: [{ icon, label: 'Verbatim', menu: {} }],
            }),
        ]);

        expect(registry.toolbarItems[0]?.own).toEqual({ kind: 'textBlock', type: 'verbatim' });
        expect(registry.commands[0]).toMatchObject({ label: 'Verbatim', group: 'turnInto' });
    });

    it('is the one named, among several', () => {
        const registry = buildPluginRegistry([
            definePlugin({
                id: 'both',
                content,
                toolbar: [
                    { toggles: 'quote', icon, label: 'Quote' },
                    { toggles: 'bold', icon, label: 'Bold' },
                ],
            }),
        ]);

        expect(registry.toolbarItems.map(({ own }) => own)).toEqual([
            { kind: 'textBlock', type: 'quote' },
            { kind: 'mark', type: 'bold' },
        ]);
        expect(registry.toolbarItems.map(({ key }) => key)).toEqual(['both', 'both/1']);
    });

    it('is labelled by the entry', () => {
        const registry = buildPluginRegistry([
            definePlugin({
                id: 'both',
                content,
                toolbar: [
                    { toggles: 'quote', icon, label: 'Quote' },
                    { toggles: 'bold', icon, label: 'Strong' },
                ],
            }),
        ]);

        expect(registry.toolbarItems.map(({ label }) => label)).toEqual(['Quote', 'Strong']);
    });

    it('needs a label, which is the control accessible name', () => {
        expect(() =>
            buildPluginRegistry([
                {
                    kind: 'plugin',
                    id: 'bold',
                    content: defineContent({ marks: { bold: mark() } }),
                    // @ts-expect-error -- an entry without a `label` fails typecheck, and still throws for an untyped caller.
                    toolbar: [{ icon }],
                },
            ]),
        ).toThrow('Plugin "bold" has a toolbar entry with no `label`.');
    });

    it('needs a label that is not empty', () => {
        expect(() =>
            buildPluginRegistry([
                definePlugin({
                    id: 'bold',
                    content: defineContent({ marks: { bold: mark() } }),
                    toolbar: [{ icon, label: '' }],
                }),
            ]),
        ).toThrow('Plugin "bold" has a toolbar entry with no `label`.');
    });

    it('is an error when the content does not declare it', () => {
        expect(() =>
            buildPluginRegistry([
                definePlugin({ id: 'both', content, toolbar: [{ toggles: 'italic', icon, label: 'Italic' }] }),
            ]),
        ).toThrow('Plugin "both" toggles "italic", which its content does not declare.');
    });

    it('needs an icon when the entry has no `render`', () => {
        expect(() =>
            buildPluginRegistry([
                {
                    kind: 'plugin',
                    id: 'bold',
                    content: defineContent({ marks: { bold: mark() } }),
                    // @ts-expect-error -- an entry with neither `icon` nor `render` fails typecheck, and still throws for an untyped caller.
                    toolbar: [{ label: 'Bold' }],
                },
            ]),
        ).toThrow('Plugin "bold" has a toolbar entry with no `render` and no `icon`.');
    });

    it('needs a toggleable type when the entry has an icon but no `render`', () => {
        expect(() =>
            buildPluginRegistry([definePlugin({ id: 'nothing', toolbar: [{ icon, label: 'Nothing' }] })]),
        ).toThrow(
            'Plugin "nothing" has a toolbar entry with nothing to toggle: name a mark, list, text block, void block or inline with `toggles`.',
        );
    });
});

describe('the hotkeys of a registry', () => {
    const boldContent = defineContent({ marks: { bold: mark() } });

    it('include the shortcut of a toolbar entry, as a toggle of what it toggles', () => {
        const toggled: string[] = [];
        const registry = buildPluginRegistry([
            definePlugin({ id: 'bold', content: boldContent, toolbar: [{ icon, label: 'Bold', shortcut: 'Mod-b' }] }),
        ]);

        registry.hotkeys.get('Mod-b')?.[0]?.(apiToggling(toggled));

        expect(toggled).toEqual(['bold']);
    });

    it('are an error for a shortcut on an entry with nothing to toggle', () => {
        expect(() =>
            buildPluginRegistry([
                definePlugin({ id: 'custom', toolbar: [{ label: 'Custom', render: () => null, shortcut: 'Mod-b' }] }),
            ]),
        ).toThrow(
            'Plugin "custom" names shortcut "Mod-b" with nothing to toggle: name a mark, list, text block, void block or inline with `toggles`.',
        );
    });

    it('leave a key the plugin binds itself to the plugin, the entry only showing it', () => {
        const own = vi.fn();
        const registry = buildPluginRegistry([
            definePlugin({
                id: 'bold',
                content: boldContent,
                toolbar: [{ icon, label: 'Bold', shortcut: 'Mod-b' }],
                hotkeys: { 'Mod-b': { label: 'Bold', run: own } },
            }),
        ]);

        expect(registry.hotkeys.get('Mod-b')).toEqual([own]);
        expect(registry.toolbarItems[0]?.shortcut).toBe('Mod-b');
    });

    it('need a label, which the keyboard reference names the key by', () => {
        expect(() =>
            buildPluginRegistry([
                {
                    kind: 'plugin',
                    id: 'bold',
                    // @ts-expect-error -- a hotkey without a `label` fails typecheck, and still throws for an untyped caller.
                    hotkeys: { 'Mod-b': { run: () => {} } },
                },
            ]),
        ).toThrow('Plugin "bold" has a hotkey "Mod-b" with no `label`.');
    });

    it('throw for a modifier the grammar does not know', () => {
        expect(() =>
            buildPluginRegistry([
                definePlugin({ id: 'bold', hotkeys: { 'Hyper-b': { label: 'Bold', run: () => {} } } }),
            ]),
        ).toThrow('Unknown modifier "Hyper" in hotkey "Hyper-b".');
    });

    it('need a label that is not empty', () => {
        expect(() =>
            buildPluginRegistry([definePlugin({ id: 'bold', hotkeys: { 'Mod-b': { label: '', run: () => {} } } })]),
        ).toThrow('Plugin "bold" has a hotkey "Mod-b" with no `label`.');
    });
});

describe('the shortcuts of a registry', () => {
    const boldContent = defineContent({ marks: { bold: mark() } });
    const editorRows = Object.values(EDITOR_SHORTCUTS).map(({ key, label }) => ({
        owner: { kind: 'editor' },
        key,
        label,
    }));
    const pluginRow = (pluginId: string, key: string, label: string) => ({
        owner: { kind: 'plugin', pluginId },
        key,
        label,
    });

    it('list the editor first, then the hotkeys of a plugin and the toolbar shortcuts that bind a key, plugin by plugin', () => {
        const registry = buildPluginRegistry([
            definePlugin({
                id: 'bold',
                content: boldContent,
                toolbar: [{ icon, label: 'Bold', shortcut: 'Mod-b' }],
                hotkeys: { 'Alt-x': { label: 'Extra', run: () => {} } },
            }),
            definePlugin({ id: 'break', hotkeys: { 'Shift-Enter': { label: 'Line break', run: () => {} } } }),
        ]);

        expect(registry.shortcuts).toEqual([
            ...editorRows,
            pluginRow('bold', 'Alt-x', 'Extra'),
            pluginRow('bold', 'Mod-b', 'Bold'),
            pluginRow('break', 'Shift-Enter', 'Line break'),
        ]);
    });

    it('list a key the plugin binds and the toolbar shows once, by the hotkey label', () => {
        const registry = buildPluginRegistry([
            definePlugin({
                id: 'bold',
                content: boldContent,
                toolbar: [{ icon, label: 'Bold', shortcut: 'Mod-b' }],
                hotkeys: { 'Mod-b': { label: 'Make bold', run: () => {} } },
            }),
        ]);

        expect(registry.shortcuts).toEqual([...editorRows, pluginRow('bold', 'Mod-b', 'Make bold')]);
    });

    it('name the editor undo and redo keys', () => {
        expect(buildPluginRegistry([]).shortcuts).toEqual(
            expect.arrayContaining([
                { owner: { kind: 'editor' }, key: 'Mod-z', label: 'Undo' },
                { owner: { kind: 'editor' }, key: 'Alt-F10', label: 'Move focus to the toolbar' },
            ]),
        );
    });
});

describe('the menu commands of a toolbar entry', () => {
    const content = defineContent({ blocks: { quote: textBlock() } });

    it("become block commands, ahead of the plugin's own", () => {
        const explicit = { id: 'explicit', label: 'Explicit', group: 'insert' as const, run: () => {} };
        const registry = buildPluginRegistry([
            definePlugin({
                id: 'quote',
                content,
                toolbar: [{ icon, label: 'Quote', menu: { keywords: ['cite'] } }],
                commands: [explicit],
            }),
        ]);

        expect(registry.commands.map(({ id }) => id)).toEqual(['quote', 'explicit']);
        expect(registry.commands[0]).toMatchObject({ label: 'Quote', group: 'turnInto', keywords: ['cite'] });
    });

    it('turn a text block into the type, and know when the selection is in it', () => {
        const types: string[] = [];
        const registry = buildPluginRegistry([
            definePlugin({ id: 'quote', content, toolbar: [{ icon, label: 'Quote', menu: {} }] }),
        ]);
        const command = registry.commands[0];

        command?.run({ blocks: { setType: (type: string) => types.push(type) } } as unknown as EditorControlApi);

        expect(types).toEqual(['quote']);
        expect(command?.isActive?.({ block: { type: 'quote' } } as RteSelectionSnapshot)).toBe(true);
        expect(command?.isActive?.({ block: { type: 'paragraph' } } as RteSelectionSnapshot)).toBe(false);
    });

    it('may not share an id with a command another plugin declares', () => {
        expect(() =>
            buildPluginRegistry([
                definePlugin({ id: 'quote', content, toolbar: [{ icon, label: 'Quote', menu: {} }] }),
                definePlugin({
                    id: 'other',
                    commands: [{ id: 'quote', label: 'Quote', group: 'insert', run: () => {} }],
                }),
            ]),
        ).toThrow('Duplicate command id "quote": declared by plugin "quote" and plugin "other".');
    });

    it('are an error for a type that is neither a block nor an inline to insert', () => {
        expect(() =>
            buildPluginRegistry([
                definePlugin({
                    id: 'bold',
                    content: defineContent({ marks: { bold: mark() } }),
                    toolbar: [{ icon, label: 'Quote', menu: {} }],
                }),
            ]),
        ).toThrow('Plugin "bold" offers a `menu`');
    });
});

describe('a delimiter typing rule', () => {
    it("becomes a mark rule on the plugin's only mark", () => {
        const registry = buildPluginRegistry([
            definePlugin({
                id: 'bold',
                content: defineContent({ marks: { bold: mark() } }),
                inputRules: [{ delimiter: '**' }],
            }),
        ]);

        expect(registry.inputRules).toEqual([{ kind: 'mark', key: 'bold', delimiter: '**' }]);
    });

    it('is an error for a plugin without exactly one mark', () => {
        expect(() => buildPluginRegistry([definePlugin({ id: 'none', inputRules: [{ delimiter: '**' }] })])).toThrow(
            'Plugin "none" has a delimiter rule',
        );
    });
});

describe('the edit views of a registry', () => {
    const view = () => null;

    it('are collected by node type', () => {
        const registry = buildPluginRegistry([
            definePlugin({ id: 'bold', content: defineContent({ marks: { bold: mark() } }), edit: { bold: view } }),
        ]);

        expect(registry.edits.get('bold')).toBe(view);
    });

    it("may not name a type the plugin's content does not declare", () => {
        expect(() =>
            buildPluginRegistry([
                definePlugin({
                    id: 'bold',
                    content: defineContent({ marks: { bold: mark() } }),
                    edit: { italic: view },
                }),
            ]),
        ).toThrow('Plugin "bold" has an edit view for "italic", which its content does not declare.');
    });
});

describe('the drafts of a registry', () => {
    const view = () => null;

    it('are collected by inline type, apart from the content', () => {
        const registry = buildPluginRegistry([definePlugin({ id: 'picker', drafts: { picker: view } })]);

        expect(registry.drafts.get('picker')).toBe(view);
        expect(registry.inlines.has('picker')).toBe(false);
    });

    it('may not name a type that content declares', () => {
        expect(() =>
            buildPluginRegistry([
                definePlugin({ id: 'tag', content: defineContent({ inlines: { tag: inline() } }) }),
                definePlugin({ id: 'picker', drafts: { tag: view } }),
            ]),
        ).toThrow('Plugin "picker" declares a draft "tag", which is also a content type.');
    });

    it('may not be declared by two plugins', () => {
        expect(() =>
            buildPluginRegistry([
                definePlugin({ id: 'first', drafts: { picker: view } }),
                definePlugin({ id: 'second', drafts: { picker: () => null } }),
            ]),
        ).toThrow('Duplicate draft "picker": declared by plugin "first" and plugin "second".');
    });
});

describe('bare content in a registry', () => {
    it('contributes its types, class and properties, and is no plugin', () => {
        const registry = buildPluginRegistry([
            defineContent({
                marks: { bold: mark() },
                contentClassName: 'columns',
                contentProperties: { '--rte-columns': '3' },
            }),
            definePlugin({ id: 'quote', content: defineContent({ blocks: { quote: textBlock() } }) }),
        ]);

        expect([...registry.marks.keys()]).toEqual(['bold']);
        expect(registry.blocks.has('quote')).toBe(true);
        expect(registry.contentClassNames).toEqual(['columns']);
        expect(registry.contentProperties).toEqual({ '--rte-columns': '3' });
        expect(registry.ids).toEqual(['quote']);
    });

    it('is named by its first type when it clashes with another', () => {
        expect(() =>
            buildPluginRegistry([
                defineContent({ marks: { bold: mark() } }),
                definePlugin({ id: 'strong', content: defineContent({ marks: { bold: mark() } }) }),
            ]),
        ).toThrow('Duplicate mark type "bold": declared by plugin "bold" and plugin "strong".');
    });
});

describe('a block made of parts', () => {
    const content = defineContent({
        blocks: {
            outer: defineBlock({
                content: { parts: ['inner'] },
                toHtml: () => ({ tag: 'div', children: true }),
                parse: [],
            }),
            inner: defineBlock({
                content: { blocks: ['paragraph'] },
                toHtml: () => ({ tag: 'div', children: true }),
                parse: [],
            }),
        },
    });

    it('is a container, like a block holding other blocks', () => {
        expect(ownTypeOf(content, 'outer')).toEqual({ kind: 'container', type: 'outer' });
    });

    it('is not a list', () => {
        expect(buildPluginRegistry([definePlugin({ id: 'outer', content })]).itemTypeByList.has('outer')).toBe(false);
    });

    it('cannot be toggled from the toolbar, having nothing a selection turns into', () => {
        expect(() =>
            buildPluginRegistry([
                definePlugin({ id: 'outer', content, toolbar: [{ label: 'Outer', toggles: 'outer', icon }] }),
            ]),
        ).toThrow(/nothing to toggle/);
    });
});

describe('a block laid out as a grid', () => {
    const container = (content: { parts: string[] } | { blocks: string[] } | 'text', gridRole?: GridRole) =>
        defineBlock({ content, gridRole, toHtml: () => ({ tag: 'div', children: true }), parse: [] });

    const gridOf = (blocks: Record<string, ReturnType<typeof container>>) =>
        buildPluginRegistry([definePlugin({ id: 'grid', content: defineContent({ blocks }) })]);

    const shape = {
        outer: container({ parts: ['band'] }, 'grid'),
        band: container({ parts: ['slot', 'head'] }, 'row'),
        slot: container({ blocks: ['paragraph'] }, 'slot'),
        head: container({ blocks: ['paragraph'] }, 'headerSlot'),
    };

    it('accepts rows of slots and header slots holding blocks', () => {
        expect(() => gridOf(shape)).not.toThrow();
    });

    it('rejects a grid or a row whose content is not parts, and a slot that holds no blocks', () => {
        expect(() => gridOf({ ...shape, outer: container({ blocks: ['band'] }, 'grid') })).toThrow(
            'Plugin "grid" makes "outer" a grid, whose content must be `{ parts }`.',
        );
        expect(() => gridOf({ ...shape, slot: container('text', 'slot') })).toThrow(
            'Plugin "grid" makes "slot" a slot, whose content must be `{ blocks }`.',
        );
    });

    it('rejects a part of a grid that is not a row, and a part of a row that is not a slot', () => {
        expect(() =>
            gridOf({
                ...shape,
                outer: container({ parts: ['band', 'plain'] }, 'grid'),
                plain: container({ blocks: [] }),
            }),
        ).toThrow('Plugin "grid" makes "outer" a grid, but its part "plain" is not a row.');
        expect(() => gridOf({ ...shape, band: container({ parts: ['slot', 'outer'] }, 'row') })).toThrow(
            'Plugin "grid" makes "band" a row, but its part "outer" is not a slot.',
        );
    });

    it('rejects a role that is not a grid role, as an untyped plugin can pass', () => {
        // The cast stands in for a JavaScript plugin, which no type checks
        expect(() => gridOf({ ...shape, band: container({ parts: ['slot'] }, 'band' as GridRole) })).toThrow(
            'Plugin "grid" makes "band" a band, which is not a grid role (grid, row, slot, headerSlot).',
        );
    });

    it('rejects a row or a slot placed anywhere but its grid or row', () => {
        expect(() => gridOf({ ...shape, plain: container({ blocks: ['slot'] }) })).toThrow(
            'Plugin "grid" puts "slot", a slot, in "plain", which is not a row.',
        );
        expect(() => gridOf({ ...shape, loose: container({ parts: ['slot'] }, 'row') })).toThrow(
            'Plugin "grid" makes "loose" a row, but no grid holds it.',
        );
    });
});

describe('a slot span', () => {
    it('is a whole number from 1 to 50, read from a number or from markup', () => {
        expect([3, '3', 2.7, 400, '400', 0, -2, 'wide', null, undefined, Number.NaN].map(gridSpanOf)).toEqual([
            3, 3, 2, 50, 50, 1, 1, 1, 1, 1, 1,
        ]);
    });
});
