/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type KeyboardEvent, type MutableRefObject, useCallback, useState } from 'react';

import { EDITOR_SHORTCUTS, matchesHotkey } from '#/core';
import { type EditorHandle } from '#/editor/port';

/** The key that moves focus from the text to the toolbar, the usual one for rich text editors. */
const isToolbarHotkey = (event: KeyboardEvent): boolean => matchesHotkey(EDITOR_SHORTCUTS.focusToolbar.key, event);

type UseToolbarFocusOptions = {
    handle: EditorHandle | null;
    editableRef: MutableRefObject<HTMLDivElement | null>;
    hasToolbar: boolean;
    toolbarFloats: boolean;
};

type ToolbarFocus = {
    focusPending: boolean;
    onFocusTaken: () => void;
    onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
};

/**
 * Alt+F10 asks the toolbar to take focus; the toolbar clears the request once
 * it has taken focus, which for a floating bar may be on its first render.
 */
export const useToolbarFocus = ({
    handle,
    editableRef,
    hasToolbar,
    toolbarFloats,
}: UseToolbarFocusOptions): ToolbarFocus => {
    const [focusPending, setFocusPending] = useState(false);
    const onFocusTaken = useCallback((): void => setFocusPending(false), []);

    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
        if (handle === null) {
            return;
        }
        // Escape in the text gives the keyboard a way out that Tab is not —
        // Tab indents in a list. ProseMirror prevents Escape's default itself,
        // so `defaultPrevented` says nothing here: the UI that takes an Escape
        // (the `/` menu, a mention draft) stops it from reaching this handler,
        // and the toolbar and its menus sit outside the editable element.
        const editable = editableRef.current;
        if (event.key === 'Escape' && editable !== null && editable.contains(event.target as Node)) {
            event.preventDefault();
            handle.api.blur();
            return;
        }
        if (event.defaultPrevented) {
            return;
        }

        if (!isToolbarHotkey(event) || !hasToolbar) {
            return;
        }

        // The floating bar only exists over selected text.
        const toolbarIsShown = !toolbarFloats || !handle.api.selection.get().isCollapsed;
        if (toolbarIsShown) {
            event.preventDefault();
            setFocusPending(true);
        }
    };

    return { focusPending, onFocusTaken, onKeyDown };
};
