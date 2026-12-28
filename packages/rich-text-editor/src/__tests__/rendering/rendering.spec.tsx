/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    defineContent,
    defineMark,
    definePlugin,
    RichTextRenderer,
    type RteDocument,
    type RteDocumentWith,
    type RtePlugin,
    serializeToHtml,
} from '../../index';
import {
    alignPlugin,
    codeBlockContent,
    codeBlockPlugin,
    columnBreakPlugin,
    defaultContent,
    defaultPlugins,
    linkPlugin,
    mentionPlugin,
    textStyleContent,
} from '../../plugins';
import {
    documentWith,
    UNKNOWN_AROUND_MENTION,
    UNKNOWN_INLINE_CASES,
    UNKNOWN_WITH_NULL_CHILD,
} from '../fixtures/unknownInlines';

// The readonly view and export draw the same tree, so they are tested side by
// side: the renderer as React in the test DOM, export as the string it returns.

declare global {
    // eslint-disable-next-line no-var
    var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const unmounts: (() => void)[] = [];
afterEach(() => {
    for (const unmount of unmounts.splice(0)) {
        act(unmount);
    }
});

const rendered = (element: React.ReactElement): HTMLElement => {
    const container = window.document.createElement('div');
    const root = createRoot(container);
    act(() => root.render(element));
    unmounts.push(() => root.unmount());
    return container;
};

/** Exported HTML, parsed so it can be queried like the rendered DOM. */
const exported = (html: string): HTMLElement => {
    const container = window.document.createElement('div');
    container.innerHTML = html;
    return container;
};

const paragraph = (
    children: Extract<RteDocument['blocks'][number], { type: 'paragraph' }>['children'],
): RteDocument => ({
    version: 1,
    blocks: [{ type: 'paragraph', children }],
});

/** A highlight whose readonly view is a component of its own. */
type HighlightMark = { highlight?: true };
const highlightPlugin: RtePlugin = definePlugin({
    id: 'highlight',
    content: defineContent({
        marks: {
            highlight: defineMark({
                toHtml: () => ({ tag: 'mark', children: true }),
                parse: [{ tag: 'mark' }],
                render: {
                    component: ({ children }) => <span data-highlight-component="">{children}</span>,
                },
            }),
        },
    }),
});
const highlighted: RteDocumentWith<{ mark: HighlightMark }> = {
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ text: 'bright', highlight: true }] }],
};

describe('a mark with a render.component', () => {
    it('is drawn by its component in the readonly view', () => {
        const container = rendered(<RichTextRenderer value={highlighted} plugins={[highlightPlugin]} />);

        expect(container.querySelector('[data-highlight-component]')?.textContent).toBe('bright');
        expect(container.querySelector('mark')).toBeNull();
    });

    it('is drawn by its toHtml in export, never by the component', () => {
        const html = serializeToHtml(highlighted, { plugins: [highlightPlugin] });

        expect(html).toContain('<mark>bright</mark>');
        expect(html).not.toContain('data-highlight-component');
    });
});

describe('marks shared by neighbouring runs', () => {
    // `code` wraps `superscript` in the editor (the registry's nesting order),
    // so the editor draws one code element with the superscript inside it.
    const formula = paragraph([
        { text: 'E = mc', code: true },
        { text: '2', code: true, superscript: true },
        { text: ' tail', code: true },
    ]);

    it('are drawn once around the whole stretch, as the editor draws them', () => {
        for (const container of [
            rendered(<RichTextRenderer value={formula} plugins={defaultContent} />),
            exported(serializeToHtml(formula, { plugins: defaultPlugins })),
        ]) {
            const codes = container.querySelectorAll('code');
            expect(codes).toHaveLength(1);
            expect(codes[0]?.textContent).toBe('E = mc2 tail');
            expect(codes[0]?.querySelector('sup')?.textContent).toBe('2');
        }
    });

    it('make one link of a partly bold link', () => {
        const link = { href: 'https://example.com' };
        const doc = paragraph([
            { text: 'a ', link },
            { text: 'bold', link, bold: true },
            { text: ' link', link },
        ]);

        for (const container of [
            rendered(<RichTextRenderer value={doc} plugins={defaultContent} />),
            exported(serializeToHtml(doc, { plugins: defaultPlugins })),
        ]) {
            expect(container.querySelectorAll('a')).toHaveLength(1);
            expect(container.querySelector('a')?.textContent).toBe('a bold link');
        }
    });

    it('are drawn apart when their values differ', () => {
        const doc = paragraph([
            { text: 'one', link: { href: 'https://one.example' } },
            { text: 'two', link: { href: 'https://two.example' } },
        ]);

        expect(exported(serializeToHtml(doc, { plugins: defaultPlugins })).querySelectorAll('a')).toHaveLength(2);
    });
});

