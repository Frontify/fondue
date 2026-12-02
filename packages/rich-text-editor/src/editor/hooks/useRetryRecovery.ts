/* (c) Copyright Frontify Ltd., all rights reserved. */

import { useCallback, useReducer, useRef, useState } from 'react';

import { emptyDocument, newerVersionOf, type RteDocumentOf } from '#/core';

/** Whether the editor was brought back by Try again, and whether the pressed button had focus. */
export type RetryFocus = 'fresh' | 'focused' | 'unfocused';

type UseRetryRecoveryOptions = {
    value: RteDocumentOf | undefined;
    readonly: boolean | undefined;
    onError: ((error: Error) => void) | undefined;
};

type RetryRecovery = {
    attempt: number;
    shellDocument: RteDocumentOf;
    retryFocus: RetryFocus;
    shownDocument: () => RteDocumentOf;
    onShown: (shown: RteDocumentOf) => void;
    onRetry: (hadFocus: boolean) => void;
    focusWasWithin: () => boolean;
    onFocusWithinChange: (focusWithin: boolean) => void;
    onFallbackCatch: (error: Error) => void;
};

export const useRetryRecovery = ({ value, readonly, onError }: UseRetryRecoveryOptions): RetryRecovery => {
    // What the editor last showed: its own edits and the host documents it
    // applied, so an uncontrolled editor keeps its content across readonly
    // toggles and remounts, and a crash can show it. A `value` always wins.
    // A ref, not state: keeping it must not re-render on every keystroke.
    // It lives out here so it outlasts a crashed shell.
    const ownDocumentRef = useRef<RteDocumentOf>(value ?? emptyDocument());
    const document = value ?? ownDocumentRef.current;

    // A new key mounts the boundary and the shell afresh.
    const [attempt, retry] = useReducer((count: number) => count + 1, 0);
    // The host's `value` when Try again was pressed: until it passes another, the editor mounts what the fallback showed.
    const [retriedValue, setRetriedValue] = useState<{ value: RteDocumentOf | undefined } | null>(null);
    let keepsOwnDocument = retriedValue !== null;
    if (retriedValue !== null && retriedValue.value !== value) {
        setRetriedValue(null);
        keepsOwnDocument = false;
    }

    // The fallback retries its view on every new document, which a host may pass on every render.
    const fallbackReportedRef = useRef(false);
    const onFallbackCatch = (error: Error): void => {
        // A readonly editor's view is the one that crashed, already reported.
        if (readonly === true || newerVersionOf(document) !== null || fallbackReportedRef.current) {
            return;
        }
        fallbackReportedRef.current = true;
        onError?.(error);
    };

    // Whether focus is in the editor's UI, so a fallback takes it only when the crash took it away.
    const focusWithinRef = useRef(false);
    // Stable, so the fallback's and the shell's effects do not rerun on every render.
    const shownDocument = useCallback(() => ownDocumentRef.current, []);
    const onShown = useCallback((shown: RteDocumentOf): void => {
        ownDocumentRef.current = shown;
    }, []);
    const focusWasWithin = useCallback(() => focusWithinRef.current, []);
    const onFocusWithinChange = useCallback((focusWithin: boolean): void => {
        focusWithinRef.current = focusWithin;
    }, []);

    // The pressed Retry goes with the fallback, so the editor it brings back takes its focus.
    const [retryFocus, setRetryFocus] = useState<RetryFocus>('fresh');
    const onRetry = (hadFocus: boolean): void => {
        // What replaces the fallback inherits the focus the pressed Retry held.
        focusWithinRef.current = hadFocus;
        if (hadFocus) {
            setRetryFocus('focused');
        } else {
            setRetryFocus('unfocused');
        }
        fallbackReportedRef.current = false;
        setRetriedValue({ value });
        retry();
    };

    let shellDocument = document;
    if (keepsOwnDocument) {
        shellDocument = ownDocumentRef.current;
    }

    return {
        attempt,
        shellDocument,
        retryFocus,
        shownDocument,
        onShown,
        onRetry,
        focusWasWithin,
        onFocusWithinChange,
        onFallbackCatch,
    };
};
