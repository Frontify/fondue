/* (c) Copyright Frontify Ltd., all rights reserved. */

import { isHistoryTransaction } from 'prosemirror-history';
import { type Node as PmNode, type NodeType } from 'prosemirror-model';
import { AllSelection, type EditorState, Plugin, type Transaction } from 'prosemirror-state';
import { ReplaceStep } from 'prosemirror-transform';

import { HOST_DOC } from '../schema/transactionMeta';

/** The meta prosemirror-view sets on a transaction made by input method composition. */
const COMPOSITION_META = 'composition';

/** Host documents, history and composition are not the user's own replacement of the selection. */
const isLeftAlone = (transactions: readonly Transaction[]): boolean => {
    if (transactions.some((transaction) => transaction.getMeta(HOST_DOC) === true)) {
        return true;
    }

    // Undo and redo restore a document as it was, whatever block it holds.
    if (transactions.some((transaction) => isHistoryTransaction(transaction))) {
        return true;
    }

    // Swapping the block's element mid-composition would break the composition.
    return transactions.some((transaction) => transaction.getMeta(COMPOSITION_META) !== undefined);
};

/** Only an edit that replaced the whole document: a block type or attribute change is a deliberate choice. */
const replacedWholeDocument = (transactions: readonly Transaction[], oldState: EditorState): boolean => {
    if (!(oldState.selection instanceof AllSelection)) {
        return false;
    }

    const edit = transactions.find((transaction) => transaction.docChanged);
    const firstStep = edit?.steps[0];
    if (!(firstStep instanceof ReplaceStep)) {
        return false;
    }

    return firstStep.from === 0 && firstStep.to === oldState.doc.content.size;
};

/** The document's only child when it is a textblock. */
const soleTextblock = (doc: PmNode): PmNode | null => {
    const block = doc.firstChild;
    if (doc.childCount !== 1 || block === null) {
        return null;
    }

    if (!block.isTextblock) {
        return null;
    }

    return block;
};

/** The default block with its default attributes, which a refill leaves and a pasted block with its own markup does not. */
const isPlainDefaultBlock = (block: PmNode, docType: NodeType): boolean => {
    const fresh = docType.contentMatch.defaultType?.createAndFill();
    if (fresh === null || fresh === undefined) {
        return false;
    }

    return block.hasMarkup(fresh.type, fresh.attrs);
};

/**
 * Keeps the type and attributes of a document's only text block when an edit
 * replaces everything selected, where ProseMirror would refill the document
 * with a plain paragraph. Two or more blocks still reset to a paragraph.
 */
export const soleBlockPlugin = (): Plugin =>
    new Plugin({
        appendTransaction(transactions, oldState, newState) {
            if (isLeftAlone(transactions)) {
                return null;
            }

            if (!replacedWholeDocument(transactions, oldState)) {
                return null;
            }

            const before = soleTextblock(oldState.doc);
            const after = soleTextblock(newState.doc);
            if (before === null || after === null) {
                return null;
            }

            if (!isPlainDefaultBlock(after, newState.doc.type)) {
                return null;
            }

            const alreadyRestored = after.hasMarkup(before.type, before.attrs);
            if (alreadyRestored) {
                return null;
            }

            // A code block, for one, cannot take the marks the replacement carries.
            if (!before.type.validContent(after.content)) {
                return null;
            }

            return newState.tr.setNodeMarkup(0, before.type, before.attrs);
        },
    });