describe('a heading and a quote in the readonly view and in export', () => {
    const doc: RteDocument = {
        version: 1,
        blocks: [
            { type: 'textStyle', style: 'heading2', children: [{ text: 'A heading' }] },
            { type: 'quote', children: [{ text: 'A quote' }] },
            { type: 'textStyle', style: 'heading2', children: [{ text: '' }] },
            { type: 'quote', children: [{ text: '' }] },
        ],
    };

    it('carries dir="auto" when it holds a letter and no dir when it is empty', () => {
        for (const container of [
            rendered(<RichTextRenderer value={doc} plugins={defaultPlugins} />),
            exported(serializeToHtml(doc, { plugins: defaultPlugins })),
        ]) {
            const blocks = [...container.querySelectorAll('h2, blockquote')];

            expect(blocks.map((element) => element.getAttribute('dir'))).toEqual(['auto', 'auto', null, null]);
        }
    });
});

describe('a text block in the readonly view and in export', () => {
    const doc: RteDocument = {
        version: 1,
        blocks: [
            { type: 'paragraph', children: [{ text: 'A paragraph' }] },
            {
                type: 'checkList',
                children: [
                    {
                        type: 'checkItem',
                        checked: true,
                        children: [{ type: 'paragraph', children: [{ text: 'A task' }] }],
                    },
                ],
            },
        ],
    };

    it('takes its direction from its own text, in the readonly view and in export alike', () => {
        for (const container of [
            rendered(<RichTextRenderer value={doc} plugins={defaultPlugins} />),
            exported(serializeToHtml(doc, { plugins: defaultPlugins })),
        ]) {
            expect(container.querySelector('p')?.getAttribute('dir')).toBe('auto');
            expect(container.querySelector('[data-check-list] li p')?.getAttribute('dir')).toBe('auto');
            expect(container.querySelector('[data-check-list]')?.hasAttribute('dir')).toBe(false);
            expect(container.querySelector('[data-check-list] li')?.hasAttribute('dir')).toBe(false);
        }
    });
});

describe('a text block with no letter in the readonly view and in export', () => {
    const doc: RteDocument = {
        version: 1,
        blocks: [
            { type: 'paragraph', children: [{ text: '' }] },
            { type: 'paragraph', children: [{ text: '123 \u2013 456' }] },
            { type: 'paragraph', children: [{ text: '\u05E9\u05DC\u05D5\u05DD 1' }] },
        ],
    };

    it('carries no dir, while one with a letter carries dir="auto"', () => {
        for (const container of [
            rendered(<RichTextRenderer value={doc} plugins={defaultPlugins} />),
            exported(serializeToHtml(doc, { plugins: defaultPlugins })),
        ]) {
            const paragraphs = [...container.querySelectorAll('p')];

            expect(paragraphs.map((element) => element.getAttribute('dir'))).toEqual([null, null, 'auto']);
        }
    });
});

describe('a line break at the end of a block', () => {
    const doc = paragraph([{ text: 'line' }, { type: 'break' }]);

    it('keeps the empty line after it open, as the editor does', () => {
        for (const container of [
            rendered(<RichTextRenderer value={doc} plugins={defaultContent} />),
            exported(serializeToHtml(doc, { plugins: defaultPlugins })),
        ]) {
            expect(container.querySelectorAll('p > br')).toHaveLength(2);
        }
    });

    it('adds nothing when the break sits mid-block', () => {
        const midBlock = paragraph([{ text: 'one' }, { type: 'break' }, { text: 'two' }]);

        expect(exported(serializeToHtml(midBlock, { plugins: defaultPlugins })).querySelectorAll('br')).toHaveLength(1);
    });
});

