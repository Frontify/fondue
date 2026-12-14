/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { type LocaleConfig, ThemeProvider } from '@frontify/fondue-components';
import { deDE as fondueDeDE } from '@frontify/fondue-components/locales/de-DE';
import { describe, expect, it } from 'vitest';

import { JANE, NO_USERNAME, documentWithMention } from '#/__tests__/fixtures/mentionFixtures';
import { labelIn, mount } from '#/__tests__/fixtures/mountReact';

import { RichTextEditor } from '../index';
import { type MentionValue, mentionPlugin } from '../plugins';

const KINDS = [
    { kind: 'user', german: 'Unbekannte Person' },
    { kind: 'group', german: 'Unbekannte Gruppe' },
    { kind: 'all', german: 'Unbekannte Erwähnung' },
] as const;

const mountEditorWith = (mention: MentionValue, locale?: LocaleConfig): HTMLElement => {
    const editor = (
        <RichTextEditor
            value={documentWithMention(mention)}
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

describe('a mention stored with an empty username, in the editor', () => {
    it('shows the label of each kind in the language of the ThemeProvider locale', () => {
        for (const { kind, german } of KINDS) {
            expect(labelIn(mountEditorWith({ ...NO_USERNAME, kind }, fondueDeDE))).toBe(german);
        }
    });

    it('shows the English label with no ThemeProvider', () => {
        expect(labelIn(mountEditorWith(NO_USERNAME))).toBe('Unknown person');
    });

    it('shows the username as stored, whatever the locale', () => {
        expect(labelIn(mountEditorWith(JANE, fondueDeDE))).toBe('@jane');
    });
});
