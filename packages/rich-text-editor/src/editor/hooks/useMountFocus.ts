/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type MutableRefObject, useEffect, useRef, useState } from 'react';

import { type FocusPosition } from '#/core';
import { type EditorHandle } from '#/editor/port';

import { type RetryFocus } from './useRetryRecovery';

/** What a new shell focuses: nothing, the text at a caret position, or the readonly view. */
type MountFocusTarget = { kind: 'none' } | { kind: 'text'; position: FocusPosition } | { kind: 'view' };

type MountFocusTargetParams = {
    retryFocus: RetryFocus;
    readOnly: boolean;
    autoFocus: FocusPosition | undefined;
};

/** The tabindex that makes an element focusable by script but not by Tab. */
const FOCUSABLE_BY_SCRIPT_ONLY = -1;

/** What the first render of a shell focuses, given how the editor came to be mounted. */
const mountFocusTarget = ({ retryFocus, readOnly, autoFocus }: MountFocusTargetParams): MountFocusTarget => {
    switch (retryFocus) {
        case 'fresh':
            if (readOnly || autoFocus === undefined) {
                return { kind: 'none' };
            }
            return { kind: 'text', position: autoFocus };
        case 'focused':
            if (readOnly) {
                return { kind: 'view' };
            }
            return { kind: 'text', position: 'end' };
        case 'unfocused':
            if (readOnly) {
                return { kind: 'none' };
            }
            return { kind: 'text', position: 'end' };
    }
};

type UseMountFocusOptions = {
    retryFocus: RetryFocus;
    readOnly: boolean;
    autoFocus: FocusPosition | undefined;
    handle: EditorHandle | null;
};

type MountFocus = {
    readonlyViewRef: MutableRefObject<HTMLDivElement | null>;
    readonlyViewTabIndex: number | undefined;
};

export const useMountFocus = ({ retryFocus, readOnly, autoFocus, handle }: UseMountFocusOptions): MountFocus => {
    // A pending focus request is spent once, never claiming focus when editing is turned on later.
    // A readonly retry has no text to focus, so the view takes the focus the pressed Retry held.
    const [mountFocus] = useState(() => mountFocusTarget({ retryFocus, readOnly, autoFocus }));
    const focusPendingRef = useRef(mountFocus.kind === 'text');
    const readonlyViewRef = useRef<HTMLDivElement | null>(null);
    useEffect(() => {
        if (mountFocus.kind === 'view') {
            readonlyViewRef.current?.focus();
        }
    }, [mountFocus]);
    useEffect(() => {
        if (!focusPendingRef.current) {
            return;
        }

        // Turning editing off cancels the request, so editing that comes back takes no focus.
        if (readOnly) {
            focusPendingRef.current = false;
            return;
        }

        if (handle === null) {
            return;
        }

        // The newer handle from the same commit takes the focus.
        if (handle.isDestroyed()) {
            return;
        }

        if (mountFocus.kind !== 'text') {
            return;
        }

        focusPendingRef.current = false;
        handle.api.focus(mountFocus.position);
    }, [handle, mountFocus, readOnly]);

    let readonlyViewTabIndex: number | undefined;
    if (mountFocus.kind === 'view') {
        readonlyViewTabIndex = FOCUSABLE_BY_SCRIPT_ONLY;
    }

    return { readonlyViewRef, readonlyViewTabIndex };
};