describe('a code block in a reading view and in export', () => {
    const withCodeBlockContent = [...defaultContent, codeBlockContent];
    const withCodeBlockPlugins = [...defaultPlugins, codeBlockPlugin()];

    const doc: RteDocument = {
        version: 1,
        blocks: [{ type: 'codeBlock', language: 'ts', children: [{ text: 'const a = "<b>" && *c*;\n  b' }] }],
    };

    it('draws a pre holding a code element with the language class and the text as written', () => {
        for (const container of [
            rendered(<RichTextRenderer value={doc} plugins={withCodeBlockContent} />),
            exported(serializeToHtml(doc, { plugins: withCodeBlockPlugins })),
        ]) {
            const code = container.querySelector('pre > code');
            expect(code?.className).toBe('language-ts');
            expect(code?.textContent).toBe('const a = "<b>" && *c*;\n  b');
            expect(code?.children).toHaveLength(0);
        }
    });

    it('draws an empty block as an empty code element', () => {
        const empty: RteDocument = { version: 1, blocks: [{ type: 'codeBlock', children: [] }] };

        for (const container of [
            rendered(<RichTextRenderer value={empty} plugins={withCodeBlockContent} />),
            exported(serializeToHtml(empty, { plugins: withCodeBlockPlugins })),
        ]) {
            expect(container.querySelector('pre > code')?.textContent).toBe('');
        }
    });

    it('draws only the children that hold text', () => {
        const odd = {
            version: 1,
            blocks: [{ type: 'codeBlock', children: [{ text: 5 }, { type: 'mention' }, { text: 'ok' }] }],
        } as unknown as RteDocument;

        for (const container of [
            rendered(<RichTextRenderer value={odd} plugins={withCodeBlockContent} />),
            exported(serializeToHtml(odd, { plugins: withCodeBlockPlugins })),
        ]) {
            expect(container.querySelector('pre > code')?.textContent).toBe('ok');
        }
    });

    it('draws an empty code element when the children are not a list', () => {
        const odd = { version: 1, blocks: [{ type: 'codeBlock', children: 'x' }] } as unknown as RteDocument;

        expect(
            exported(serializeToHtml(odd, { plugins: withCodeBlockPlugins })).querySelector('pre > code')?.textContent,
        ).toBe('');
    });
});

describe('the element a document sits in', () => {
    const plugins = [...defaultPlugins, columnBreakPlugin({ columns: 3, gap: '24px' })];
    const doc = paragraph([{ text: 'Hello' }]);

    it('is the same in the readonly view and in export: document class, content classes, custom properties', () => {
        const view = rendered(<RichTextRenderer value={doc} plugins={plugins} />).firstElementChild;
        const exportRoot = exported(serializeToHtml(doc, { plugins })).firstElementChild;

        for (const root of [view, exportRoot]) {
            expect(root?.tagName).toBe('DIV');
            expect(root?.querySelector('p')?.textContent).toBe('Hello');
            expect((root as HTMLElement | null)?.style.getPropertyValue('--rte-columns')).toBe('3');
            expect((root as HTMLElement | null)?.style.getPropertyValue('--rte-column-gap')).toBe('24px');
        }
        expect(exportRoot?.className).toBe(view?.className);
        // The document's own class, the text style content's and the column layout's.
        expect(view?.classList.length).toBe(3);
    });

    it('lays one column out as auto and more columns by their count', () => {
        const oneColumn = rendered(
            <RichTextRenderer value={doc} plugins={[...defaultPlugins, columnBreakPlugin({ columns: 1 })]} />,
        ).firstElementChild;
        const twoColumns = rendered(
            <RichTextRenderer value={doc} plugins={[...defaultPlugins, columnBreakPlugin({ columns: 2 })]} />,
        ).firstElementChild;

        expect((oneColumn as HTMLElement | null)?.style.getPropertyValue('--rte-column-layout')).toBe('auto');
        expect((twoColumns as HTMLElement | null)?.style.getPropertyValue('--rte-column-layout')).toBe('2');
    });

    it('carries the id and the test id the host gives it', () => {
        const root = rendered(
            <RichTextRenderer id="doc-1" value={doc} plugins={plugins} data-test-id="reading-view" />,
        ).firstElementChild;

        expect(root?.getAttribute('id')).toBe('doc-1');
        expect(root?.getAttribute('data-test-id')).toBe('reading-view');
    });

    it('has no id or test id when the host gives none', () => {
        const root = rendered(<RichTextRenderer value={doc} plugins={plugins} />).firstElementChild;
        const withUndefined = rendered(
            <RichTextRenderer id={undefined} value={doc} plugins={plugins} data-test-id={undefined} />,
        ).firstElementChild;

        expect([...(root?.getAttributeNames() ?? [])].sort()).toEqual(['class', 'style']);
        expect(root?.outerHTML).toBe(withUndefined?.outerHTML);
    });

    it('is left out of export with wrap: false', () => {
        expect(serializeToHtml(doc, { plugins, wrap: false })).toBe('<p dir="auto">Hello</p>');
    });
});

