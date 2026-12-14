/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';

import { mentionValueOf } from './helpers/mention';
import { mentionContent, mentionPlugin } from './Mention';
import { type MentionUnknownLabels } from './types';

const JANE = { id: 'jane', username: 'jane', name: 'Jane Doe' };
const DESIGN = { id: 'design', username: 'design', name: 'Design team', kind: 'group' } as const;
const ALL = { id: 'all', username: 'all', name: 'Everyone', kind: 'all' } as const;
const GERMAN_LABELS: MentionUnknownLabels = {
    user: 'Unbekannte Person',
    group: 'Unbekannte Gruppe',
    all: 'Unbekannte Erwähnung',
};

const mentionFor = (href?: string) =>
    mentionPlugin({ items: [JANE], href: href === undefined ? undefined : () => href }).content?.inlines?.mention;

describe('the mention inline', () => {
    it('links to the target the app gives', () => {
        expect(mentionFor('/users/jane')?.toHtml(JANE).attrs?.href).toBe('/users/jane');
    });

    it('leaves out a target that is not a safe link', () => {
        expect(mentionFor('javascript:alert(1)')?.toHtml(JANE).attrs?.href).toBeUndefined();
    });

    it('is text, not a link, with nowhere to link to', () => {
        const spec = mentionFor()?.toHtml(ALL);
        expect(spec?.tag).toBe('span');
        expect(spec?.attrs?.href).toBeUndefined();
        expect(spec?.children).toEqual([{ tag: 'bdi', children: '@all' }]);
        const noProfile = mentionPlugin({ items: [], href: (m) => (m.kind === 'all' ? undefined : `/u/${m.id}`) });
        expect(noProfile.content?.inlines?.mention?.toHtml(ALL).tag).toBe('span');
        expect(noProfile.content?.inlines?.mention?.toHtml(JANE).tag).toBe('a');
    });

    it('marks a group or everyone, and leaves a person as before kinds existed', () => {
        expect(mentionFor('/u')?.toHtml(DESIGN).attrs?.['data-mention-kind']).toBe('group');
        expect(mentionFor('/u')?.toHtml(JANE).attrs?.['data-mention-kind']).toBeUndefined();
    });

    it('keeps no avatar and no person kind in the document', () => {
        expect(mentionValueOf({ ...JANE, kind: 'user', image: '/jane.png' })).toEqual(JANE);
        expect(mentionValueOf({ ...DESIGN, image: '/design.png' })).toEqual(DESIGN);
    });

    it('refuses a trigger that is not one character, in the content too', () => {
        expect(() => mentionContent({ trigger: '@@' })).toThrow(/exactly one character/);
    });

    it('isolates the label so a right-to-left name cannot reorder the text around it', () => {
        expect(mentionFor('/u')?.toHtml(JANE).children).toEqual([{ tag: 'bdi', children: '@jane' }]);
    });
});

describe('a stored mention with an empty username', () => {
    const NO_USERNAME = { id: 'x', username: '', name: '' };
    const KINDS = [
        { kind: 'user', english: 'Unknown person' },
        { kind: 'group', english: 'Unknown group' },
        { kind: 'all', english: 'Unknown mention' },
    ] as const;

    it('is exported with the label of the host for its kind', () => {
        const mention = mentionContent({ unknownLabels: GERMAN_LABELS }).inlines?.mention;

        for (const { kind } of KINDS) {
            expect(mention?.toHtml({ ...NO_USERNAME, kind }).children).toEqual([
                { tag: 'bdi', children: GERMAN_LABELS[kind] },
            ]);
        }
    });

    it('is exported with the English label when the host gives none', () => {
        const mention = mentionContent().inlines?.mention;

        for (const { kind, english } of KINDS) {
            expect(mention?.toHtml({ ...NO_USERNAME, kind }).children).toEqual([{ tag: 'bdi', children: english }]);
        }
    });

    it('is written to markdown as the label of the host for its kind', () => {
        const write = mentionPlugin({ items: [], unknownLabels: GERMAN_LABELS }).content?.inlines?.mention?.markdown
            ?.write;

        for (const { kind } of KINDS) {
            expect(write?.({ ...NO_USERNAME, kind })).toEqual({ kind: 'text', text: GERMAN_LABELS[kind] });
        }
    });

    it('is written to markdown as the English label when the host gives none', () => {
        const write = mentionContent().inlines?.mention?.markdown?.write;

        for (const { kind, english } of KINDS) {
            expect(write?.({ ...NO_USERNAME, kind })).toEqual({ kind: 'text', text: english });
        }
    });
});

describe('a stored mention that is missing a field', () => {
    // Stored documents are not validated, so a field can be missing or the wrong type.
    const wrongType = { id: 'x', username: 7, name: 'X', kind: 7 } as unknown as typeof JANE;

    it('is exported without throwing, named by its kind and with no kind attribute', () => {
        const mention = mentionFor();

        expect(() => mention?.toHtml(wrongType)).not.toThrow();
        expect(mention?.toHtml(wrongType).children).toEqual([{ tag: 'bdi', children: 'Unknown person' }]);
        expect(mention?.toHtml(wrongType).attrs?.['data-mention-kind']).toBeUndefined();
    });
});
