/* (c) Copyright Frontify Ltd., all rights reserved. */

import { afterEach, describe, expect, it, vi } from 'vitest';

import { getInputModality, trackInputModality } from '../inputModality';

const pressKey = (eventTarget: EventTarget, key: string) => {
    eventTarget.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
};

const pressPointer = (eventTarget: EventTarget) => {
    eventTarget.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
};

describe('trackInputModality', () => {
    it('reports keyboard before any interaction', () => {
        const readInputModality = trackInputModality(new EventTarget());

        expect(readInputModality()).toBe('keyboard');
    });

    it('reports pointer after a pointer press', () => {
        const eventTarget = new EventTarget();
        const readInputModality = trackInputModality(eventTarget);

        pressPointer(eventTarget);

        expect(readInputModality()).toBe('pointer');
    });

    it('reports keyboard after a key press that follows a pointer press', () => {
        const eventTarget = new EventTarget();
        const readInputModality = trackInputModality(eventTarget);

        pressPointer(eventTarget);
        pressKey(eventTarget, 'Enter');

        expect(readInputModality()).toBe('keyboard');
    });

    it.each(['Alt', 'AltGraph', 'Control', 'Meta', 'Shift'])('keeps pointer when %s is pressed', (modifierKey) => {
        const eventTarget = new EventTarget();
        const readInputModality = trackInputModality(eventTarget);

        pressPointer(eventTarget);
        pressKey(eventTarget, modifierKey);

        expect(readInputModality()).toBe('pointer');
    });

    it('keeps pointer when a keydown event is not a keyboard event', () => {
        const eventTarget = new EventTarget();
        const readInputModality = trackInputModality(eventTarget);

        pressPointer(eventTarget);
        eventTarget.dispatchEvent(new Event('keydown'));

        expect(readInputModality()).toBe('pointer');
    });

    it('reports keyboard after the target loses focus', () => {
        const eventTarget = new EventTarget();
        const readInputModality = trackInputModality(eventTarget);

        pressPointer(eventTarget);
        eventTarget.dispatchEvent(new FocusEvent('blur'));

        expect(readInputModality()).toBe('keyboard');
    });

    it('keeps pointer when a descendant loses focus', () => {
        const container = document.createElement('div');
        const child = document.createElement('button');
        container.append(child);
        const readInputModality = trackInputModality(container);

        pressPointer(child);
        child.dispatchEvent(new FocusEvent('blur'));

        expect(readInputModality()).toBe('pointer');
    });

    it('sees presses that a descendant stops from bubbling', () => {
        const container = document.createElement('div');
        const child = document.createElement('button');
        container.append(child);
        child.addEventListener('pointerdown', (event) => event.stopPropagation());
        child.addEventListener('keydown', (event) => event.stopPropagation());
        const readInputModality = trackInputModality(container);

        pressPointer(child);
        expect(readInputModality()).toBe('pointer');

        pressKey(child, 'Enter');
        expect(readInputModality()).toBe('keyboard');
    });
});

describe('getInputModality', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        vi.resetModules();
    });

    it('follows presses on the window', () => {
        pressPointer(window);

        expect(getInputModality()).toBe('pointer');
    });

    it('reports keyboard when imported without a window', async () => {
        vi.stubGlobal('window', undefined);
        vi.resetModules();

        const serverModule = await import('../inputModality');

        expect(serverModule.getInputModality()).toBe('keyboard');
    });
});