describe('host looks given only as content', () => {
    const doc = paragraph([{ text: 'Hello' }]);
    const look = { body: { fontSize: '17px' }, heading1: { color: 'red' } };

    it('reach the readonly view and export without the text style plugin', () => {
        const plugins = [textStyleContent({ look })];
        const view = rendered(<RichTextRenderer value={doc} plugins={plugins} />).firstElementChild;
        const exportRoot = exported(serializeToHtml(doc, { plugins })).firstElementChild;

        for (const root of [view, exportRoot]) {
            expect((root as HTMLElement | null)?.style.getPropertyValue('--rte-body-font-size')).toBe('17px');
            expect((root as HTMLElement | null)?.style.getPropertyValue('--rte-heading1-color')).toBe('red');
        }
    });

    it('reach the readonly view when added after the default content', () => {
        const plugins = [...defaultContent, textStyleContent({ look })];
        const view = rendered(<RichTextRenderer value={doc} plugins={plugins} />).firstElementChild;

        expect((view as HTMLElement | null)?.style.getPropertyValue('--rte-body-font-size')).toBe('17px');
    });
});

describe('a mark stored as false or null', () => {
    // A host flipping a mark off by value rather than removing the key.
    const doc = paragraph([{ text: 'plain', bold: false, italic: null } as unknown as { text: string }]);

    it('is not carried: the text is drawn bare', () => {
        for (const container of [
            rendered(<RichTextRenderer value={doc} plugins={defaultContent} />),
            exported(serializeToHtml(doc, { plugins: defaultPlugins })),
        ]) {
            expect(container.querySelector('strong, em')).toBeNull();
            expect(container.querySelector('p')?.textContent).toBe('plain');
        }
    });
});

describe('a node no plugin defines', () => {
    // Stored by a plugin this view was not given, or by a newer version.
    const doc = {
        version: 1,
        blocks: [
            {
                type: 'paragraph',
                children: [{ text: 'before ' }, { type: 'embed', id: 'x' }, { text: 'after', glow: true }],
            },
            { type: 'callout', children: [{ text: 'inside a callout' }] },
            { type: 'tabs', children: [{ type: 'paragraph', children: [{ text: 'in a tab' }] }] },
            { type: 'divider' },
        ],
    } as unknown as RteDocument;

    it('keeps the rest of the document and the text it holds', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

        for (const container of [
            rendered(<RichTextRenderer value={doc} plugins={defaultContent} />),
            exported(serializeToHtml(doc, { plugins: defaultPlugins, wrap: false })),
        ]) {
            expect(container.textContent).toBe('before afterinside a calloutin a tab');
            // The unknown container keeps its known block inside a plain `div`.
            const inDiv = container.querySelectorAll('div > p');
            expect(inDiv[inDiv.length - 1]?.textContent).toBe('in a tab');
        }
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('Unknown block type "callout"'));
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('Unknown inline type "embed"'));
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('Unknown mark type "glow"'));
        warn.mockRestore();
    });
});

