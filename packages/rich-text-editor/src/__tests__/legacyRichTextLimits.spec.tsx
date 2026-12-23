/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { afterEach, describe, expect, it } from 'vitest';

import { defineBlock, defineContent, definePlugin, PARAGRAPH, type RteBlockNode, type RtePlugin } from '#/core';
import { destroyEditors, editorWith, paragraph, text } from '#/editor/engines/prosemirror/testing/testEditor';
import { bulletListPlugin, checkListPlugin, defaultPlugins, numberedListPlugin } from '#/plugins';

import { convertLegacyRichText, parseHtml, toLegacyRichText, withLegacyRichTextLimits } from '../index';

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

const checkItem = (label: string, ...nested: RteBlockNode[]): RteBlockNode =>
    ({ type: 'checkItem', checked: false, children: [paragraph(text(label)), ...nested] }) as RteBlockNode;

const checkList = (...items: RteBlockNode[]): RteBlockNode => ({ type: 'checkList', children: items }) as RteBlockNode;

const listItem = (label: string, ...nested: RteBlockNode[]): RteBlockNode =>
    ({ type: 'listItem', children: [paragraph(text(label)), ...nested] }) as RteBlockNode;

const bulletList = (...items: RteBlockNode[]): RteBlockNode =>
    ({ type: 'bulletList', children: items }) as RteBlockNode;

const numberedList = (...items: RteBlockNode[]): RteBlockNode =>
    ({ type: 'numberedList', children: items }) as RteBlockNode;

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
        const before = editor.editor.handle.document();
        editor.api.lists.toggle(type);
        const current = editor.editor.handle.document();
        if (editor.stored() === null) {
            expect(current).toEqual(before);
        }

        return current.blocks;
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
    const paths: ReachPath[] = [
        { name: 'typing "[~] " in an empty paragraph', reach: typedInEmptyParagraph('[~] x') },
        {
            name: 'pasting HTML for an item in progress',
            reach: pasted(empty, '<ul data-check-list><li data-checked="inProgress">p</li></ul>'),
        },
    ];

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

        expect(stored).toEqual([checkList(checkItem('[~] p'))]);
    });

    it.each([
        '<ul data-check-list><li data-checked="inProgress"><h2>Head</h2></li></ul>',
        '<ul data-check-list><li data-checked="inProgress"><div><h2>Head</h2></div></li></ul>',
    ])('marks the heading of %s itself, with the function', (html) => {
        const stored = pasted(empty, html)(limitedPlugins);

        expect(stored).toEqual([
            checkList({
                type: 'checkItem',
                checked: false,
                children: [{ type: 'textStyle', style: 'heading2', children: [text('[~] Head')] }],
            } as RteBlockNode),
        ]);
        expect(toLegacyRichText({ version: 1, blocks: stored ?? [] }).outcome).toBe('exact');
    });
});

