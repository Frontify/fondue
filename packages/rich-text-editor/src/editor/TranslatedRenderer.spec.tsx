/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { ThemeProvider } from '@frontify/fondue-components';
import { deDE as fondueDeDE } from '@frontify/fondue-components/locales/de-DE';
import { act, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { RichTextRenderer, type RteDocument } from '../index';
import { defaultContent, mentionContent, mentionPlugin } from '../plugins';

declare global {
    // eslint-disable-next-line no-var
    var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const NO_USERNAME = { type: 'mention', id: 'x', username: '', name: '' } as const;
const JANE = { type: 'mention', id: 'jane', username: 'jane', name: 'Jane Doe' } as const;

const documentWith = (mention: typeof NO_USERNAME | typeof JANE): RteDocument => ({
    version: 1,
    blocks: [{ type: 'paragraph', children: [mention] }],
});

const teardown: (() => void)[] = [];

afterEach(() => {
    for (const clean of teardown.splice(0)) {
        clean();
    }
});

const mount = (element: ReactNode): HTMLElement => {
    const container = window.document.createElement('div');
    const root = createRoot(container);
    act(() => {
        root.render(element);
    });
    teardown.push(() => act(() => root.unmount()));

    return container;
};

const labelIn = (container: HTMLElement): string | undefined =>
    container.querySelector('[data-mention-id]')?.textContent ?? undefined;

describe('RichTextRenderer with a mention stored with an empty username', () => {
    const renderWith = (mention: typeof NO_USERNAME | typeof JANE, plugin: ReturnType<typeof mentionPlugin>) => (
        <RichTextRenderer value={documentWith(mention)} plugins={[...defaultContent, plugin]} />
    );

    it('shows the label in the language of the ThemeProvider locale', () => {
        const container = mount(
            <ThemeProvider locale={fondueDeDE}>{renderWith(NO_USERNAME, mentionPlugin({ items: [] }))}</ThemeProvider>,
        );

        expect(labelIn(container)).toBe('Unbekannte Person');
    });

    it('shows the label in the language of the ThemeProvider locale from the content alone', () => {
        const container = mount(
            <ThemeProvider locale={fondueDeDE}>
                <RichTextRenderer value={documentWith(NO_USERNAME)} plugins={[...defaultContent, mentionContent()]} />
            </ThemeProvider>,
        );

        expect(labelIn(container)).toBe('Unbekannte Person');
    });

    it('shows English, without a warning, with no ThemeProvider', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        teardown.push(() => warn.mockRestore());

        const container = mount(renderWith(NO_USERNAME, mentionPlugin({ items: [] })));

        expect(labelIn(container)).toBe('Unknown person');
        expect(warn).not.toHaveBeenCalled();
    });

    it('shows the username as stored, whatever the locale', () => {
        const container = mount(
            <ThemeProvider locale={fondueDeDE}>{renderWith(JANE, mentionPlugin({ items: [] }))}</ThemeProvider>,
        );

        expect(labelIn(container)).toBe('@jane');
    });
});