describe('an inline no plugin defines', () => {
    const MENTION_MARKUP = '[data-mention-id="jane"]';
    const plugins = [...defaultPlugins, mentionPlugin({ items: [] })];

    beforeEach(() => {
        vi.spyOn(console, 'warn').mockImplementation(() => {});
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it.each(UNKNOWN_INLINE_CASES)('draws %s between the text around it', (_name, inline, expected) => {
        const container = rendered(<RichTextRenderer value={documentWith(inline)} plugins={plugins} />);

        expect(container.textContent).toContain(`Before ${expected} after`);
    });

    it('draws the text run beside a child that is not an object', () => {
        const container = rendered(
            <RichTextRenderer value={documentWith(UNKNOWN_WITH_NULL_CHILD)} plugins={plugins} />,
        );

        expect(container.textContent).toContain('Before Read more after');
    });

    it('draws a known inline in its children through the plugin that defines it', () => {
        const container = rendered(<RichTextRenderer value={documentWith(UNKNOWN_AROUND_MENTION)} plugins={plugins} />);

        expect(container.querySelector(MENTION_MARKUP)).not.toBeNull();
    });
});

describe('a list holding a block no plugin defines among its items', () => {
    const item = (children: unknown[]) => ({ type: 'listItem', children: [{ type: 'paragraph', children }] });
    const doc = {
        version: 1,
        blocks: [
            {
                type: 'numberedList',
                children: [
                    item([{ text: 'one' }]),
                    { type: 'callout', children: [{ text: 'two' }] },
                    item([{ text: 'three', link: { href: 'https://example.com' } }]),
                ],
            },
        ],
    } as unknown as RteDocument;

    it('draws the block as an item of its own, keeping the known items as they are', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

        for (const container of [
            rendered(<RichTextRenderer value={doc} plugins={defaultContent} />),
            exported(serializeToHtml(doc, { plugins: defaultPlugins, wrap: false })),
        ]) {
            expect(container.querySelectorAll('ol > :not(li)')).toHaveLength(0);
            expect([...container.querySelectorAll('ol > li')].map((li) => li.textContent)).toEqual([
                'one',
                'two',
                'three',
            ]);
            expect(container.querySelector('ol > li a')?.getAttribute('href')).toBe('https://example.com');
        }
        warn.mockRestore();
    });
});

describe('a link in a reading view and in export', () => {
    it('opens a new tab with its target and rel, and adds no text of its own', () => {
        const doc = paragraph([{ text: 'new', link: { href: 'https://example.com', openInNewTab: true } }]);

        for (const container of [
            rendered(<RichTextRenderer value={doc} plugins={defaultContent} />),
            exported(serializeToHtml(doc, { plugins: defaultPlugins })),
        ]) {
            const anchor = container.querySelector('a');
            expect(anchor?.textContent).toBe('new');
            expect(anchor?.getAttribute('target')).toBe('_blank');
            expect(anchor?.getAttribute('rel')).toBe('noopener noreferrer');
        }
    });

    it('keeps a focused link in the reading view focused when its parent renders again with a new link plugin', () => {
        const doc = paragraph([{ text: 'docs', link: { href: 'https://example.com' } }]);
        const container = window.document.createElement('div');
        window.document.body.append(container);
        const root = createRoot(container);
        act(() => root.render(<RichTextRenderer value={doc} plugins={[linkPlugin()]} />));
        container.querySelector('a')?.focus();

        act(() => root.render(<RichTextRenderer value={doc} plugins={[linkPlugin()]} />));

        expect(window.document.activeElement).toBe(container.querySelector('a'));
        act(() => root.unmount());
        container.remove();
    });
});

describe('a stored start or end alignment', () => {
    const doc: RteDocument = {
        version: 1,
        blocks: [
            { type: 'paragraph', align: 'start', children: [{ text: 'first' }] },
            { type: 'paragraph', align: 'end', children: [{ text: 'last' }] },
        ],
    };

    it('is written as the same text-align in the readonly view and in export', () => {
        for (const container of [
            rendered(<RichTextRenderer value={doc} plugins={[alignPlugin()]} />),
            exported(serializeToHtml(doc, { plugins: [alignPlugin()] })),
        ]) {
            const paragraphs = container.querySelectorAll('p');

            expect(paragraphs[0]?.getAttribute('style')).toBe('text-align: start;');
            expect(paragraphs[1]?.getAttribute('style')).toBe('text-align: end;');
        }
    });
});
