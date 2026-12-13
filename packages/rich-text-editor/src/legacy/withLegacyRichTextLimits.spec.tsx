/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { act, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { type RteBlockNode, type RtePlugin } from '#/core';
import { destroyEditors, editorWith, paragraph, text } from '#/editor/engines/prosemirror/testing/testEditor';
import { bulletListPlugin, checkListPlugin, defaultPlugins, numberedListPlugin } from '#/plugins';

import { findUncoveredContent } from '../codecs/findUncoveredContent';
import { RichTextEditor, type RteDocument } from '../index';

import { toLegacyRichText } from './toLegacyRichText';
import { withLegacyRichTextLimits } from './withLegacyRichTextLimits';

declare global {
    // eslint-disable-next-line no-var
    var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const LIST_IN_CHECK_ITEM = 'a bullet or numbered list in a check item';
const CHECK_LIST_IN_LIST_ITEM = 'a check list in a bullet or numbered item';
const IN_PROGRESS_ITEM = 'an item in progress';
type LimitedShape = typeof LIST_IN_CHECK_ITEM | typeof CHECK_LIST_IN_LIST_ITEM | typeof IN_PROGRESS_ITEM;

const IN_PROGRESS = 'inProgress';
const PLAIN_LIST_TYPES = ['bulletList', 'numberedList'];

const limitedPlugins = withLegacyRichTextLimits(defaultPlugins);

/** A stored node as the specs read it, whatever its type. */
type StoredNode = { type?: string; checked?: unknown; children?: StoredNode[] };

type Reach = (plugins: readonly RtePlugin[]) => RteBlockNode[] | null;

type ReachPath = { name: string; reach: Reach };

type EditorView = ReturnType<typeof editorWith>['view'];

type ForbiddenNesting = {
    name: string;
    nested: RteBlockNode;
    diagnostics: ReturnType<typeof toLegacyRichText>['diagnostics'];
};

const checkItem = (label: string, ...nested: RteBlockNode[]): RteBlockNode =>
    ({ type: 'checkItem', checked: false, children: [paragraph(text(label)), ...nested] }) as RteBlockNode;

const inProgressItem = (label: string): RteBlockNode =>
    ({ type: 'checkItem', checked: IN_PROGRESS, children: [paragraph(text(label))] }) as RteBlockNode;

const checkList = (...items: RteBlockNode[]): RteBlockNode => ({ type: 'checkList', children: items }) as RteBlockNode;

const listItem = (label: string, ...nested: RteBlockNode[]): RteBlockNode =>
    ({ type: 'listItem', children: [paragraph(text(label)), ...nested] }) as RteBlockNode;

const bulletList = (...items: RteBlockNode[]): RteBlockNode =>
    ({ type: 'bulletList', children: items }) as RteBlockNode;

const numberedList = (...items: RteBlockNode[]): RteBlockNode =>
    ({ type: 'numberedList', children: items }) as RteBlockNode;

const forbiddenNestings: ForbiddenNesting[] = [
    {
        name: 'a check list in a bullet item',
        nested: bulletList(listItem('item', checkList(checkItem('task')))),
        diagnostics: [{ code: 'lost-block', path: [0, 0, 1] }],
    },
    {
        name: 'a bullet list in a check item',
        nested: checkList(checkItem('task', bulletList(listItem('item')))),
        diagnostics: [{ code: 'lost-block', path: [0, 0] }],
    },
];

const shapesIn = (node: StoredNode): LimitedShape[] => {
    const shapes: LimitedShape[] = [];
    if (node.type === 'checkItem' && node.checked === IN_PROGRESS) {
        shapes.push(IN_PROGRESS_ITEM);
    }
    for (const child of node.children ?? []) {
        if (node.type === 'checkItem' && child.type !== undefined && PLAIN_LIST_TYPES.includes(child.type)) {
            shapes.push(LIST_IN_CHECK_ITEM);
        }
        if (node.type === 'listItem' && child.type === 'checkList') {
            shapes.push(CHECK_LIST_IN_LIST_ITEM);
        }
        shapes.push(...shapesIn(child));
    }
    return shapes;
};

/** The shapes an edit left in the document, which fails when the edit changed nothing to read them from. */
const shapesAfter = (reach: Reach, plugins: readonly RtePlugin[]): LimitedShape[] => {
    const stored = reach(plugins);
    if (stored === null) {
        throw new Error('The edit reported no document.');
    }
    return stored.flatMap((block) => shapesIn(block as StoredNode));
};

const press = (view: EditorView, key: string): boolean => {
    const event = new KeyboardEvent('keydown', { key });
    return view.someProp('handleKeyDown', (handle) => handle(view, event)) === true;
};

const typedAtStart = (blocks: () => RteBlockNode[], before: string, typed: string): Reach => {
    return (plugins) => {
        const editor = editorWith(plugins, blocks());
        editor.caretBefore(before);
        editor.type(typed);
        return editor.stored();
    };
};

const typedInEmptyParagraph = (typed: string): Reach => {
    return (plugins) => {
        const editor = editorWith(plugins, [paragraph()]);
        editor.type(typed);
        return editor.stored();
    };
};

const pasted = (blocks: () => RteBlockNode[], html: string): Reach => {
    return (plugins) => {
        const editor = editorWith(plugins, blocks());
        editor.pasteHTML(html);
        return editor.stored();
    };
};

const toggled = (blocks: () => RteBlockNode[], inside: string, type: 'bulletList' | 'checkList'): Reach => {
    return (plugins) => {
        const editor = editorWith(plugins, blocks());
        editor.caretAfter(inside);
        editor.api.lists.toggle(type);
        return editor.stored();
    };
};

const tabbed = (blocks: () => RteBlockNode[], inside: string): Reach => {
    return (plugins) => {
        const editor = editorWith(plugins, blocks());
        editor.caretAfter(inside);
        expect(press(editor.view, 'Tab')).toBe(true);
        return editor.stored();
    };
};

afterEach(destroyEditors);

describe('a bullet or numbered list in a check item', () => {
    const plainItem = (): RteBlockNode[] => [checkList(checkItem('task'))];
    const emptyItem = (): RteBlockNode[] => [
        checkList({ type: 'checkItem', checked: false, children: [paragraph()] } as RteBlockNode),
    ];
    const nestedCheckList = (): RteBlockNode[] => [checkList(checkItem('outer', checkList(checkItem('inner'))))];
    const typedPrefixes = ['- ', '1. '];

    const paths: ReachPath[] = [
        { name: 'typing "- " at the start of its paragraph', reach: typedAtStart(plainItem, 'task', '- ') },
        { name: 'typing "1. " at the start of its paragraph', reach: typedAtStart(plainItem, 'task', '1. ') },
        {
            name: 'toggling a bullet list in the check list inside it',
            reach: toggled(nestedCheckList, 'inner', 'bulletList'),
        },
        { name: 'pasting HTML for a bullet list', reach: pasted(emptyItem, '<ul><li>pasted</li></ul>') },
        {
            name: 'pasting HTML for a check list whose item holds a bullet list',
            reach: pasted(emptyItem, '<ul data-check-list><li data-checked="false">a<ul><li>b</li></ul></li></ul>'),
        },
    ];

    it.each(paths)('is reached by $name without the function', ({ reach }) => {
        expect(shapesAfter(reach, defaultPlugins)).toContain(LIST_IN_CHECK_ITEM);
    });

    it.each(paths)('is not reached by $name with the function', ({ reach }) => {
        expect(shapesAfter(reach, limitedPlugins)).not.toContain(LIST_IN_CHECK_ITEM);
    });

    it.each(typedPrefixes)('keeps "%s" as text where it would start one', (prefix) => {
        const stored = typedAtStart(plainItem, 'task', prefix)(limitedPlugins);

        expect(stored).toEqual([checkList(checkItem(`${prefix}task`))]);
    });

    it('is not what Tab nests in a check list, with the function', () => {
        const stored = tabbed(() => [checkList(checkItem('one'), checkItem('two'))], 'tw')(limitedPlugins);

        expect(stored).toEqual([checkList(checkItem('one', checkList(checkItem('two'))))]);
    });
});

describe('a check list in a bullet or numbered item', () => {
    const plainItem = (): RteBlockNode[] => [bulletList(listItem('item'))];
    const emptyItem = (): RteBlockNode[] => [bulletList({ type: 'listItem', children: [paragraph()] } as RteBlockNode)];
    const nestedBulletList = (): RteBlockNode[] => [bulletList(listItem('outer', bulletList(listItem('inner'))))];
    const typedPrefixes = ['[] ', '[ ] ', '[x] '];

    const paths: ReachPath[] = [
        { name: 'typing "[] " at the start of its paragraph', reach: typedAtStart(plainItem, 'item', '[] ') },
        { name: 'typing "[ ] " at the start of its paragraph', reach: typedAtStart(plainItem, 'item', '[ ] ') },
        { name: 'typing "[x] " at the start of its paragraph', reach: typedAtStart(plainItem, 'item', '[x] ') },
        {
            name: 'toggling a check list in the bullet list inside it',
            reach: toggled(nestedBulletList, 'inner', 'checkList'),
        },
        {
            name: 'pasting HTML for a check list',
            reach: pasted(emptyItem, '<ul data-check-list><li data-checked="false">pasted</li></ul>'),
        },
    ];

    it.each(paths)('is reached by $name without the function', ({ reach }) => {
        expect(shapesAfter(reach, defaultPlugins)).toContain(CHECK_LIST_IN_LIST_ITEM);
    });

    it.each(paths)('is not reached by $name with the function', ({ reach }) => {
        expect(shapesAfter(reach, limitedPlugins)).not.toContain(CHECK_LIST_IN_LIST_ITEM);
    });

    it.each(typedPrefixes)('keeps "%s" as text where it would start one', (prefix) => {
        const stored = typedAtStart(plainItem, 'item', prefix)(limitedPlugins);

        expect(stored).toEqual([bulletList(listItem(`${prefix}item`))]);
    });

    it('is not what Tab nests in a bullet list, with the function', () => {
        const stored = tabbed(() => [bulletList(listItem('one'), listItem('two'))], 'tw')(limitedPlugins);

        expect(stored).toEqual([bulletList(listItem('one', bulletList(listItem('two'))))]);
    });
});

describe('an item in progress', () => {
    const empty = (): RteBlockNode[] => [paragraph()];
    const started = (): RteDocument =>
        ({ version: 1, blocks: [checkList(inProgressItem('Started'))] }) as unknown as RteDocument;
    const done = (): RteDocument =>
        ({
            version: 1,
            blocks: [checkList({ ...inProgressItem('Started'), checked: true } as RteBlockNode)],
        }) as unknown as RteDocument;
    const teardown: (() => void)[] = [];

    const clickTheCheckbox = (plugins: readonly RtePlugin[]): RteDocument | null => {
        const container = window.document.createElement('div');
        window.document.body.append(container);
        const root = createRoot(container);
        const onChange = vi.fn<(doc: RteDocument) => void>();
        const element: ReactNode = <RichTextEditor value={started()} onChange={onChange} plugins={plugins} />;
        act(() => root.render(element));
        teardown.push(() => {
            act(() => root.unmount());
            container.remove();
        });
        act(() => container.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click());

        return onChange.mock.lastCall?.[0] ?? null;
    };

    const paths: ReachPath[] = [
        { name: 'typing "[~] " in an empty paragraph', reach: typedInEmptyParagraph('[~] x') },
        {
            name: 'pasting HTML for an item in progress',
            reach: pasted(empty, '<ul data-check-list><li data-checked="inProgress">p</li></ul>'),
        },
    ];

    afterEach(() => {
        for (const clean of teardown.splice(0)) {
            clean();
        }
    });

    it.each(paths)('is reached by $name without the function', ({ reach }) => {
        expect(shapesAfter(reach, defaultPlugins)).toContain(IN_PROGRESS_ITEM);
    });

    it.each(paths)('is not reached by $name with the function', ({ reach }) => {
        expect(shapesAfter(reach, limitedPlugins)).not.toContain(IN_PROGRESS_ITEM);
    });

    it('keeps "[~] " as text where it would start one', () => {
        expect(typedInEmptyParagraph('[~] x')(limitedPlugins)).toEqual([paragraph(text('[~] x'))]);
    });

    it('comes in from pasted HTML as not done, with the function', () => {
        const stored = pasted(empty, '<ul data-check-list><li data-checked="inProgress">p</li></ul>')(limitedPlugins);

        expect(stored).toEqual([checkList(checkItem('p'))]);
    });

    it.each([
        ['without', defaultPlugins],
        ['with', limitedPlugins],
    ])('is marked done by a click on a stored one %s the function', (_name, plugins) => {
        expect(clickTheCheckbox(plugins)).toEqual(done());
    });
});

describe('stored content that holds all three shapes', () => {
    const NESTED_BULLET = 'nested bullet';
    const NESTED_TASK = 'nested task';
    const STARTED = 'started';

    const stored = (suffix: string): RteBlockNode[] => [
        checkList(
            checkItem('first', bulletList(listItem(`${NESTED_BULLET}${suffix}`))),
            inProgressItem(`${STARTED}${suffix}`),
        ),
        numberedList(listItem('second', checkList(checkItem(`${NESTED_TASK}${suffix}`)))),
    ];

    const NESTED_BULLET_SELECTOR = 'ul[data-check-list] > li ul:not([data-check-list])';
    const NESTED_CHECK_LIST_SELECTOR = 'ol > li ul[data-check-list]';

    it('loads, shows and reports back unchanged, and stays editable', () => {
        const editor = editorWith(limitedPlugins, stored(''));

        expect(editor.editor.handle.document().blocks).toStrictEqual(stored(''));
        expect(editor.view.dom.querySelector('[data-rte-unknown]')).toBeNull();
        expect(editor.view.dom.querySelector(NESTED_BULLET_SELECTOR)?.textContent).toBe(NESTED_BULLET);
        expect(editor.view.dom.querySelector(NESTED_CHECK_LIST_SELECTOR)?.textContent).toBe(NESTED_TASK);

        editor.caretAfter(NESTED_BULLET);
        editor.type('!');
        editor.caretAfter(NESTED_TASK);
        editor.type('!');
        editor.caretAfter(STARTED);
        editor.type('!');

        expect(editor.stored()).toEqual(stored('!'));
    });

    it.each(forbiddenNestings)('does not report $name as uncovered content', ({ nested }) => {
        expect(findUncoveredContent({ version: 1, blocks: [nested] }, { plugins: limitedPlugins })).toStrictEqual([]);
    });

    it.each(forbiddenNestings)(
        'saves $name as lossy, never refused, after an edit elsewhere',
        ({ nested, diagnostics }) => {
            const editor = editorWith(limitedPlugins, [nested, paragraph(text('plain'))]);

            editor.caretAfter('plain');
            editor.type('!');

            const result = toLegacyRichText(editor.editor.handle.document());

            expect(result.outcome).toBe('lossy');
            expect(result.diagnostics).toEqual(diagnostics);
        },
    );

    it('shows the item in progress as a mixed checkbox', () => {
        const container = window.document.createElement('div');
        window.document.body.append(container);
        const root = createRoot(container);
        const value = { version: 1, blocks: stored('') } as unknown as RteDocument;
        act(() => root.render(<RichTextEditor value={value} plugins={limitedPlugins} />));

        const mixed = [...container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')].filter(
            (checkbox) => checkbox.indeterminate,
        );
        act(() => root.unmount());
        container.remove();

        expect(mixed).toHaveLength(1);
    });
});

describe('withLegacyRichTextLimits', () => {
    it('hands every other plugin back as the same object', () => {
        const others = defaultPlugins.filter(
            (plugin) => !['bullet-list', 'numbered-list', 'check-list'].includes(plugin.id),
        );
        const limited = withLegacyRichTextLimits(others);

        expect(limited).toHaveLength(others.length);
        for (const [index, plugin] of others.entries()) {
            expect(limited[index]).toBe(plugin);
        }
    });

    it('keeps the look of the list plugins', () => {
        const bullets = bulletListPlugin({ look: [{ marker: 'square' }] });
        const numbers = numberedListPlugin({ look: [{ color: 'red' }] });
        const [limitedBullets, limitedNumbers] = withLegacyRichTextLimits([bullets, numbers]);

        expect(bullets.content?.contentProperties).not.toEqual({});
        expect(limitedBullets?.content?.contentProperties).toEqual(bullets.content?.contentProperties);
        expect(limitedNumbers?.content?.contentProperties).toEqual(numbers.content?.contentProperties);
    });

    it('keeps what the host changed on the check list plugin, and drops its rule for an item in progress', () => {
        const host = { ...checkListPlugin(), toolbar: [] };
        const [limited] = withLegacyRichTextLimits([host]);
        const matches = (limited?.inputRules ?? []).flatMap((rule) => {
            if ('match' in rule) {
                return [rule.match];
            }
            return [];
        });

        expect(limited?.toolbar).toEqual([]);
        expect(matches).not.toContain('[~] ');
        expect(matches).toContain('[] ');
    });
});
