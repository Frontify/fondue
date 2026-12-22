/* (c) Copyright Frontify Ltd., all rights reserved. */

import { history } from 'prosemirror-history';
import { type Node as PmNode, type Schema } from 'prosemirror-model';
import { Selection, type Transaction } from 'prosemirror-state';
import { type EditorView } from 'prosemirror-view';

import { type RteDocumentOf } from '#/core';
import { type MountOptions } from '#/editor/port';

import { createHostRecord, hostDocAction, recordAgreed, recordEcho, recordHandOver, recordReport } from './hostRecord';
import { rootExtrasOf, toEngineDocument, toRteDocument, withoutDrafts } from './schema/documentConversion';
import { unshareExtras } from './schema/extraAttributes';
import { HOST_DOC } from './schema/transactionMeta';

type HostSyncOptions = {
    getView: () => EditorView;
    schema: Schema;
    initialDoc: RteDocumentOf;
    onDocChange: MountOptions['onDocChange'];
    onDocApplied: MountOptions['onDocApplied'];
};

type HostSync = {
    /** Takes a document the host hands over: applies it or ignores an echo. */
    setDoc: (doc: RteDocumentOf) => void;
    /** Builds the document for an edit the user made, records it as reported and hands it to the host. */
    report: () => void;
    document: () => RteDocumentOf;
};

/** Makes the transaction leave the undo history empty, so undo never reaches back over a host change. */
const forgetHistory = (view: EditorView, transaction: Transaction): void => {
    // prosemirror-history does not export its plugin key or its empty state, so both are read from a fresh plugin.
    const { key, state } = history().spec;

    if (key === undefined || state === undefined) {
        throw new Error('prosemirror-history no longer exposes its plugin key and initial state.');
    }

    const historyState: unknown = state.init({}, view.state);
    transaction.setMeta(key, { historyState });
};

/** Replaces only what differs from `next`, so a selection outside the change keeps its place. */
const replaceChangedRange = (view: EditorView, next: PmNode): void => {
    const current = view.state.doc;
    const start = current.content.findDiffStart(next.content);
    const ends = current.content.findDiffEnd(next.content);

    if (start === null || ends === null) {
        throw new Error("A host document that differs from the editor's must have a changed range.");
    }

    let { a: endA, b: endB } = ends;

    // Neighbouring repeats can make the end fall before the start; ProseMirror's own diff moves both ends the same way.
    const overlap = start - Math.min(endA, endB);

    if (overlap > 0) {
        endA += overlap;
        endB += overlap;
    }

    const { selection } = view.state;
    const transaction = view.state.tr.replace(start, endA, next.slice(start, endB));

    // A selection of grid cells has one range per cell, and `from`/`to` cover only the first.
    const touchesChange = selection.ranges.some(({ $from, $to }) => $from.pos <= endA && $to.pos >= start);

    // Typing replaces what is selected, which must not be what the host just sent.
    if (!selection.empty && touchesChange) {
        const end = transaction.doc.resolve(transaction.mapping.map(selection.to));
        // Text only: a selected block without any would be replaced too.
        const caret = Selection.findFrom(end, -1, true) ?? Selection.findFrom(end, 1, true);

        if (caret !== null) {
            transaction.setSelection(caret);
        }
    }

    unshareExtras(transaction);
    transaction.setMeta(HOST_DOC, true);
    forgetHistory(view, transaction);
    view.dispatch(transaction);
};

/** The value protocol between the host and the view: what was reported and what the host handed back. */
export const createHostSync = ({
    getView,
    schema,
    initialDoc,
    onDocChange,
    onDocApplied,
}: HostSyncOptions): HostSync => {
    let record = createHostRecord(initialDoc);
    // The order each document was reported in, which tells an echo from a reset.
    const reportOrders = new WeakMap<RteDocumentOf, number>();
    // The document's own undeclared keys: only the host changes them, so they live here, not in the engine document.
    let rootExtras = rootExtrasOf(initialDoc);

    const applyDoc = (doc: RteDocumentOf): void => {
        rootExtras = rootExtrasOf(doc);

        const view = getView();
        const next = toEngineDocument(doc, schema);

        // Drafts (an inline still being made) are in no document the host holds; an echo of what is there leaves them alone.
        if (!withoutDrafts(next).eq(withoutDrafts(view.state.doc))) {
            replaceChangedRange(view, next);
        }

        record = recordAgreed(record, doc);
        onDocApplied(doc);
    };

    const setDoc = (doc: RteDocumentOf): void => {
        const action = hostDocAction({ record, doc, reportOrder: reportOrders.get(doc) });

        switch (action.kind) {
            case 'unchanged':
                return;
            case 'echo':
                record = recordEcho(record, action.order);
                return;
            case 'apply':
                record = recordHandOver(record);
                applyDoc(doc);
                break;
        }
    };

    const report = (): void => {
        const emitted = toRteDocument(getView().state.doc, rootExtras);
        record = recordReport(record);
        reportOrders.set(emitted, record.reportCount);
        onDocChange(emitted);
    };

    return {
        setDoc,
        report,
        document: () => toRteDocument(getView().state.doc, rootExtras),
    };
};
