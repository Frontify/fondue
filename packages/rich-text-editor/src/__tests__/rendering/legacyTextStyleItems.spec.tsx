/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { checkListPlugin, bulletListPlugin, defaultPlugins, numberedListPlugin, textStylePlugin } from '../../plugins';
import { RichTextRenderer, type RteDocument, serializeToHtml, withLegacyRichTextLimits } from '../../index';
import { toPlainText } from '../../codecs/text/toPlainText';

// The readonly view and export draw the same items, so both are checked for a list item holding a text style.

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
    vi.restoreAllMocks();
});

const rendered = (element: React.ReactElement): HTMLElement => {
    const container = window.document.createElement('div');
    const root = createRoot(container);
    act(() => root.render(element));
    unmounts.push(() => root.unmount());
    return container;
};

const HEADING_LOOK = { heading3: { fontSize: '30px' } };
const HEADING_FONT_SIZE_PROPERTY = '--rte-heading3-font-size';

const legacyPlugins = withLegacyRichTextLimits([
    textStylePlugin({ look: HEADING_LOOK }),
    bulletListPlugin(),
    numberedListPlugin(),
    checkListPlugin(),
]);

const doc: RteDocument = {
    version: 1,
    blocks: [
        {
            type: 'bulletList',
            children: [
                {
                    type: 'listItem',
                    children: [{ type: 'textStyle', style: 'heading3', children: [{ text: 'Bullet heading' }] }],
                },
            ],
        },
        {
            type: 'numberedList',
            children: [{ type: 'listItem', children: [{ type: 'paragraph', children: [{ text: 'Numbered item' }] }] }],
        },
        {
            type: 'checkList',
            children: [
                {
                    type: 'checkItem',
                    checked: false,
                    children: [{ type: 'textStyle', style: 'custom1', children: [{ text: 'Check item' }] }],
                },
            ],
        },
    ],
};

describe('list and check items holding a text style, under withLegacyRichTextLimits', () => {
    it('draw the text style inside each item in the readonly view, with the host look, and warn nothing', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const error = vi.spyOn(console, 'error').mockImplementation(() => {});

        const container = rendered(<RichTextRenderer value={doc} plugins={legacyPlugins} />);

        expect(container.querySelector('ul li h3')?.textContent).toBe('Bullet heading');
        expect(container.querySelector('ol li')?.textContent).toBe('Numbered item');
        expect(container.querySelector('li[data-checked] p[data-text-style="custom1"]')?.textContent).toBe(
            'Check item',
        );
        expect((container.firstElementChild as HTMLElement | null)?.style.getPropertyValue(HEADING_FONT_SIZE_PROPERTY)).toBe(
            '30px',
        );
        expect(warn).not.toHaveBeenCalled();
        expect(error).not.toHaveBeenCalled();
    });

    it('export a bullet item holding a heading3 as li wrapping h3', () => {
        const html = serializeToHtml(doc, { plugins: legacyPlugins });

        expect(html).toMatch(/<li[^>]*><h3[^>]*>Bullet heading<\/h3>/);
    });

    it('read as plain text, one line per item', () => {
        expect(toPlainText(doc, { plugins: legacyPlugins })).toBe('Bullet heading\nNumbered item\nCheck item');
    });

    it('do not throw under default plugins for the same bullet document', () => {
        const bulletDoc: RteDocument = { version: 1, blocks: [doc.blocks[0]!] };

        expect(() => rendered(<RichTextRenderer value={bulletDoc} plugins={defaultPlugins} />)).not.toThrow();
    });
});
