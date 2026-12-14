/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { deDE } from '#/locales/de-DE';
import { ENGLISH_TRANSLATE, translatorFor } from '#/ui/translation';

import { type MentionValue } from '../types';

import { mentionAttributes, mentionDisplay } from './display';

const JANE: MentionValue = { id: 'jane', username: 'jane', name: 'Jane Doe' };
const GERMAN = translatorFor(deDE);
const href = (mention: MentionValue): string => `/u/${mention.id}`;

describe('mentionDisplay', () => {
    it('shows the stored username after the trigger, linking to the stored id', () => {
        expect(mentionDisplay(JANE, { href, trigger: '#', translate: ENGLISH_TRANSLATE })).toEqual({
            label: '#jane',
            title: 'Jane Doe',
            href: '/u/jane',
        });
    });

    it('has no target without one, and leaves out a target that is not a safe link', () => {
        expect(mentionDisplay(JANE, { trigger: '@', translate: ENGLISH_TRANSLATE }).href).toBeUndefined();
        expect(
            mentionDisplay(JANE, { trigger: '@', href: () => undefined, translate: ENGLISH_TRANSLATE }).href,
        ).toBeUndefined();
        expect(
            mentionDisplay(JANE, { trigger: '@', href: () => 'javascript:alert(1)', translate: ENGLISH_TRANSLATE })
                .href,
        ).toBeUndefined();
    });

    it('removes control and bidirectional characters from what it shows', () => {
        const dirty = { id: 'x', username: 'a\u202Eb\u001B', name: 'N\u2066ame' };

        expect(mentionDisplay(dirty, { trigger: '@', translate: ENGLISH_TRANSLATE })).toMatchObject({
            label: '@ab',
            title: 'Name',
        });
    });

    it('names an empty stored username by its kind instead of a bare trigger', () => {
        const empty: MentionValue = { id: 'x', username: '', name: '' };

        expect(mentionDisplay(empty, { trigger: '@', translate: ENGLISH_TRANSLATE }).label).toBe('Unknown person');
        expect(mentionDisplay({ ...empty, kind: 'group' }, { trigger: '@', translate: ENGLISH_TRANSLATE }).label).toBe(
            'Unknown group',
        );
        expect(mentionDisplay({ ...empty, kind: 'all' }, { trigger: '@', translate: ENGLISH_TRANSLATE }).label).toBe(
            'Unknown mention',
        );
    });

    describe('with the translator of another language', () => {
        const empty: MentionValue = { id: 'x', username: '', name: '' };
        const options = { trigger: '@', translate: GERMAN };

        it('shows the label of the kind for an empty username, a missing kind reading as a person', () => {
            expect(mentionDisplay(empty, options).label).toBe('Unbekannte Person');
            expect(mentionDisplay({ ...empty, kind: 'user' }, options).label).toBe('Unbekannte Person');
            expect(mentionDisplay({ ...empty, kind: 'group' }, options).label).toBe('Unbekannte Gruppe');
            expect(mentionDisplay({ ...empty, kind: 'all' }, options).label).toBe('Unbekannte Erwähnung');
        });

        it('leaves a stored username as it is', () => {
            expect(mentionDisplay(JANE, options).label).toBe('@jane');
        });
    });

    // Stored documents are not validated, so a field can be missing or the wrong type.
    it('shows the username alone when the stored mention has no name', () => {
        const noName = { id: 'x', username: 'x' } as unknown as MentionValue;

        expect(mentionDisplay(noName, { trigger: '@', translate: ENGLISH_TRANSLATE })).toMatchObject({
            label: '@x',
            title: '',
        });
    });

    it('names a stored username that is not text by its kind, without throwing', () => {
        const wrongType = { id: 'x', username: 7, name: 'X' } as unknown as MentionValue;

        expect(mentionDisplay(wrongType, { trigger: '@', translate: ENGLISH_TRANSLATE }).label).toBe('Unknown person');
    });

    it('writes no kind attribute for a stored kind this version does not know', () => {
        const wrongKind = { ...JANE, kind: 7 } as unknown as MentionValue;

        expect(mentionAttributes(wrongKind)['data-mention-kind']).toBeUndefined();
        expect(mentionAttributes({ ...JANE, kind: 'group' })['data-mention-kind']).toBe('group');
    });
});
