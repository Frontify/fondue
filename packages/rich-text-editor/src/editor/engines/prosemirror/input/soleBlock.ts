/* (c) Copyright Frontify Ltd., all rights reserved. */

import { isHistoryTransaction } from 'prosemirror-history';
import { AllSelection, Plugin } from 'prosemirror-state';
import { ReplaceStep } from 'prosemirror-transform';

import { HOST_DOC } from '../schema/transactionMeta';

/** The meta prosemirror-view sets on a transaction made by input method composition. */
const COMPOSITION_META = 'composition';

/**
 * Keeps the type and attributes of a document's only text block when an edit
 * replaces everything selected, where ProseMirror would refill the document
 * with a plain paragraph. Two or more blocks still reset to a paragraph.
 */
export const soleBlockPlugin = (): Plugin =>
    new Plugin({
        appendTransaction(transactions, oldState, newState) {
            if (transactions.some((transaction) => transaction.getMeta(HOST_DOC) === true)) {
                return null;
            }

            // Undo and redo restore a document as it was, whatever block it holds.
            if (transactions.some(isHistoryTransaction)) {
                return null;
            }

            // Swapping the block's element mid-composition would break the composition.
            if (transactions.some((transaction) => transaction.getMeta(COMPOSITION_META) !== undefined)) {
                return null;
            }

            if (!(oldState.selection instanceof AllSelection)) {
                return null;
            }

            // Only an edit that replaced the whole document: a block type or attribute change is a deliberate choice.
            const edit = transactions.find((transaction) => transaction.docChanged);
            const firstStep = edit?.steps[0];
            if (!(firstStep instanceof ReplaceStep)) {
                return null;
            }

            if (firstStep.from !== 0 || firstStep.to !== oldState.doc.content.size) {
                return null;
            }

            const before = oldState.doc.firstChild;
            if (oldState.doc.childCount !== 1 || before === null || !before.isTextblock) {
                return null;
            }

            const after = newState.doc.firstChild;
            if (newState.doc.childCount !== 1 || after === null || !after.isTextblock) {
                return null;
            }

            // Only the plain default block: a pasted block that brought its own type or attributes stays.
            const fresh = newState.doc.type.contentMatch.defaultType?.createAndFill();
            if (fresh === null || fresh === undefined || !after.hasMarkup(fresh.type, fresh.attrs)) {
                return null;
            }

            if (after.hasMarkup(before.type, before.attrs)) {
                return null;
            }

            // A code block, for one, cannot take the marks the replacement carries.
            if (!before.type.validContent(after.content)) {
                return null;
            }

            return newState.tr.setNodeMarkup(0, before.type, before.attrs);
        },
    });
