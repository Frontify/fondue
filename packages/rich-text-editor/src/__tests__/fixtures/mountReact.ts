/* (c) Copyright Frontify Ltd., all rights reserved. */

import { act, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach } from 'vitest';

declare global {
    // eslint-disable-next-line no-var
    var IS_REACT_ACT_ENVIRONMENT: boolean;
}

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const teardown: (() => void)[] = [];

afterEach(() => {
    for (const clean of teardown.splice(0)) {
        clean();
    }
});

/** Renders `element` into the page and removes it after the test. */
export const mount = (element: ReactNode): HTMLElement => {
    const container = window.document.createElement('div');
    window.document.body.append(container);
    const root = createRoot(container);
    act(() => {
        root.render(element);
    });
    teardown.push(() => {
        act(() => root.unmount());
        container.remove();
    });

    return container;
};

/** The text of the first mention in `container`. */
export const labelIn = (container: HTMLElement): string | undefined =>
    container.querySelector('[data-mention-id]')?.textContent ?? undefined;

/** Registers `restore` to run after the test, once the mounted elements are removed. */
export const afterTest = (restore: () => void): void => {
    teardown.push(restore);
};
