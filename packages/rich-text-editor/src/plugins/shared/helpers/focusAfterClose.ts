/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type EditorControlApi } from '#/core';

const CONTENT_PROPS = {
    onCloseAutoFocus: (event: Event): void => event.preventDefault(),
};

/**
 * Where focus goes when a toolbar flyout closes: back to the text at once when the
 * user ended it from inside (Save, Cancel, Escape), and wherever they put it when
 * they clicked or tabbed away. Radix's own close focus comes after a delay and would
 * override what was typed since, so it is always prevented.
 *
 * `Flyout.Content` forwards `onCloseAutoFocus` without declaring it, hence the
 * props object to spread.
 */
export const focusAfterClose = (
    api: EditorControlApi,
): {
    /** Call as the flyout is closed from inside. */
    returnToText: () => void;
    /** Spread onto `Flyout.Content`. */
    contentProps: object;
} => ({
    returnToText: () => api.focus(),
    contentProps: CONTENT_PROPS,
});