describe('withLegacyRichTextLimits', () => {
    it('keeps a customized regular item when the host reuses the shipped plugin ID', () => {
        const customItem = defineBlock<CustomItemValue>({
            content: { blocks: [PARAGRAPH] },
            defaults: { state: true },
            toHtml: () => ({ tag: 'li', attrs: { 'data-host-item': '' }, children: true }),
            parse: [{ tag: 'li[data-host-item]' }],
        });
        const stock = bulletListPlugin();
        if (stock.content?.blocks === undefined) {
            throw new Error('The shipped list plugin must declare its blocks');
        }

        const host: RtePlugin = {
            ...stock,
            content: { ...stock.content, blocks: { ...stock.content.blocks, listItem: customItem } },
        };
        const [limited] = withLegacyRichTextLimits([host]);

        expect(limited).toBe(host);
        expect(limited?.content?.blocks?.listItem).toBe(customItem);
    });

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

const IMPORTED_CHECKS = '<ul data-check-list><li data-checked="true"><p><strong>done</strong></p></li><li data-checked="inProgress"><p><em>started</em></p></li></ul>';
const CHECKS_WITH_MEANING = [checkList(
    { type: 'checkItem', checked: true, children: [paragraph(text('done', { bold: true }))] } as RteBlockNode,
    { type: 'checkItem', checked: false, children: [paragraph(text('[~] '), text('started', { italic: true }))] } as RteBlockNode,
)];

describe('imported list boundaries', () => {
    it('keeps a checked import distinct in an editor with only checklists', () => {
        const plugins = withLegacyRichTextLimits([checkListPlugin()]);
        const editor = editorWith(plugins, [checkList(checkItem('target'))]);
        editor.caretBefore('target');
        editor.pasteHTML('<ul data-check-list><li data-checked="true">done</li></ul>');

        expect(editor.stored()).toEqual([
            checkList(
                checkItem('target'),
                { type: 'checkItem', checked: true, children: [paragraph(text('done'))] } as RteBlockNode,
            ),
        ]);
        expect(toLegacyRichText(editor.editor.handle.document()).outcome).toBe('exact');
    });

    it('keeps partial list copies and plain text on their existing insertion paths', () => {
        const documents = [defaultPlugins, limitedPlugins].map((plugins) => {
            const source = editorWith(plugins, [checkList(checkItem('selected'))]);
            source.select('selected');
            const html = source.view.serializeForClipboard(source.view.state.selection.content()).dom.innerHTML;
            const target = editorWith(plugins, [paragraph(text('target'))]);
            target.caretBefore('target');
            target.pasteHTML(html);

            expect(target.stored()).toEqual([checkList(checkItem('selectedtarget'))]);
            target.caretAfter('target');
            target.view.pasteText(' text');

            expect(target.stored()).toEqual([checkList(checkItem('selectedtarget text'))]);

            return target.editor.handle.document();
        });

        expect(documents[1]).toEqual(documents[0]);
    });

    it('keeps checkbox meaning and marks in the public HTML parser', () => {
        expect(parseHtml(IMPORTED_CHECKS, { plugins: limitedPlugins }).blocks).toEqual(CHECKS_WITH_MEANING);
    });

    it('keeps native in-progress HTML parsing', () => {
        const parsed = parseHtml(IMPORTED_CHECKS, { plugins: defaultPlugins });

        expect(JSON.stringify(parsed)).toContain(IN_PROGRESS);
        expect(JSON.stringify(parsed)).not.toContain('[~]');
    });

    it.each(['paste', 'drop'])('keeps complete checked items and target text on external %s', (method) => {
        const editor = editorWith(limitedPlugins, [bulletList(listItem('target'))]);
        editor.caretBefore('target');

        if (method === 'paste') {
            editor.pasteHTML(IMPORTED_CHECKS);
        } else {
            const dataTransfer = new DataTransfer();
            dataTransfer.setData('text/html', IMPORTED_CHECKS);
            editor.view.posAtCoords = () => ({ pos: editor.view.state.selection.from, inside: -1 });
            const event = new Event('drop', { bubbles: true, cancelable: true });
            Object.defineProperty(event, 'dataTransfer', { value: dataTransfer });
            editor.view.dom.dispatchEvent(event);
        }

        expect(editor.stored()).toEqual([...CHECKS_WITH_MEANING, bulletList(listItem('target'))]);
    });

    it('lifts cross-nested lists while keeping the suffix item and checked value', () => {
        const html = '<ul><li>before<ul data-check-list><li data-checked="true">done</li></ul></li><li>after</li></ul>';
        const expected = [
            bulletList(listItem('before')),
            checkList({ type: 'checkItem', checked: true, children: [paragraph(text('done'))] } as RteBlockNode),
            bulletList(listItem('after')),
        ];

        expect(parseHtml(html, { plugins: limitedPlugins }).blocks).toEqual(expected);
        const editor = editorWith(limitedPlugins, [paragraph()]);
        editor.pasteHTML(html);

        expect(editor.stored()).toEqual(expected);
    });

    it.each([
        { blocks: [bulletList(listItem('outer', numberedList(listItem('inner'))))] },
        { blocks: [checkList({ type: 'checkItem', checked: true, children: [
            paragraph(text('outer', { bold: true })),
            checkList(checkItem('inner')),
        ] } as RteBlockNode)] },
    ])('saves and reopens supported nested content through Slate', ({ blocks }) => {
        const editor = editorWith(limitedPlugins, blocks);
        editor.caretAfter('inner');
        editor.type('!');
        expect(editor.view.dom.textContent).toContain('inner!');
        const saved = toLegacyRichText(editor.editor.handle.document());

        expect(saved.outcome).toBe('exact');
        if (saved.outcome === 'not-reversible') {
            throw new Error('The supported document must save');
        }

        const reopened = convertLegacyRichText(JSON.stringify(saved.value));
        expect(reopened.outcome).toBe('exact');
        if (reopened.outcome !== 'exact') {
            throw new Error('The saved document must reopen exactly');
        }

        const reloaded = editorWith(limitedPlugins, reopened.document.blocks);

        expect(reloaded.editor.handle.document()).toEqual(editor.editor.handle.document());
    });
});

const SAME_KIND_HTML = '<ul data-check-list><li data-checked="true"><p><strong>incoming</strong></p></li></ul>';
const INCOMING_ITEM = { type: 'checkItem', checked: true, children: [
    paragraph(text('incoming', { bold: true })),
] } as RteBlockNode;

describe('same-kind attributed items', () => {
    it('pastes copied marked label text at the start without replacing the target label', () => {
        const source = editorWith(limitedPlugins, [checkList(INCOMING_ITEM)]);
        source.select('in');
        const html = source.view.serializeForClipboard(source.view.state.selection.content()).dom.innerHTML;
        const target = {
            type: 'checkItem', checked: true,
            children: [paragraph(text('outer')), checkList(checkItem('existing'))],
        } as RteBlockNode;
        const editor = editorWith(limitedPlugins, [checkList(target)]);
        editor.caretBefore('outer');
        editor.pasteHTML(html);

        const expected = [checkList({
            type: 'checkItem', checked: true,
            children: [paragraph(text('in', { bold: true }), text('outer')), checkList(checkItem('existing'))],
        } as RteBlockNode)];
        expect(editor.stored()).toEqual(expected);
        const saved = toLegacyRichText(editor.editor.handle.document());
        expect(saved.outcome).toBe('exact');
        if (saved.outcome !== 'exact') {
            throw new Error('The partial label paste must save exactly');
        }

        const reopened = convertLegacyRichText(JSON.stringify(saved.value));
        expect(reopened.outcome).toBe('exact');
        if (reopened.outcome !== 'exact') {
            throw new Error('The partial label paste must reopen exactly');
        }

        expect(reopened.document.blocks).toEqual([checkList({
            type: 'checkItem', checked: true,
            children: [
                paragraph(text('in', { bold: true }), text('outer')),
                checkList({ type: 'checkItem', children: [paragraph(text('existing'))] }),
            ],
        } as RteBlockNode)]);
        expect(toLegacyRichText(reopened.document)).toEqual(saved);
        editor.api.history.undo();
        expect(editor.editor.handle.document().blocks).toEqual([checkList(target)]);
    });

    it.each(['empty label', 'existing child list'])(
        'places a complete copied checklist after the target item with %s',
        (targetShape) => {
            const source = editorWith(limitedPlugins, [checkList(INCOMING_ITEM)]);
            const { doc } = source.view.state;
            const html = source.view.serializeForClipboard(doc.slice(0, doc.content.size)).dom.innerHTML;
            const original = checkItem('outer', checkList(checkItem('existing')));
            let target = original;
            if (targetShape === 'empty label') {
                target = { type: 'checkItem', checked: false, children: [paragraph()] } as RteBlockNode;
            }

            const editor = editorWith(limitedPlugins, [checkList(target)]);
            if (targetShape === 'existing child list') {
                editor.caretAfter('ou');
            }

            editor.pasteHTML(html);

            const expected = [checkList(target, INCOMING_ITEM)];
            expect(editor.stored()).toEqual(expected);
            const saved = toLegacyRichText(editor.editor.handle.document());
            expect(saved.outcome).toBe('exact');
            if (saved.outcome !== 'exact') {
                throw new Error('The complete copied list must save exactly');
            }

            const reopened = convertLegacyRichText(JSON.stringify(saved.value));
            expect(reopened.outcome).toBe('exact');
            if (reopened.outcome !== 'exact') {
                throw new Error('The complete copied list must reopen exactly');
            }

            expect(toLegacyRichText(reopened.document)).toEqual(saved);
            const reloaded = editorWith(limitedPlugins, reopened.document.blocks);
            expect(reloaded.view.dom.textContent).toBe(editor.view.dom.textContent);
            const [reopenedList] = reopened.document.blocks;
            if (reopenedList?.type !== 'checkList') {
                throw new Error('The copied items must remain in a checklist');
            }

            expect(reopenedList.children[1]).toEqual(INCOMING_ITEM);
            editor.api.history.undo();
            expect(editor.editor.handle.document().blocks).toEqual([checkList(target)]);
        },
    );

    it.each(['[] ', '[x] '])('keeps %s in the label and saves it exactly', (prefix) => {
        const editor = editorWith(limitedPlugins, [checkList(checkItem('outer'))]);
        editor.caretBefore('outer');
        editor.type(prefix);

        expect(editor.stored()).toEqual([checkList(checkItem(`${prefix}outer`))]);
        const saved = toLegacyRichText(editor.editor.handle.document());
        expect(saved.outcome).toBe('exact');
        if (saved.outcome !== 'exact') {
            throw new Error('The literal label must save exactly');
        }

        const reopened = convertLegacyRichText(JSON.stringify(saved.value));
        expect(reopened.outcome).toBe('exact');
        if (reopened.outcome !== 'exact') {
            throw new Error('The literal label must reopen exactly');
        }

        expect(reopened.document.blocks).toEqual([
            checkList({ type: 'checkItem', children: [paragraph(text(`${prefix}outer`))] }),
        ]);
        expect(toLegacyRichText(reopened.document)).toEqual(saved);
    });

    it.each([
        { position: 'start', method: 'paste' },
        { position: 'middle', method: 'paste' },
        { position: 'end', method: 'paste' },
        { position: 'start', method: 'drop' },
        { position: 'middle', method: 'drop' },
        { position: 'end', method: 'drop' },
    ])('places imported items after an item with an existing subtree at $position on $method', ({ position, method }) => {
        const original = [checkList(checkItem('outer', checkList(checkItem('existing'))))];
        const editor = editorWith(limitedPlugins, original);
        if (position === 'start') {
            editor.caretBefore('outer');
        } else if (position === 'middle') {
            editor.caretAfter('ou');
        } else {
            editor.caretAfter('outer');
        }

        if (method === 'paste') {
            editor.pasteHTML(SAME_KIND_HTML);
        } else {
            const dataTransfer = new DataTransfer();
            dataTransfer.setData('text/html', SAME_KIND_HTML);
            editor.view.posAtCoords = () => ({ pos: editor.view.state.selection.from, inside: -1 });
            const event = new Event('drop', { bubbles: true, cancelable: true });
            Object.defineProperty(event, 'dataTransfer', { value: dataTransfer });
            editor.view.dom.dispatchEvent(event);
        }

        expect(editor.stored()).toEqual([
            checkList(checkItem('outer', checkList(checkItem('existing'))), INCOMING_ITEM),
        ]);
        const saved = toLegacyRichText(editor.editor.handle.document());
        expect(saved.outcome).toBe('exact');
        if (saved.outcome !== 'exact') {
            throw new Error('The imported items must save exactly');
        }

        const reopened = convertLegacyRichText(JSON.stringify(saved.value));
        expect(reopened.outcome).toBe('exact');
        if (reopened.outcome !== 'exact') {
            throw new Error('The imported items must reopen exactly');
        }

        expect(reopened.document.blocks).toEqual([
            checkList(
                { type: 'checkItem', children: [
                    paragraph(text('outer')),
                    checkList({ type: 'checkItem', children: [paragraph(text('existing'))] }),
                ] },
                INCOMING_ITEM,
            ),
        ]);
        expect(toLegacyRichText(reopened.document)).toEqual(saved);
        editor.api.history.undo();
        expect(editor.editor.handle.document().blocks).toEqual(original);
    });

    it('allows a nested import after the complete label when no child list exists', () => {
        const editor = editorWith(limitedPlugins, [checkList(checkItem('outer'))]);
        editor.caretAfter('outer');
        editor.pasteHTML(SAME_KIND_HTML);

        expect(editor.stored()).toEqual([checkList(checkItem('outer', checkList(INCOMING_ITEM)))]);
        expect(toLegacyRichText(editor.editor.handle.document()).outcome).toBe('exact');
    });

    it.each(['paste', 'drop'])('keeps complete regular-list %s placement unchanged in a mixed editor', (method) => {
        const results = [defaultPlugins, limitedPlugins].map((plugins) => {
            const editor = editorWith(plugins, [bulletList(listItem('target'))]);
            editor.caretAfter('tar');
            const html = '<ul><li>incoming</li></ul>';
            if (method === 'paste') {
                editor.pasteHTML(html);
            } else {
                const dataTransfer = new DataTransfer();
                dataTransfer.setData('text/html', html);
                editor.view.posAtCoords = () => ({ pos: editor.view.state.selection.from, inside: -1 });
                const event = new Event('drop', { bubbles: true, cancelable: true });
                Object.defineProperty(event, 'dataTransfer', { value: dataTransfer });
                editor.view.dom.dispatchEvent(event);
            }

            return editor.stored();
        });

        expect(results[1]).toEqual(results[0]);
    });
});

type CustomItemValue = { state: boolean };

const CUSTOM_LIST = 'customList';
const CUSTOM_ITEM = 'customItem';
const CUSTOM_PREFIX = '>> ';
const CUSTOM_LABEL = 'label';
const customListPlugin = definePlugin({
    id: 'custom-list',
    content: defineContent({
        blocks: {
            [CUSTOM_LIST]: defineBlock({
                content: { items: CUSTOM_ITEM },
                toHtml: () => ({ tag: 'ul', children: true }),
                parse: [{ tag: 'ul' }],
            }),
            [CUSTOM_ITEM]: defineBlock<CustomItemValue>({
                content: { blocks: [PARAGRAPH, CUSTOM_LIST] },
                defaults: { state: false },
                toHtml: () => ({ tag: 'li', children: true }),
                parse: [{ tag: 'li' }],
            }),
        },
    }),
    inputRules: [{ kind: 'list', match: CUSTOM_PREFIX, list: CUSTOM_LIST }],
});

describe('custom attributed lists', () => {
    it('keeps its existing wrapping shortcut when it has not opted in', () => {
        const item = { type: CUSTOM_ITEM, state: false, children: [paragraph(text(CUSTOM_LABEL))] } as RteBlockNode;
        const editor = editorWith(withLegacyRichTextLimits([customListPlugin]), [
            { type: CUSTOM_LIST, children: [item] } as RteBlockNode,
        ]);
        editor.caretBefore(CUSTOM_LABEL);
        editor.type(CUSTOM_PREFIX);

        expect(editor.stored()).toEqual([
            { type: CUSTOM_LIST, children: [
                { type: CUSTOM_ITEM, state: false, children: [
                    { type: CUSTOM_LIST, children: [item] },
                ] },
            ] },
        ]);
    });
});
