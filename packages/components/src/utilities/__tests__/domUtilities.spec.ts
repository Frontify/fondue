/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type FocusEvent } from 'react';
import { describe, expect, it } from 'vitest';

import {
    MAX_HEIGHT_MARGIN,
    setMaxHeightToAvailableSpace,
    isElementVisible,
    hideFocusRingOnPointerEntry,
} from '../domUtilities';

describe('setMaxHeightToAvailableSpace', () => {
    Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 800 });
    it('sets maxHeight correctly if dialog overflows the bottom', () => {
        const dialog = document.createElement('div');
        Object.defineProperty(dialog, 'getBoundingClientRect', {
            writable: true,
            value: () => ({ top: 750, bottom: 850 }),
        });

        setMaxHeightToAvailableSpace(dialog);
        expect(dialog.style.maxHeight).toBe(`${800 - 750 - MAX_HEIGHT_MARGIN}px`);
    });

    it('sets maxHeight correctly if dialog overflows the top', () => {
        const dialog = document.createElement('div');
        Object.defineProperty(dialog, 'getBoundingClientRect', {
            writable: true,
            value: () => ({ top: -50, bottom: 100 }),
        });

        setMaxHeightToAvailableSpace(dialog);
        expect(dialog.style.maxHeight).toBe(`${100 - MAX_HEIGHT_MARGIN}px`);
    });

    it('does not change maxHeight if dialog fits within the viewport', () => {
        const dialog = document.createElement('div');
        Object.defineProperty(dialog, 'getBoundingClientRect', {
            writable: true,
            value: () => ({ top: 200, bottom: 600 }),
        });

        setMaxHeightToAvailableSpace(dialog);
        expect(dialog.style.maxHeight).toBe('');
    });
});

describe('isElementVisible', () => {
    it('should return true for an element that is visible in the viewport', () => {
        const element = document.createElement('div');
        document.body.appendChild(element);

        Object.assign(element.style, { width: '100px', height: '100px', display: 'block' });
        Object.defineProperty(element, 'getBoundingClientRect', {
            value: () => ({ top: 50, left: 50, bottom: 150, right: 150, width: 100, height: 100 }),
        });

        expect(isElementVisible(element)).toBe(true);
        element.remove();
    });

    it('should return false for an element with display none', () => {
        const element = document.createElement('div');
        Object.assign(element.style, { display: 'none' });

        expect(isElementVisible(element)).toBe(false);
    });

    it('should return false for an element with zero opacity', () => {
        const element = document.createElement('div');
        Object.assign(element.style, { opacity: '0' });

        expect(isElementVisible(element)).toBe(false);
    });

    it('should return false for an element outside the viewport', () => {
        const element = document.createElement('div');
        Object.defineProperty(element, 'getBoundingClientRect', {
            value: () => ({ top: -100, left: -100, bottom: -50, right: -50, width: 50, height: 50 }),
        });

        expect(isElementVisible(element)).toBe(false);
    });

    it('should return false for an element with visibility hidden', () => {
        const element = document.createElement('div');
        Object.assign(element.style, { visibility: 'hidden' });

        expect(isElementVisible(element)).toBe(false);
    });
});

type FocusEventNodes = {
    currentTarget: HTMLElement;
    target: HTMLElement;
    relatedTarget: HTMLElement | null;
};

// The helper reads only these three nodes, so the rest of React's synthetic event is left out
const focusEventOf = (nodes: FocusEventNodes) => nodes as unknown as FocusEvent<HTMLElement>;

const renderContainer = () => {
    const container = document.createElement('div');
    const field = document.createElement('input');
    const sibling = document.createElement('button');
    const outside = document.createElement('button');
    container.append(field, sibling);

    return { container, field, sibling, outside };
};

describe('hideFocusRingOnPointerEntry', () => {
    it('hides the focus ring when focus enters the container from outside', () => {
        const { container, field, outside } = renderContainer();

        hideFocusRingOnPointerEntry(
            focusEventOf({ currentTarget: container, target: field, relatedTarget: outside }),
            'pointer',
        );

        expect(field.dataset.showFocusRing).toBe('false');
    });

    it('hides the focus ring when there is no previously focused element', () => {
        const { container, field } = renderContainer();

        hideFocusRingOnPointerEntry(
            focusEventOf({ currentTarget: container, target: field, relatedTarget: null }),
            'pointer',
        );

        expect(field.dataset.showFocusRing).toBe('false');
    });

    it('leaves the focus ring on a keyboard entry', () => {
        const { container, field, outside } = renderContainer();
        field.dataset.showFocusRing = 'true';

        hideFocusRingOnPointerEntry(
            focusEventOf({ currentTarget: container, target: field, relatedTarget: outside }),
            'keyboard',
        );

        expect(field.dataset.showFocusRing).toBe('true');
    });

    it('leaves a target outside the container untouched', () => {
        const { container, outside } = renderContainer();

        hideFocusRingOnPointerEntry(
            focusEventOf({ currentTarget: container, target: outside, relatedTarget: null }),
            'pointer',
        );

        expect(outside.dataset.showFocusRing).toBeUndefined();
    });

    it('leaves the focus ring when focus moves within the container', () => {
        const { container, field, sibling } = renderContainer();

        hideFocusRingOnPointerEntry(
            focusEventOf({ currentTarget: container, target: field, relatedTarget: sibling }),
            'pointer',
        );

        expect(field.dataset.showFocusRing).toBeUndefined();
    });
});
