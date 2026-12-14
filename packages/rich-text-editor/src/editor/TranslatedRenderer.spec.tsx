/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { ThemeProvider } from '@frontify/fondue-components';
import { deDE as fondueDeDE } from '@frontify/fondue-components/locales/de-DE';
import { describe, expect, it, vi } from 'vitest';

import { afterTest, labelIn, mount } from '#/__tests__/fixtures/mountReact';

import { RichTextRenderer, type RteDocument } from '../index';
import { defaultContent, mentionContent, mentionPlugin } from '../plugins';

const NO_USERNAME = { type: 'mention', id: 'x', username: '', name: '' } as const;
const JANE = { type: 'mention', id: 'jane', username: 'jane', name: 'Jane Doe' } as const;

const documentWith = (mention: typeof NO_USERNAME | typeof JANE): RteDocument => ({
    version: 1,
    blocks: [{ type: 'paragraph', children: [mention] }],
});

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
        afterTest(() => warn.mockRestore());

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
