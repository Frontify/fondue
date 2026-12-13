/* (c) Copyright Frontify Ltd., all rights reserved. */

import { AllSelection, Plugin } from 'prosemirror-state';
import { ReplaceStep } from 'prosemirror-transform';

import { HOST_DOC } from '../schema/transactionMeta';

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

            if (after.type !== newState.doc.type.contentMatch.defaultType) {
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
