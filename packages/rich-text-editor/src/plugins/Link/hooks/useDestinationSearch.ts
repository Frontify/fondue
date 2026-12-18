/* (c) Copyright Frontify Ltd., all rights reserved. */

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { isSafeHref } from '../../shared/helpers/href';
import { type LinkDestination, type LinkSearch } from '../helpers/destination';

/**
 * How long the author must pause before a search runs.
 */
const SEARCH_DELAY_MS = 200;

export type DestinationSearch =
    | { status: 'done'; results: readonly LinkDestination[] }
    | { status: 'idle' | 'searching' | 'failed' };

type Answer =
    | { query: string; status: 'done'; results: readonly LinkDestination[] }
    | { query: string; status: 'failed' };

/**
 * The destinations matching a query, once the author pauses typing. A newer
 * query aborts the request before it, and destinations with an unsafe target are
 * dropped so they are never offered.
 */
export const useDestinationSearch = (search: LinkSearch | undefined, query: string): DestinationSearch => {
    const wanted = query.trim();
    // A new function applies from the next query, so one built on every render does not search again.
    const searchRef = useRef(search);
    useLayoutEffect(() => {
        searchRef.current = search;
    });
    const hasSearch = search !== undefined;
    // Tagged with its query, so an answer is never shown for a query that has since changed.
    const [answer, setAnswer] = useState<Answer | null>(null);

    useEffect(() => {
        const latestSearch = searchRef.current;
        if (latestSearch === undefined || wanted === '') {
            return;
        }
        const controller = new AbortController();
        const lookUp = async (): Promise<void> => {
            let found: Answer;
            try {
                found = { query: wanted, status: 'done', results: await latestSearch(wanted, controller.signal) };
            } catch {
                found = { query: wanted, status: 'failed' };
            }
            if (!controller.signal.aborted) {
                setAnswer(found);
            }
        };
        const timer = setTimeout(() => {
            lookUp().catch(() => undefined);
        }, SEARCH_DELAY_MS);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [hasSearch, wanted]);

    if (!hasSearch || wanted === '') {
        return { status: 'idle' };
    }
    if (answer?.query !== wanted) {
        return { status: 'searching' };
    }
    if (answer.status === 'failed') {
        return { status: 'failed' };
    }
    return { status: 'done', results: answer.results.filter((found) => isSafeHref(found.href)) };
};
