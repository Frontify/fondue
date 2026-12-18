/* (c) Copyright Frontify Ltd., all rights reserved. */

import { history, undoDepth } from 'prosemirror-history';
import { type Node as PmNode, type Schema } from 'prosemirror-model';
import { type Transaction } from 'prosemirror-state';
import { type EditorView } from 'prosemirror-view';

import { type RteDocumentOf } from '#/core';
import { type MountOptions } from '#/editor/port';

import { createHostRecord, hostDocAction, recordAgreed, recordEcho, recordHandOver, recordReport } from './hostRecord';
import { rootExtrasOf, toEngineDocument, toRteDocument, withoutDrafts } from './schema/documentConversion';
import { HOST_DOC } from './schema/transactionMeta';

/** Schedules the next try of a host document held while text is composed. */
export type FrameScheduler = {
    request: (callback: () => void) => number;
    cancel: (frame: number) => void;
};

export type HostSyncOptions = {
    getView: () => EditorView;
    schema: Schema;
    initialDoc: RteDocumentOf;
    frames: FrameScheduler;
    onDocChange: MountOptions['onDocChange'];
    onDocApplied: MountOptions['onDocApplied'];
};

export type HostSync = {
    /** Takes a document the host hands over: applies it, holds it while text is composed, or ignores an echo. */
    setDoc: (doc: RteDocumentOf) => void;
    /** Builds the document for an edit the user made, records it as reported and hands it to the host. */
    report: () => void;
    document: () => RteDocumentOf;
    destroy: () => void;
};

/** Makes the transaction leave the undo history empty, so undo never reaches back over a host change. */
const forgetHistory = (view: EditorView, transaction: Transaction): void => {
    // prosemirror-history does not export its plugin key or its empty state, so both are read from a fresh plugin.
    const { key, state } = history().spec;
    if (key === undefined || state === undefined || key.getState(view.state) === undefined) {
        throw new Error('The editor has no history plugin to clear.');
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
        return;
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

    if (undoDepth(view.state) !== 0) {
        throw new Error('prosemirror-history no longer accepts the cleared history.');
    }
};

/** The value protocol between the host and the view: what was reported, what the host handed back, and when to apply it. */
export const createHostSync = ({
    getView,
    schema,
    initialDoc,
    frames,
    onDocChange,
    onDocApplied,
}: HostSyncOptions): HostSync => {
    let record = createHostRecord(initialDoc);
    // The order each document was reported in, which tells an echo from a reset.
    const reportOrders = new WeakMap<RteDocumentOf, number>();
    // The document's own undeclared keys: only the host changes them, so they live here, not in the engine document.
    let rootExtras = rootExtrasOf(initialDoc);
    let heldDocFrame: number | null = null;

    const applyDoc = (doc: RteDocumentOf): void => {
        record = recordHandOver(record);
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

    const dropHeldDoc = (): void => {
        if (heldDocFrame !== null) {
            frames.cancel(heldDocFrame);
            heldDocFrame = null;
        }
    };

    const decideDoc = (doc: RteDocumentOf, retry: boolean): void => {
        // The newest document the host hands over wins, so one still held is dropped whatever this one is.
        dropHeldDoc();

        const action = hostDocAction({
            record,
            doc,
            reportOrder: reportOrders.get(doc),
            composing: getView().composing,
            retry,
        });

        switch (action.kind) {
            case 'unchanged':
                return;
            case 'echo':
                record = recordEcho(record, action.order);
                return;
            case 'wait':
                // Held or not, the host now holds a document of its own, so what it hands back after this is a reset.
                record = recordHandOver(record);
                holdDoc(doc);
                return;
            case 'keepWaiting':
                holdDoc(doc);
                return;
            case 'apply':
                applyDoc(doc);
                break;
        }
    };

    const holdDoc = (doc: RteDocumentOf): void => {
        heldDocFrame = frames.request(() => {
            heldDocFrame = null;
            decideDoc(doc, true);
        });
    };

    const setDoc = (doc: RteDocumentOf): void => {
        decideDoc(doc, false);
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
        destroy: dropHeldDoc,
    };
};
