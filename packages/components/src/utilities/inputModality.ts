/* (c) Copyright Frontify Ltd., all rights reserved. */

export type InputModality = 'keyboard' | 'pointer';

const MODIFIER_KEYS = new Set(['Alt', 'AltGraph', 'Control', 'Meta', 'Shift']);
const CAPTURE_PHASE: AddEventListenerOptions = { capture: true };
const INITIAL_INPUT_MODALITY: InputModality = 'keyboard';

/**
 * Tracks whether the last interaction inside an event target came from the keyboard or a pointer.
 *
 * @param eventTarget - The target whose key and pointer presses are observed.
 * @returns A getter for the latest input modality, `keyboard` before any interaction and after the target loses focus.
 */
export const trackInputModality = (eventTarget: EventTarget): (() => InputModality) => {
    let inputModality: InputModality = INITIAL_INPUT_MODALITY;

    eventTarget.addEventListener(
        'keydown',
        (event) => {
            // Autofill sends a plain keydown event, and a modifier alone precedes a modified click or a window switch
            if (!(event instanceof KeyboardEvent) || MODIFIER_KEYS.has(event.key)) {
                return;
            }

            inputModality = 'keyboard';
        },
        CAPTURE_PHASE,
    );
    eventTarget.addEventListener(
        'pointerdown',
        () => {
            inputModality = 'pointer';
        },
        CAPTURE_PHASE,
    );
    // Presses in an iframe or the browser's controls are invisible here; no capture, so descendant blurs are not heard
    eventTarget.addEventListener('blur', () => {
        inputModality = INITIAL_INPUT_MODALITY;
    });

    return () => inputModality;
};

const trackWindowInputModality = (): (() => InputModality) => {
    if (typeof window === 'undefined') {
        return () => INITIAL_INPUT_MODALITY;
    }

    return trackInputModality(window);
};

// Tracks from module load because a dialog is often mounted only after the interaction that opens it
export const getInputModality = trackWindowInputModality();
