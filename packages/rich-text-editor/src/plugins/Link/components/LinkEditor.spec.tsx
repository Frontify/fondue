/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { type EditorControlApi } from '#/core';

import { type LinkValue } from '../helpers/value';

import { LinkEditor } from './LinkEditor';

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

const mountEditor = (value: LinkValue): HTMLElement => {
    const container = window.document.createElement('div');
    window.document.body.append(container);
    const root = createRoot(container);
    act(() => {
        root.render(
            <LinkEditor
                value={value}
                isFocused={false}
                isSelected={false}
                isOpen={false}
                setValue={vi.fn()}
                setOpen={vi.fn()}
                remove={vi.fn()}
                api={{} as unknown as EditorControlApi}
            >
                link text
            </LinkEditor>,
        );
    });
    teardown.push(() => {
        act(() => root.unmount());
        container.remove();
    });

    return container;
};

describe('the link editor', () => {
    it('draws a link to a listed scheme with its address', () => {
        const container = mountEditor({ href: 'slack://channel?team=T0&id=C0' });

        expect(container.querySelector('a')?.getAttribute('href')).toBe('slack://channel?team=T0&id=C0');
    });
});
