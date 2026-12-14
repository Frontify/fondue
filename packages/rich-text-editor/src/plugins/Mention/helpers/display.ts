/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type PlainStringKey } from '#/locales/types';
import { type Translate } from '#/ui/translation';

import { MENTION_KINDS, type MentionHref, type MentionKind, type MentionValue } from '../types';

import { safeMentionHref } from './mention';
import { withoutControlCharacters } from './text';

/**
 * What a mention shows. Every view draws this and nothing else, so they cannot
 * disagree. `label` is the trigger and the username, or a name for the kind when
 * there is no username, in the language of `translate`; `title` is shown on hover.
 * `href` is set only when the app gives a safe target. The views pass the editor's
 * translator; the exports pass the English one, because they know no language.
 */
export type MentionDisplay = { label: string; title: string; href?: string };

type MentionDisplayOptions = {
    href?: MentionHref;
    trigger: string;
    translate: Translate;
};

/**
 * Stored documents are not validated: a field that is not a string reads as empty.
 */
const storedString = (field: unknown): string => {
    if (typeof field !== 'string') {
        return '';
    }
    return field;
};

/** An unknown kind or a non-string reads as none. */
export const storedKind = (value: unknown): MentionKind | undefined => MENTION_KINDS.find((known) => known === value);

/** The `data-mention-*` attributes that name the mentioned person in exported markup. */
export const mentionAttributes = (mention: MentionValue) => ({
    'data-mention-id': storedString(mention.id),
    'data-mention-username': storedString(mention.username),
    'data-mention-kind': storedKind(mention.kind),
});

const storedText = (field: unknown): string => withoutControlCharacters(storedString(field));

/** The string that names a mention stored without a username, for each kind. */
const unknownLabelKey = (kind: MentionKind): PlainStringKey => {
    switch (kind) {
        case 'user':
            return 'RichTextEditor_mentionUnknownPerson';
        case 'group':
            return 'RichTextEditor_mentionUnknownGroup';
        case 'all':
            return 'RichTextEditor_mentionUnknownMention';
    }
};

/** Shown in place of a stored username that is empty or not text. */
const unknownLabel = (kind: MentionKind | undefined, translate: Translate): string => {
    // A stored mention without a kind names a person.
    return translate(unknownLabelKey(kind ?? 'user'));
};

const labelOf = (username: string, trigger: string, kind: MentionKind | undefined, translate: Translate): string => {
    if (username === '') {
        return unknownLabel(kind, translate);
    }
    return `${trigger}${username}`;
};

/** What a mention shows from its stored value. A throw from `href` is not caught. */
export const mentionDisplay = (
    mention: MentionValue,
    { href, trigger, translate }: MentionDisplayOptions,
): MentionDisplay => {
    const kind = storedKind(mention.kind);
    const label = labelOf(storedText(mention.username), trigger, kind, translate);
    const title = storedText(mention.name);
    return { label, title, href: safeMentionHref(href, mention) };
};
