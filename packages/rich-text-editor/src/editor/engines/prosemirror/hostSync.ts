/* (c) Copyright Frontify Ltd., all rights reserved. */

import { history } from 'prosemirror-history';
import { type Node as PmNode, type Schema } from 'prosemirror-model';
import { type EditorState, type Transaction } from 'prosemirror-state';
import { ReplaceStep, StepMap } from 'prosemirror-transform';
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
    /** Builds the document for an edit the user made, records it as reported and hands it to the host. */
    report: () => void;
    /** Remembers the document a composition starts from, to tell its text from the host's change. */
    compositionStarted: () => void;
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

/** What one document replaced of another: `start` to `oldEnd` in the old one, `start` to `newEnd` in the new one. */
type ChangedRange = { start: number; oldEnd: number; newEnd: number };

/** Where `to` differs from `from`, or null when their content is equal. */
const changedRange = (from: PmNode, to: PmNode): ChangedRange | null => {
    const start = from.content.findDiffStart(to.content);
    const ends = from.content.findDiffEnd(to.content);

    if (start === null || ends === null) {
        return null;
    }

    let { a: oldEnd, b: newEnd } = ends;

    // Neighbouring repeats can make the end fall before the start; ProseMirror's own diff moves both ends the same way.
    const overlap = start - Math.min(oldEnd, newEnd);

    if (overlap > 0) {
        oldEnd += overlap;
        newEnd += overlap;
    }

    return { start, oldEnd, newEnd };
};

/** Whether `change` replaces part of what `start` to `end` held; ranges that only touch do not. */
const changeOverlaps = (change: ChangedRange, start: number, end: number): boolean =>
    change.start < end && start < change.oldEnd;

/** Text the host adds in the composed block may already contain the composed text, so such a change is never rebased. */
const canRebase = (base: PmNode, hostChange: ChangedRange, composedChange: ChangedRange): boolean => {
    const composedBlocks = base.resolve(composedChange.start).blockRange(base.resolve(composedChange.oldEnd));

    if (composedBlocks === null) {
        return false;
    }

    const staysOutOfBlocks = !changeOverlaps(hostChange, composedBlocks.start, composedBlocks.end);
    const onlyRemoves = hostChange.newEnd === hostChange.start;
    const missesComposed = !changeOverlaps(hostChange, composedChange.start, composedChange.oldEnd);

    return staysOutOfBlocks || (onlyRemoves && missesComposed);
};

/** Replaces only what differs from `next`, so a selection outside the change keeps its place. */
const replaceChangedRange = (state: EditorState, next: PmNode): Transaction => {
    const range = changedRange(state.doc, next);

    if (range === null) {
        throw new Error("A host document that differs from the editor's must have a changed range.");
    }

    return state.tr.replace(range.start, range.oldEnd, next.slice(range.start, range.newEnd));
};

type RebaseHostChangeParams = {
    state: EditorState;
    next: PmNode;
    hostChange: ChangedRange;
    composedChange: ChangedRange;
};

/** The host's change moved past the composed one, or null when it no longer fits there. */
const rebaseHostChange = ({ state, next, hostChange, composedChange }: RebaseHostChangeParams): Transaction | null => {
    const { start, oldEnd, newEnd } = hostChange;
    const composedMap = new StepMap([
        composedChange.start,
        composedChange.oldEnd - composedChange.start,
        composedChange.newEnd - composedChange.start,
    ]);
    const step = new ReplaceStep(start, oldEnd, next.slice(start, newEnd)).map(composedMap);
    const transaction = state.tr;

    if (step === null || transaction.maybeStep(step).failed !== null) {
        return null;
    }

    return transaction;
};

type LayerHostChangeParams = {
    state: EditorState;
    /** The document the host's change is measured from. */
    base: PmNode;
    next: PmNode;
};

type HostLayering = {
    /** Null when the editor's document needs no change. */
    transaction: Transaction | null;
    /** Whether what the editor changed since `base` is still there. */
    keepsComposed: boolean;
};

/** Lays what the host changed since `base` over the editor's document; where the host's change cannot be rebased, it wins. */
const layerHostChange = ({ state, base, next }: LayerHostChangeParams): HostLayering => {
    // Drafts (an inline still being made) are in no document the host holds; an echo of what is there leaves them alone.
    if (withoutDrafts(next).eq(withoutDrafts(state.doc))) {
        return { transaction: null, keepsComposed: false };
    }

    const composedChange = changedRange(base, state.doc);

    if (composedChange === null) {
        return { transaction: replaceChangedRange(state, next), keepsComposed: false };
    }

    const hostChange = changedRange(base, next);

    if (hostChange === null || withoutDrafts(next).eq(withoutDrafts(base))) {
        return { transaction: null, keepsComposed: true };
    }

    if (canRebase(base, hostChange, composedChange)) {
        const transaction = rebaseHostChange({ state, next, hostChange, composedChange });

        if (transaction !== null) {
            return { transaction, keepsComposed: true };
        }
    }

    return { transaction: replaceChangedRange(state, next), keepsComposed: false };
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
    // The editor's document before the composition a held document waits for.
    let composedFrom = toEngineDocument(initialDoc, schema);

    const baseFor = (arrival: HostDocArrival): PmNode => {
        switch (arrival) {
            case 'handedOver':
                return getView().state.doc;
            case 'retried':
                return composedFrom;
        }
    };

    const applyDoc = (doc: RteDocumentOf, arrival: HostDocArrival): void => {
        rootExtras = rootExtrasOf(doc);

        const view = getView();
        const next = toEngineDocument(doc, schema);
        const { transaction, keepsComposed } = layerHostChange({ state: view.state, base: baseFor(arrival), next });

        if (transaction !== null) {
            transaction.setMeta(HOST_DOC, true);
            forgetHistory(view, transaction);
            view.dispatch(transaction);
        }

        // The host does not hold a document with the composed text in it, so it is reported instead of agreed.
        if (keepsComposed && !withoutDrafts(view.state.doc).eq(withoutDrafts(next))) {
            onDocApplied(doc);
            report();

            return;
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

    const report = (): void => {
        const emitted = toRteDocument(getView().state.doc, rootExtras);
        record = recordReport(record);
        reportOrders.set(emitted, record.reportCount);
        onDocChange(emitted);
    };

    const compositionStarted = (): void => {
        // A held document is measured from before the first composition it waited through.
        if (heldDocFrame === null) {
            composedFrom = getView().state.doc;
        }
    };

    return {
        setDoc,
        report,
        compositionStarted,
        document: () => toRteDocument(getView().state.doc, rootExtras),
        destroy: dropHeldDoc,
    };
};
