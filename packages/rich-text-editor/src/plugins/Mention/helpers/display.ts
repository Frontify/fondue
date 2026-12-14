/* (c) Copyright Frontify Ltd., all rights reserved. */

import {
    MENTION_KINDS,
    type MentionHref,
    type MentionKind,
    type MentionUnknownLabels,
    type MentionValue,
} from '../types';

import { safeMentionHref } from './mention';
import { withoutControlCharacters } from './text';

/**
 * What a mention shows. Every view draws this and nothing else, so they cannot
 * disagree. `label` is the trigger and the username, or a name for the kind when
 * there is no username; `title` is shown on hover. `href` is set only when the
 * app gives a safe target.
 */
export type MentionDisplay = { label: string; title: string; href?: string };

type MentionDisplayOptions = {
    href?: MentionHref;
    trigger: string;
    unknownLabels: MentionUnknownLabels;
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

/**
 * Names a mention the document stores without one. They are English unless the host passes
 * `unknownLabels`: the language of the content is not known to the renderer.
 */
const defaultUnknownLabel = (kind: MentionKind): string => {
    switch (kind) {
        case 'user':
            return 'Unknown person';
        case 'group':
            return 'Unknown group';
        case 'all':
            return 'Unknown mention';
    }
};

/** Shown in place of a stored username that is empty or not text. */
const unknownLabel = (kind: MentionKind | undefined, unknownLabels: MentionUnknownLabels): string => {
    // A stored mention with no kind is a person, as in documents written before kinds existed.
    const shownKind = kind ?? 'user';
    return unknownLabels[shownKind] ?? defaultUnknownLabel(shownKind);
};

const labelOf = (
    username: string,
    trigger: string,
    kind: MentionKind | undefined,
    unknownLabels: MentionUnknownLabels,
): string => {
    if (username === '') {
        return unknownLabel(kind, unknownLabels);
    }
    return `${trigger}${username}`;
};

/** What a mention shows from its stored value. A throw from `href` is not caught. */
export const mentionDisplay = (
    mention: MentionValue,
    { href, trigger, unknownLabels }: MentionDisplayOptions,
): MentionDisplay => {
    const kind = storedKind(mention.kind);
    const label = labelOf(storedText(mention.username), trigger, kind, unknownLabels);
    const title = storedText(mention.name);
    return { label, title, href: safeMentionHref(href, mention) };
};
