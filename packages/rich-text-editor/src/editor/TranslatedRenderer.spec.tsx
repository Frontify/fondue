/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { ThemeProvider } from '@frontify/fondue-components';
import { deDE as fondueDeDE } from '@frontify/fondue-components/locales/de-DE';
import { describe, expect, it, vi } from 'vitest';

import { JANE, NO_USERNAME, documentWithMention } from '#/__tests__/fixtures/mentionFixtures';
import { afterTest, labelIn, mount } from '#/__tests__/fixtures/mountReact';

import { RichTextRenderer } from '../index';
import { type MentionValue, defaultContent, mentionContent, mentionPlugin } from '../plugins';

const KINDS = [
    { kind: 'user', german: 'Unbekannte Person' },
    { kind: 'group', german: 'Unbekannte Gruppe' },
    { kind: 'all', german: 'Unbekannte Erwähnung' },
] as const;

const renderWith = (mention: MentionValue) => (
    <RichTextRenderer
        value={documentWithMention(mention)}
        plugins={[...defaultContent, mentionPlugin({ items: [] })]}
    />
);

describe('RichTextRenderer with a mention stored with an empty username', () => {
    it('shows the label of each kind in the language of the ThemeProvider locale', () => {
        for (const { kind, german } of KINDS) {
            const container = mount(
                <ThemeProvider locale={fondueDeDE}>{renderWith({ ...NO_USERNAME, kind })}</ThemeProvider>,
            );

            expect(labelIn(container)).toBe(german);
        }
    });

    it('shows the label in the language of the ThemeProvider locale from the content alone', () => {
        const container = mount(
            <ThemeProvider locale={fondueDeDE}>
                <RichTextRenderer
                    value={documentWithMention(NO_USERNAME)}
                    plugins={[...defaultContent, mentionContent()]}
                />
            </ThemeProvider>,
        );

        expect(labelIn(container)).toBe(KINDS[0].german);
    });

    it('shows English, without a warning, with no ThemeProvider', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        afterTest(() => warn.mockRestore());

        const container = mount(renderWith(NO_USERNAME));

        expect(labelIn(container)).toBe('Unknown person');
        expect(warn).not.toHaveBeenCalled();
    });

    it('shows the username as stored, whatever the locale', () => {
        const container = mount(<ThemeProvider locale={fondueDeDE}>{renderWith(JANE)}</ThemeProvider>);

        expect(labelIn(container)).toBe('@jane');
    });
});
