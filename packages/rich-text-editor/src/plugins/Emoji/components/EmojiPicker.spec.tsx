/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { deDE } from '#/locales/de-DE';
import { enUS } from '#/locales/en-US';
import { translatorFor, TranslationContext, type Translate } from '#/ui/translation';

import { type EmojiItem } from '../types';

import { ANNOUNCE_DELAY_MS, EmojiPicker } from './EmojiPicker';

declare global {
    // eslint-disable-next-line no-var
    var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const EMOJIS: EmojiItem[] = [
    { emoji: '😄', shortcodes: ['smile'], name: 'Grinning face with smiling eyes', category: 'Smileys' },
    { emoji: '🐶', shortcodes: ['dog'], name: 'Dog face', category: 'Animals' },
    { emoji: '😏', shortcodes: ['smirk'], name: 'Smirking face', category: 'Smileys' },
];

/** Matches two emojis of the fixture: smile and smirk. */
const TWO_MATCHES_QUERY = 's';

const teardown: (() => void)[] = [];
afterEach(() => {
    for (const clean of teardown.splice(0)) {
        clean();
    }
});

const settle = (): void => {
    act(() => {
        vi.advanceTimersByTime(ANNOUNCE_DELAY_MS);
    });
};

const mountPicker = (translate: Translate = translatorFor(enUS)) => {
    const container = window.document.createElement('div');
    window.document.body.append(container);
    const root = createRoot(container);
    const onPick = vi.fn();
    act(() => {
        root.render(
            <TranslationContext.Provider value={translate}>
                <EmojiPicker emojis={EMOJIS} onPick={onPick} />
            </TranslationContext.Provider>,
        );
    });
    teardown.push(() => {
        act(() => root.unmount());
        container.remove();
    });
    const search = container.querySelector('input');
    if (!search) {
        throw new Error('no search field');
    }
    const type = (text: string): void => {
        act(() => {
            const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
            setValue?.call(search, text);
            search.dispatchEvent(new Event('input', { bubbles: true }));
        });
    };
    const buttons = (): string[] =>
        [...container.querySelectorAll('button[aria-label]')].map((button) => button.textContent ?? '');
    return { container, search, type, buttons, onPick };
};

describe('the emoji picker', () => {
    it('shows every emoji by section, sections in list order', () => {
        const { container, buttons } = mountPicker();

        expect([...container.querySelectorAll('section')].map((section) => section.getAttribute('aria-label'))).toEqual(
            ['Smileys', 'Animals'],
        );
        expect(buttons()).toEqual(['😄', '😏', '🐶']);
    });

    it('names the search results with the legend of their group', () => {
        const { container, type } = mountPicker();

        type('dog');

        expect(container.querySelector('fieldset > legend:first-child')?.textContent).toBe('Search results');
    });

    it('narrows to the matches as the search is typed, and Enter picks the first', () => {
        const { search, type, buttons, onPick } = mountPicker();

        type('dog');
        expect(buttons()).toEqual(['🐶']);

        act(() => {
            search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
        });
        expect(onPick).toHaveBeenCalledWith(EMOJIS[1]);
    });

    it('does not pick on Enter while composing', () => {
        const { search, type, onPick } = mountPicker();

        type('dog');

        act(() => {
            search.dispatchEvent(
                new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, isComposing: true }),
            );
        });
        expect(onPick).not.toHaveBeenCalled();
    });

    it('does not pick on Enter with IME keyCode', () => {
        const { search, type, onPick } = mountPicker();

        type('dog');

        act(() => {
            const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
            if (event.keyCode === 0) {
                Object.defineProperty(event, 'keyCode', { value: 229 });
            }
            search.dispatchEvent(event);
        });
        expect(onPick).not.toHaveBeenCalled();
    });

    it('says when nothing matches', () => {
        const { container, type, buttons } = mountPicker();

        type('zz');

        expect(buttons()).toEqual([]);
        expect(container.textContent).toContain('No results');
    });

    it('announces the result count, or no results, once typing pauses', () => {
        vi.useFakeTimers();
        teardown.push(() => vi.useRealTimers());
        const { container, type } = mountPicker();
        const status = (): string => container.querySelector('output')?.textContent ?? '';

        type(TWO_MATCHES_QUERY);
        type('sm');
        expect(status()).toBe('');

        settle();
        expect(status()).toBe('Results: 2');

        type('dog');
        settle();
        expect(status()).toBe('Results: 1');

        type('zz');
        settle();
        expect(status()).toBe('No results');
    });

    it('announces the results in the language of the editor', () => {
        vi.useFakeTimers();
        teardown.push(() => vi.useRealTimers());
        const german = translatorFor(deDE);
        const { container, type } = mountPicker(german);
        const status = (): string => container.querySelector('output')?.textContent ?? '';

        type('zz');
        settle();
        expect(status()).toBe(german('RichTextEditor_noResults'));

        type(TWO_MATCHES_QUERY);
        settle();
        expect(status()).toBe(german('RichTextEditor_results', { count: '2' }));
    });

    it('picks an emoji on a click', () => {
        const { container, onPick } = mountPicker();

        act(() => {
            container.querySelector<HTMLButtonElement>('button[aria-label="Smirking face"]')?.click();
        });

        expect(onPick).toHaveBeenCalledWith(EMOJIS[2]);
    });
});
