/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { type LinkDestination, type LinkSearch } from '../helpers/destination';

import { type DestinationSearch, useDestinationSearch } from './useDestinationSearch';

declare global {
    // eslint-disable-next-line no-var
    var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const PAGE: LinkDestination = { id: 'a', label: 'Brand', href: 'https://frontify.com/brand' };
const ELSEWHERE: LinkDestination = { id: 'b', label: 'Elsewhere', href: 'https://example.com/x' };

const teardown: (() => void)[] = [];
beforeEach(() => {
    vi.useFakeTimers();
});
afterEach(() => {
    for (const clean of teardown.splice(0)) {
        clean();
    }
    vi.useRealTimers();
});

type ProbeProps = {
    search: LinkSearch | undefined;
    query: string;
};

const mountHook = (search: LinkSearch | undefined, initialQuery: string) => {
    const container = window.document.createElement('div');
    const root = createRoot(container);
    let latest: DestinationSearch = { status: 'idle' };
    let currentQuery = initialQuery;
    let currentSearch = search;
    const Probe = ({ search: latestSearch, query }: ProbeProps) => {
        latest = useDestinationSearch(latestSearch, query);
        return null;
    };
    act(() => root.render(<Probe search={currentSearch} query={currentQuery} />));
    const unmount = (): void => act(() => root.unmount());
    teardown.push(() => {
        // Already unmounted by a test that checks that.
        try {
            unmount();
        } catch {}
    });
    return {
        current: () => latest,
        setQuery: (query: string) => {
            currentQuery = query;
            act(() => root.render(<Probe search={currentSearch} query={query} />));
        },
        setSearch: (next: LinkSearch) => {
            currentSearch = next;
            act(() => root.render(<Probe search={currentSearch} query={currentQuery} />));
        },
        unmount,
    };
};

const advance = async (ms: number): Promise<void> => {
    await act(async () => {
        await vi.advanceTimersByTimeAsync(ms);
    });
};

describe('the destination search', () => {
    it('stays idle, with no request, for an empty or blank query', async () => {
        const search = vi.fn<LinkSearch>(() => Promise.resolve([PAGE]));
        const hook = mountHook(search, '   ');

        await advance(1000);

        expect(search).not.toHaveBeenCalled();
        expect(hook.current()).toEqual({ status: 'idle' });
    });

    it('waits for a pause of 200 ms, then asks once with the trimmed query', async () => {
        const search = vi.fn<LinkSearch>(() => Promise.resolve([PAGE]));
        const hook = mountHook(search, '');

        hook.setQuery('br');
        await advance(150);
        hook.setQuery(' bra ');
        await advance(150);
        expect(search).not.toHaveBeenCalled();
        expect(hook.current().status).toBe('searching');

        await advance(50);

        expect(search).toHaveBeenCalledTimes(1);
        expect(search.mock.calls[0]?.[0]).toBe('bra');
        expect(hook.current()).toEqual({ status: 'done', results: [PAGE] });
    });

    it('does not ask again when only the search function changes, and uses the latest one for the next query', async () => {
        const first = vi.fn<LinkSearch>(() => Promise.resolve([PAGE]));
        const second = vi.fn<LinkSearch>(() => Promise.resolve([ELSEWHERE]));
        const hook = mountHook(first, 'a');
        await advance(200);
        expect(first).toHaveBeenCalledTimes(1);

        hook.setSearch(second);
        await advance(1000);

        expect(first).toHaveBeenCalledTimes(1);
        expect(second).not.toHaveBeenCalled();

        hook.setQuery('ab');
        await advance(200);

        expect(first).toHaveBeenCalledTimes(1);
        expect(second).toHaveBeenCalledTimes(1);
    });

    it('aborts the request in flight when a new query arrives, and never shows its answer', async () => {
        const signals: AbortSignal[] = [];
        const resolvers: ((found: readonly LinkDestination[]) => void)[] = [];
        const search: LinkSearch = (_query, signal) => {
            signals.push(signal);
            return new Promise((resolve) => resolvers.push(resolve));
        };
        const hook = mountHook(search, 'a');
        await advance(200);
        expect(signals).toHaveLength(1);

        hook.setQuery('ab');

        expect(signals[0]?.aborted).toBe(true);
        await advance(200);
        expect(signals).toHaveLength(2);
        expect(signals[1]?.aborted).toBe(false);
        await act(async () => {
            resolvers[0]?.([ELSEWHERE]);
            await Promise.resolve();
        });
        expect(hook.current()).toEqual({ status: 'searching' });
        await act(async () => {
            resolvers[1]?.([PAGE]);
            await Promise.resolve();
        });
        expect(hook.current()).toEqual({ status: 'done', results: [PAGE] });
    });

    it('aborts on unmount', async () => {
        const signals: AbortSignal[] = [];
        const search: LinkSearch = (_query, signal) => {
            signals.push(signal);
            return new Promise(() => undefined);
        };
        const hook = mountHook(search, 'a');
        await advance(200);

        hook.unmount();

        expect(signals[0]?.aborted).toBe(true);
    });

    it('drops destinations with an unsafe target', async () => {
        const search: LinkSearch = () =>
            Promise.resolve([PAGE, ELSEWHERE, { id: 'c', label: 'Script', href: 'javascript:alert(1)' }]);
        const hook = mountHook(search, 'a');

        await advance(200);

        expect(hook.current()).toEqual({ status: 'done', results: [PAGE, ELSEWHERE] });
    });

    it('reports a failed search with no results', async () => {
        const search: LinkSearch = () => Promise.reject(new Error('offline'));
        const hook = mountHook(search, 'a');

        await advance(200);

        expect(hook.current()).toEqual({ status: 'failed' });
    });
});
