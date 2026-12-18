/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { type MentionItem, type MentionItems } from '../types';

import { type PeopleOutcome, usePeople } from './usePeople';

declare global {
    // eslint-disable-next-line no-var
    var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const JANE: MentionItem = { id: 'jane', username: 'jane', name: 'Jane Doe' };
const JOHN: MentionItem = { id: 'john', username: 'john', name: 'John Roe' };

const teardown: (() => void)[] = [];
afterEach(() => {
    for (const clean of teardown.splice(0)) {
        clean();
    }
});

type ProbeProps = {
    items: Parameters<typeof usePeople>[0];
    query: string;
};

const mountHook = (initial: ProbeProps) => {
    const container = window.document.createElement('div');
    const root = createRoot(container);
    let outcome: PeopleOutcome | null = null;
    const Probe = ({ items, query }: ProbeProps) => {
        ({ outcome } = usePeople(items, query));
        return null;
    };
    // Lets the lookup, a promise even for a list, settle.
    const render = async (props: ProbeProps): Promise<void> => {
        await act(async () => {
            root.render(<Probe {...props} />);
            await Promise.resolve();
        });
    };
    teardown.push(() => act(() => root.unmount()));
    return { current: () => outcome, render, ready: render(initial) };
};

describe('the people for a query', () => {
    it('does not look up again when only the search function changes, and calls the latest one for a new query', async () => {
        const first = vi.fn<MentionItems>(() => [JANE]);
        const second = vi.fn<MentionItems>(() => [JOHN]);
        const hook = mountHook({ items: first, query: 'j' });
        await hook.ready;

        await hook.render({ items: second, query: 'j' });

        expect(first).toHaveBeenCalledTimes(1);
        expect(second).not.toHaveBeenCalled();

        await hook.render({ items: second, query: 'jo' });

        expect(first).toHaveBeenCalledTimes(1);
        expect(second).toHaveBeenCalledWith('jo');
        expect(hook.current()).toEqual({ status: 'found', people: [JOHN] });
    });

    it('looks up again when a new list arrives for the same query', async () => {
        const hook = mountHook({ items: [JANE], query: 'j' });
        await hook.ready;
        expect(hook.current()).toEqual({ status: 'found', people: [JANE] });

        await hook.render({ items: [JANE, JOHN], query: 'j' });

        expect(hook.current()).toEqual({ status: 'found', people: [JANE, JOHN] });
    });
});
