/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

// Driven through the package's public API only, as a host mounts a document the legacy reader normalized.
import {
    RichTextEditor,
    convertLegacyRichText,
    type LegacyRichTextNormalizedCode,
    type RteDocument,
    type RtePlugin,
} from '../../index';
import { columnBreakPlugin, defaultPlugins } from '../../plugins';

declare global {
    // eslint-disable-next-line no-var
    var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const plugins: readonly RtePlugin[] = [...defaultPlugins, columnBreakPlugin()];

type NormalizedCase = {
    name: string;
    legacy: unknown;
    code: LegacyRichTextNormalizedCode;
    columns?: number;
};

const NORMALIZED_CASES: NormalizedCase[] = [
    {
        name: 'a paragraph with an unknown key',
        legacy: [{ type: 'p', hb: true, children: [{ text: 'Lorem' }] }],
        code: 'unknown-property',
    },
    {
        name: 'an anchor with a target and an anchor with an unknown key',
        legacy: [
            {
                type: 'p',
                children: [
                    { text: '' },
                    {
                        type: 'a',
                        url: '/page',
                        target: '_top',
                        children: [{ text: 'Lorem' }],
                    },
                    { text: ' ' },
                    {
                        type: 'a',
                        url: '/page',
                        rel: 'nofollow',
                        children: [{ text: 'ipsum' }],
                    },
                    { text: '' },
                ],
            },
        ],
        code: 'unknown-property',
    },
    {
        name: 'a list with a column break on its middle item',
        legacy: [
            {
                type: 'ul',
                children: [
                    {
                        type: 'li',
                        children: [
                            {
                                type: 'lic',
                                children: [{ text: 'one' }],
                            },
                        ],
                    },
                    {
                        type: 'li',
                        children: [
                            {
                                type: 'lic',
                                breakAfterColumn: 'active',
                                children: [{ text: 'two' }],
                            },
                        ],
                    },
                    {
                        type: 'li',
                        children: [
                            {
                                type: 'lic',
                                children: [{ text: 'three' }],
                            },
                        ],
                    },
                ],
            },
        ],
        code: 'column-break-moved',
        columns: 2,
    },
    {
        name: 'a check run with an indent jump',
        legacy: [
            { type: 'checkbox-item', children: [{ text: 'Lorem' }] },
            { type: 'checkbox-item', indent: 3, children: [{ text: 'ipsum' }] },
        ],
        code: 'indent-jump',
    },
    {
        name: 'an image title with a number text',
        legacy: [
            {
                type: 'imageTitle',
                children: [{ text: 2024, textStyle: 'imageTitle' }],
            },
        ],
        code: 'text-coerced',
    },
    {
        name: 'an unknown block wrapping text',
        legacy: [
            {
                type: 'callout',
                children: [{ text: 'Lorem ', bold: true }, { text: 'ipsum' }],
            },
        ],
        code: 'unknown-element',
    },
    {
        name: 'a mention without a resolver',
        legacy: [
            {
                type: 'p',
                children: [
                    { text: 'Hello ' },
                    {
                        type: 'mention',
                        value: 'Ada Lovelace',
                        category: 'user',
                        id: 'user-1',
                        children: [{ text: '' }],
                    },
                ],
            },
        ],
        code: 'mention-unresolved',
    },
];

const EXACT_PARAGRAPH_WITH_CHECK_ITEM_STYLE = [
    { type: 'p', textStyle: 'checkbox-item', children: [{ text: 'Lorem' }] },
];

const readNormalized = (normalized: NormalizedCase): RteDocument => {
    const { legacy, code, columns } = normalized;
    const result = convertLegacyRichText(JSON.stringify(legacy), { columns });
    if (result.outcome !== 'normalized') {
        throw new Error(`expected a normalized outcome, got ${result.outcome}`);
    }
    expect(result.diagnostics.map((diagnostic) => diagnostic.code)).toContain(code);

    return result.document;
};

const readExact = (legacy: unknown): RteDocument => {
    const result = convertLegacyRichText(JSON.stringify(legacy));
    if (result.outcome !== 'exact') {
        throw new Error(`expected an exact outcome, got ${result.outcome}`);
    }

    return result.document;
};

const teardown: (() => void)[] = [];

const mount = (value: RteDocument) => {
    const container = window.document.createElement('div');
    window.document.body.append(container);
    const root = createRoot(container);
    const onChange = vi.fn<(doc: RteDocument) => void>();

    act(() => {
        root.render(<RichTextEditor value={value} onChange={onChange} plugins={plugins} />);
    });
    teardown.push(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
    });

    return { container, onChange };
};

/** A paste of one paragraph, dispatched on the editable element the way a browser does. */
const paste = (container: HTMLElement, text: string): void => {
    const editable = container.querySelector('[contenteditable]');
    if (!editable) {
        throw new Error('the editor has no editable element');
    }
    const data = new DataTransfer();
    data.setData('text/html', `<p>${text}</p>`);
    data.setData('text/plain', text);
    act(() => {
        editable.dispatchEvent(
            new ClipboardEvent('paste', {
                clipboardData: data,
                bubbles: true,
                cancelable: true,
            }),
        );
    });
};

afterEach(() => {
    for (const clean of teardown.splice(0)) {
        clean();
    }
});

describe('opening a document the legacy reader read', () => {
    it.each(NORMALIZED_CASES)('does not report $name back to the host', (normalized) => {
        const { container, onChange } = mount(readNormalized(normalized));

        expect(container.querySelector('[contenteditable]')).not.toBeNull();
        expect(onChange).not.toHaveBeenCalled();
    });

    it('does not report a paragraph with an element text style the reader keeps exact', () => {
        const { container, onChange } = mount(readExact(EXACT_PARAGRAPH_WITH_CHECK_ITEM_STYLE));

        expect(container.querySelector('[contenteditable]')).not.toBeNull();
        expect(onChange).not.toHaveBeenCalled();
    });

    it('reports a paragraph emptied by a dropped mention as the reader wrote it, after an edit elsewhere', () => {
        const emptiedByMention = [
            {
                type: 'p',
                children: [{ text: '' }, { type: 'mention', id: 'x', category: 'user', children: [{ text: '' }] }],
            },
        ];
        const read = convertLegacyRichText(
            JSON.stringify([...EXACT_PARAGRAPH_WITH_CHECK_ITEM_STYLE, ...emptiedByMention]),
        );
        if (read.outcome !== 'normalized') {
            throw new Error(`expected a normalized outcome, got ${read.outcome}`);
        }
        const { container, onChange } = mount(read.document);

        paste(container, 'x');

        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange.mock.calls[0]?.[0].blocks[1]).toEqual(read.document.blocks[1]);
    });

    it('reports an edit once, so the silent cases above are not a spy that is never wired', () => {
        const { container, onChange } = mount(readExact(EXACT_PARAGRAPH_WITH_CHECK_ITEM_STYLE));

        paste(container, 'x');

        expect(onChange).toHaveBeenCalledTimes(1);
    });
});
