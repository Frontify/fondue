/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { contentTranslatorFor } from '#/ui/contentTranslation';

import { CONTENT_STRINGS_BY_LANG } from '../content';
import { enUSContent } from '../content/en-US';
import { STRINGS_BY_LANG } from '../index';
import { type ContentStringKey } from '../types';

const CONTENT_KEYS = Object.keys(enUSContent).sort() as ContentStringKey[];

describe('the content strings', () => {
    it('are shipped for the same languages as the editor strings', () => {
        expect([...CONTENT_STRINGS_BY_LANG.keys()].sort()).toEqual([...STRINGS_BY_LANG.keys()].sort());
    });

    it.each([...CONTENT_STRINGS_BY_LANG.keys()])('%s has exactly the English keys, none empty', (lang) => {
        const strings = CONTENT_STRINGS_BY_LANG.get(lang);

        expect(Object.keys(strings ?? {}).sort()).toEqual(CONTENT_KEYS);
        expect(Object.values(strings ?? {}).filter((text) => text.trim() === '')).toEqual([]);
    });

    it.each([...CONTENT_STRINGS_BY_LANG.keys()])('%s is the same text as in the editor strings', (lang) => {
        const strings = CONTENT_STRINGS_BY_LANG.get(lang);
        const editorStrings = STRINGS_BY_LANG.get(lang);

        for (const key of CONTENT_KEYS) {
            expect(strings?.[key]).toBe(editorStrings?.[key]);
        }
    });

    it('are read by key through a translator', () => {
        const german = CONTENT_STRINGS_BY_LANG.get('de-DE');
        if (german === undefined) {
            throw new Error('no German content strings');
        }

        expect(contentTranslatorFor(german)('RichTextEditor_mentionUnknownPerson')).toBe('Unbekannte Person');
    });
});
