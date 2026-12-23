/* (c) Copyright Frontify Ltd., all rights reserved. */

import { AllSelection, Selection, TextSelection } from 'prosemirror-state';

export type TextRange = Pick<Selection, '$from' | '$to'>;

/**
 * The text a selection covers. Select All reads from its first to its last text position, since its own ends sit
 * between blocks; every other selection is its own range.
 */
export const textRangeOf = (selection: Selection): TextRange => {
    const { $from, $to } = selection;

    if (!(selection instanceof AllSelection)) {
        return { $from, $to };
    }

    const first = Selection.findFrom($from, 1, true);
    const last = Selection.findFrom($to, -1, true);

    if (!first || !last) {
        return { $from, $to };
    }

    return { $from: first.$from, $to: last.$to };
};

/** The selection itself, except Select All, which becomes a text selection over the text it covers. */
export const textSelectionOf = (selection: Selection): Selection => {
    if (!(selection instanceof AllSelection)) {
        return selection;
    }

    const { $from, $to } = textRangeOf(selection);

    return TextSelection.between($from, $to);
};
