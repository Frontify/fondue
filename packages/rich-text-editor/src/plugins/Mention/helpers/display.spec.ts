/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { deDEContent } from '#/locales/content/de-DE';
import { contentTranslatorFor, ENGLISH_CONTENT_TRANSLATE } from '#/ui/contentTranslation';

import { type MentionValue } from '../types';

import { mentionAttributes, mentionDisplay } from './display';

const JANE: MentionValue = { id: 'jane', username: 'jane', name: 'Jane Doe' };
const EMPTY: MentionValue = { id: 'x', username: '', name: '' };
const ENGLISH_OPTIONS = { trigger: '@', translate: ENGLISH_CONTENT_TRANSLATE };
const GERMAN_OPTIONS = { trigger: '@', translate: contentTranslatorFor(deDEContent) };
const KINDS = [
    { kind: 'user', english: 'Unknown person', german: 'Unbekannte Person' },
    { kind: 'group', english: 'Unknown group', german: 'Unbekannte Gruppe' },
    { kind: 'all', english: 'Unknown mention', german: 'Unbekannte Erwähnung' },
] as const;
const href = (mention: MentionValue): string => `/u/${mention.id}`;

describe('mentionDisplay', () => {
    it('shows the stored username after the trigger, linking to the stored id', () => {
        expect(mentionDisplay(JANE, { ...ENGLISH_OPTIONS, trigger: '#', href })).toEqual({
            label: '#jane',
            title: 'Jane Doe',
            href: '/u/jane',
        });
    });

    it('has no target without one, and leaves out a target that is not a safe link', () => {
        expect(mentionDisplay(JANE, ENGLISH_OPTIONS).href).toBeUndefined();
        expect(mentionDisplay(JANE, { ...ENGLISH_OPTIONS, href: () => undefined }).href).toBeUndefined();
        expect(mentionDisplay(JANE, { ...ENGLISH_OPTIONS, href: () => 'javascript:alert(1)' }).href).toBeUndefined();
    });

    it('removes control and bidirectional characters from what it shows', () => {
        const dirty = { id: 'x', username: 'a\u202Eb\u001B', name: 'N\u2066ame' };

        expect(mentionDisplay(dirty, ENGLISH_OPTIONS)).toMatchObject({ label: '@ab', title: 'Name' });
    });

    it('names an empty stored username by its kind instead of a bare trigger', () => {
        expect(mentionDisplay(EMPTY, ENGLISH_OPTIONS).label).toBe('Unknown person');

        for (const { kind, english } of KINDS) {
            expect(mentionDisplay({ ...EMPTY, kind }, ENGLISH_OPTIONS).label).toBe(english);
        }
    });

    describe('with the translator of another language', () => {
        it('shows the label of the kind for an empty username, a missing kind reading as a person', () => {
            expect(mentionDisplay(EMPTY, GERMAN_OPTIONS).label).toBe(KINDS[0].german);

            for (const { kind, german } of KINDS) {
                expect(mentionDisplay({ ...EMPTY, kind }, GERMAN_OPTIONS).label).toBe(german);
            }
        });

        it('leaves a stored username as it is', () => {
            expect(mentionDisplay(JANE, GERMAN_OPTIONS).label).toBe('@jane');
        });
    });

    // Stored documents are not validated, so a field can be missing or the wrong type.
    it('shows the username alone when the stored mention has no name', () => {
        const noName = { id: 'x', username: 'x' } as unknown as MentionValue;

        expect(mentionDisplay(noName, ENGLISH_OPTIONS)).toMatchObject({ label: '@x', title: '' });
    });

    it('names a stored username that is not text by its kind, without throwing', () => {
        const wrongType = { id: 'x', username: 7, name: 'X' } as unknown as MentionValue;

        expect(mentionDisplay(wrongType, ENGLISH_OPTIONS).label).toBe('Unknown person');
    });

    it('writes no kind attribute for a stored kind this version does not know', () => {
        const wrongKind = { ...JANE, kind: 7 } as unknown as MentionValue;

        expect(mentionAttributes(wrongKind)['data-mention-kind']).toBeUndefined();
        expect(mentionAttributes({ ...JANE, kind: 'group' })['data-mention-kind']).toBe('group');
    });
});
