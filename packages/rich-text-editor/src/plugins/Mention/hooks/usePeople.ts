/* (c) Copyright Frontify Ltd., all rights reserved. */

import { useEffect, useRef, useState } from 'react';

import { searchIn } from '../helpers/searchIn';
import { type MentionItem, type MentionItems, type MentionSource } from '../types';

/** How many people the picker offers at once. */
const SUGGESTION_LIMIT = 8;

export type PeopleOutcome = { status: 'found'; people: readonly MentionItem[] } | { status: 'failed' };

type Answer = { query: string; attempt: number; outcome: PeopleOutcome };

/** `asking` is a lookup for a query with no answer yet; `retrying` asks again for the query that was answered. */
export type PeopleLookup = 'settled' | 'asking' | 'retrying';

const lookupOf = (answer: Answer | null, query: string, attempt: number): PeopleLookup => {
    if (answer?.query !== query) {
        return 'asking';
    }
    if (answer.attempt !== attempt) {
        return 'retrying';
    }
    return 'settled';
};

const searchOf = (items: MentionSource): MentionItems => {
    if (typeof items === 'function') {
        return items;
    }

    return searchIn(items);
};

export type UsePeopleResult = {
    /**
     * The latest outcome, kept while a newer lookup runs; `null` before the first.
     */
    outcome: PeopleOutcome | null;
    lookup: PeopleLookup;
    retry: () => void;
};

/**
 * The people for a query. Answers are tagged with query and attempt so a slow one never overwrites a newer one; the
 * last outcome stays up while a lookup runs, so a server-backed list does not flicker on every key. `retry` asks again.
 *
 * A new list looks up again; a new search function applies from the next query, so one built on every render does not loop.
 */
export const usePeople = (items: MentionSource, query: string): UsePeopleResult => {
    const [answer, setAnswer] = useState<Answer | null>(null);
    const [attempt, setAttempt] = useState(0);
    // A new function applies from the next query, so one built on every render does not search again.
    const searchRef = useRef(searchOf(items));
    searchRef.current = searchOf(items);
    let list: readonly MentionItem[] | undefined;
    if (typeof items !== 'function') {
        list = items;
    }

    useEffect(() => {
        const search = searchRef.current;
        let current = true;
        const settle = (outcome: PeopleOutcome): void => {
            if (current) {
                setAnswer({ query, attempt, outcome });
            }
        };
        // Called inside `then`, so a lookup that throws at once fails like one that rejects.
        Promise.resolve()
            .then(() => search(query))
            .then((people) => settle({ status: 'found', people: people.slice(0, SUGGESTION_LIMIT) }))
            .catch((error: unknown) => {
                settle({ status: 'failed' });
                // The picker offers Retry; the app's own error handlers still learn why its search failed.
                reportError(error);
            });
        return () => {
            current = false;
        };
        // Intentional: a search function is read through the ref, so only a list is a dependency.
        // eslint-disable-next-line @eslint-react/exhaustive-deps
    }, [list, query, attempt]);

    const retry = (): void => {
        setAttempt((previous) => previous + 1);
    };

    return {
        outcome: answer?.outcome ?? null,
        lookup: lookupOf(answer, query, attempt),
        retry,
    };
};
