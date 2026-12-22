/* (c) Copyright Frontify Ltd., all rights reserved. */

import { history } from 'prosemirror-history';
import { type Node as PmNode, type Schema } from 'prosemirror-model';
import { type Transaction } from 'prosemirror-state';
import { type EditorView } from 'prosemirror-view';

import { type RteDocumentOf } from '#/core';
import { type MountOptions } from '#/editor/port';

import {
    createHostRecord,
    type HostDocArrival,
    hostDocAction,
    recordAgreed,
    recordForAction,
    recordReport,
} from './hostRecord';
import { rootExtrasOf, toEngineDocument, toRteDocument, withoutDrafts } from './schema/documentConversion';
import { HOST_DOC } from './schema/transactionMeta';

type HostSyncOptions = {
    getView: () => EditorView;
    schema: Schema;
    initialDoc: RteDocumentOf;
    onDocChange: MountOptions['onDocChange'];
    onDocApplied: MountOptions['onDocApplied'];
};

type HostSync = {
    /** Takes a document the host hands over: applies it, holds it while text is composed, or ignores an echo. */
    setDoc: (doc: RteDocumentOf) => void;
    /** Notes what the document says before the text being composed goes in. */
    compositionStarted: () => void;
    /** Builds the document for an edit the user made, records it as reported and hands it to the host. */
    report: () => void;
    document: () => RteDocumentOf;
    destroy: () => void;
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

    const transaction = view.state.tr.replace(start, endA, next.slice(start, endB));
    transaction.setMeta(HOST_DOC, true);
    forgetHistory(view, transaction);
    view.dispatch(transaction);
};

/** The value protocol between the host and the view: what was reported, what the host handed back, and when to apply it. */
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
    let heldDocFrame: number | null = null;
    let composedFrom = toEngineDocument(initialDoc, schema);
    // What the document said before the composition the held value was handed over in.
    let heldFrom = composedFrom;

    /** Whether `next` only repeats what the document said before the text composed since. */
    const isOutdatedByComposition = (next: PmNode, current: PmNode): boolean => {
        const before = withoutDrafts(heldFrom);

        return withoutDrafts(next).eq(before) && !withoutDrafts(current).eq(before);
    };

    const applyDoc = (doc: RteDocumentOf, arrival: HostDocArrival): void => {
        rootExtras = rootExtrasOf(doc);

        const view = getView();
        const next = toEngineDocument(doc, schema);

        // A held value that brings no change must not cost the composed text, and the host is told what it missed.
        if (arrival === 'retried' && isOutdatedByComposition(next, view.state.doc)) {
            onDocApplied(doc);
            report();

            return;
        }

        // Drafts (an inline still being made) are in no document the host holds; an echo of what is there leaves them alone.
        if (!withoutDrafts(next).eq(withoutDrafts(view.state.doc))) {
            replaceChangedRange(view, next);
        }

        record = recordAgreed(record, doc);
        onDocApplied(doc);
    };

    const dropHeldDoc = (): void => {
        if (heldDocFrame !== null) {
            cancelAnimationFrame(heldDocFrame);
            heldDocFrame = null;
        }
    };

    const decideDoc = (doc: RteDocumentOf, arrival: HostDocArrival): void => {
        // The newest document the host hands over wins, so one still held is dropped whatever this one is.
        dropHeldDoc();

        const action = hostDocAction({
            record,
            doc,
            reportOrder: reportOrders.get(doc),
            composing: getView().composing,
            arrival,
        });
        record = recordForAction(record, action);

        switch (action.kind) {
            case 'unchanged':
            case 'echo':
                break;
            case 'wait':
                heldFrom = composedFrom;
                holdDoc(doc);
                break;
            case 'keepWaiting':
                holdDoc(doc);
                break;
            case 'apply':
                applyDoc(doc, arrival);
                break;
        }
    };

    const holdDoc = (doc: RteDocumentOf): void => {
        heldDocFrame = requestAnimationFrame(() => {
            heldDocFrame = null;
            decideDoc(doc, 'retried');
        });
    };

    const setDoc = (doc: RteDocumentOf): void => {
        decideDoc(doc, 'handedOver');
    };

    const compositionStarted = (): void => {
        composedFrom = getView().state.doc;
    };

    const report = (): void => {
        const emitted = toRteDocument(getView().state.doc, rootExtras);
        record = recordReport(record);
        reportOrders.set(emitted, record.reportCount);
        onDocChange(emitted);
    };

    return {
        setDoc,
        compositionStarted,
        report,
        document: () => toRteDocument(getView().state.doc, rootExtras),
        destroy: dropHeldDoc,
    };
};
