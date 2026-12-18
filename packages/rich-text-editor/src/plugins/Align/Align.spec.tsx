/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { ThemeProvider } from '@frontify/fondue-components';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { type EditorControlApi, type RteSelectionSnapshot, type ToolbarItemProps } from '#/core';
import { ENGLISH } from '#/locales/en-US';
import { ENGLISH_TRANSLATE, labelContextOf, resolveLabel } from '#/ui/translation';

import { type AlignAttribute, alignPlugin, checkedAlignmentOf } from './Align';

declare global {
    // eslint-disable-next-line no-var
    var IS_REACT_ACT_ENVIRONMENT: boolean;
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const align = alignPlugin().content?.blockAttributes?.align;

const elementAligned = (textAlign: string): HTMLElement => {
    const element = document.createElement('p');
    element.style.textAlign = textAlign;
    return element;
};

const READ_ALIGNMENTS = ['left', 'right', 'start', 'end', 'center', 'justify'];

describe('the align attribute', () => {
    it.each(READ_ALIGNMENTS)('styles a stored %s as the same text-align', (value) => {
        expect(align?.style(value)).toEqual({ 'text-align': value });
    });

    it('writes no style for any other value', () => {
        for (const value of ['center; background: url(x)', 'inherit', '', 1]) {
            expect(align?.style(value as string)).toBeNull();
        }
    });
});

describe('reading the align attribute from a pasted element', () => {
    it.each(READ_ALIGNMENTS)('keeps text-align %s as given', (textAlign) => {
        expect(align?.parse?.(elementAligned(textAlign))).toBe(textAlign);
    });

    it('reads no alignment from -webkit-center', () => {
        const element = elementAligned('-webkit-center');

        expect(element.style.textAlign).toBe('-webkit-center');
        expect(align?.parse?.(element)).toBeNull();
    });

    it('reads no alignment from an element that sets none', () => {
        expect(align?.parse?.(document.createElement('p'))).toBeNull();
    });
});

type MountToolbarOptions = {
    align?: AlignAttribute['align'];
    dir?: 'ltr' | 'rtl';
};

const unmounts: (() => void)[] = [];
afterEach(() => {
    for (const unmount of unmounts.splice(0)) {
        act(unmount);
    }
});

const mountToolbar = ({ align: blockAlign, dir = 'ltr' }: MountToolbarOptions = {}) => {
    const entry = alignPlugin().toolbar?.[0];
    if (entry?.render === undefined) {
        throw new Error('the align plugin has no custom toolbar entry');
    }
    const updateAttributes = vi.fn<EditorControlApi['blocks']['updateAttributes']>();
    // The toolbar entry reads only blocks.updateAttributes from the whole API.
    const api = {
        blocks: { updateAttributes },
        selection: { blockDirection: () => null },
    } as unknown as EditorControlApi;
    const block = { type: 'paragraph', align: blockAlign };
    const container = document.body.appendChild(document.createElement('div'));
    const root = createRoot(container);
    const Entry = entry.render;
    const props: ToolbarItemProps = {
        api,
        label: resolveLabel(entry.label, labelContextOf(ENGLISH, ENGLISH_TRANSLATE)),
        // The toolbar entry reads only the block of the snapshot.
        selection: { block, blocks: [block] } as unknown as RteSelectionSnapshot,
        selectedNode: null,
        isActive: false,
        toggle: () => {},
        openEditor: () => {},
    };
    act(() =>
        root.render(
            <ThemeProvider dir={dir}>
                <Entry {...props} />
            </ThemeProvider>,
        ),
    );
    unmounts.push(() => {
        root.unmount();
        container.remove();
    });

    const radios = [...container.querySelectorAll<HTMLElement>('[role="radiogroup"] [role="radio"]')];

    return { radios, updateAttributes };
};

const namesOf = (radios: HTMLElement[]): (string | null)[] => radios.map((radio) => radio.getAttribute('aria-label'));

describe('the alignment toolbar entry', () => {
    it('lists left, centre, right and justify, with the first checked when the block has none', () => {
        const { radios } = mountToolbar();

        expect(namesOf(radios)).toEqual(['Align left', 'Align center', 'Align right', 'Justify']);
        expect(radios[0]?.getAttribute('aria-checked')).toBe('true');
    });

    it('stores left when the first radio is chosen', () => {
        const { radios, updateAttributes } = mountToolbar({ align: 'center' });

        act(() => radios[0]?.click());

        expect(updateAttributes).toHaveBeenCalledWith({ align: 'left' });
    });

    it('clears the alignment when the checked radio is chosen again', () => {
        const { radios, updateAttributes } = mountToolbar({ align: 'right' });

        act(() => radios[2]?.click());

        expect(updateAttributes).toHaveBeenCalledWith({ align: null });
    });

    it.each([
        ['start', 'ltr', 0, 'left'],
        ['end', 'ltr', 2, 'right'],
        ['start', 'rtl', 2, 'right'],
        ['end', 'rtl', 0, 'left'],
    ] as const)(
        'stores %s in a %s editor as the physical side its checked radio names, rather than clearing it',
        (stored, dir, index, written) => {
            const { radios, updateAttributes } = mountToolbar({ align: stored, dir });

            expect(radios[index]?.getAttribute('aria-checked')).toBe('true');

            act(() => radios[index]?.click());

            expect(updateAttributes).toHaveBeenCalledWith({ align: written });
        },
    );
});

describe('the checked alignment', () => {
    it.each([
        [undefined, 'ltr', 'left'],
        [undefined, 'rtl', 'right'],
        ['left', 'ltr', 'left'],
        ['left', 'rtl', 'left'],
        ['right', 'ltr', 'right'],
        ['right', 'rtl', 'right'],
        ['center', 'ltr', 'center'],
        ['center', 'rtl', 'center'],
        ['justify', 'ltr', 'justify'],
        ['justify', 'rtl', 'justify'],
        ['start', 'ltr', 'left'],
        ['start', 'rtl', 'right'],
        ['end', 'ltr', 'right'],
        ['end', 'rtl', 'left'],
    ] as const)('shows a stored %s in a %s editor as %s', (stored, direction, expected) => {
        expect(checkedAlignmentOf(stored, direction)).toBe(expected);
    });
});
