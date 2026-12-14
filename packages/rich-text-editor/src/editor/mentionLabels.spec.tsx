/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { type LocaleConfig, ThemeProvider } from '@frontify/fondue-components';
import { deDE as fondueDeDE } from '@frontify/fondue-components/locales/de-DE';
import { act, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';

import { RichTextEditor, type RteDocument } from '../index';
import { mentionPlugin } from '../plugins';

declare global {
    // eslint-disable-next-line no-var
    var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const NO_USERNAME = { id: 'x', username: '', name: '' };
const JANE = { id: 'jane', username: 'jane', name: 'Jane Doe' };

type StoredMention = typeof NO_USERNAME & { kind?: 'group' | 'all' };

const documentWith = (mention: StoredMention): RteDocument => ({
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ type: 'mention', ...mention }] }],
});

const teardown: (() => void)[] = [];

afterEach(() => {
    for (const clean of teardown.splice(0)) {
        clean();
    }
});

const mount = (element: ReactNode): HTMLElement => {
    const container = window.document.createElement('div');
    window.document.body.append(container);
    const root = createRoot(container);
    act(() => {
        root.render(element);
    });
    teardown.push(() => {
        act(() => root.unmount());
        container.remove();
    });

    return container;
};

const mountEditorWith = (mention: StoredMention, locale?: LocaleConfig): HTMLElement => {
    const editor = (
        <RichTextEditor
            value={documentWith(mention)}
            onChange={() => {}}
            plugins={[mentionPlugin({ items: [] })]}
            aria-label="Document"
        />
    );
    if (locale === undefined) {
        return mount(editor);
    }

    return mount(<ThemeProvider locale={locale}>{editor}</ThemeProvider>);
};

const labelIn = (container: HTMLElement): string | undefined =>
    container.querySelector('[data-mention-id]')?.textContent ?? undefined;

describe('a mention stored with an empty username, in the editor', () => {
    it('shows the label of each kind in the language of the ThemeProvider locale', () => {
        expect(labelIn(mountEditorWith(NO_USERNAME, fondueDeDE))).toBe('Unbekannte Person');
        expect(labelIn(mountEditorWith({ ...NO_USERNAME, kind: 'group' }, fondueDeDE))).toBe('Unbekannte Gruppe');
        expect(labelIn(mountEditorWith({ ...NO_USERNAME, kind: 'all' }, fondueDeDE))).toBe('Unbekannte Erwähnung');
    });

    it('shows the English label with no ThemeProvider', () => {
        expect(labelIn(mountEditorWith(NO_USERNAME))).toBe('Unknown person');
    });

    it('shows the username as stored, whatever the locale', () => {
        expect(labelIn(mountEditorWith(JANE, fondueDeDE))).toBe('@jane');
    });
});
