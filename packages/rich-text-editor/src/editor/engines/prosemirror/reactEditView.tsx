/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type Node as PmNode } from 'prosemirror-model';
import { TextSelection } from 'prosemirror-state';
import { type EditorView, type NodeView, type ViewMutationRecord } from 'prosemirror-view';
import { type ComponentType, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { type EditorControlApi, type EditProps } from '#/core';
import { type ViewPortals } from '#/editor/port';

import { type OpenEditors } from './openEditors';

/**
 * A plugin's `edit` view, for any kind of node. `TCurrent` is what its value can be right now
 */
export type EditComponent<TCurrent = Record<string, unknown>> = ComponentType<
    EditProps<Record<string, unknown>, TCurrent>
>;

/** What a live view last handed its component; the callbacks are stable, so this is all that changes. */
export type Painted = { focused: boolean; selected: boolean; open: boolean; value: unknown };

const samePaint = (a: Painted | null, b: Painted): boolean =>
    a !== null && a.focused === b.focused && a.selected === b.selected && a.open === b.open && a.value === b.value;

/** What a repaint reports: the view's type, and whether the selection is in it. */
type PaintResult = { type: string; focused: boolean };

/** A view whose props follow the selection (focus, selection, openness); `LiveViews.repaint` offers it changes. */
type Repaintable = { paint(): PaintResult };

/**
 * The React-hosted views of one editor. Every state change offers each of them
 * a repaint; a view re-renders only when what it hands its component changed.
 */
export class LiveViews {
    private readonly views = new Set<Repaintable>();

    constructor(readonly portals: ViewPortals) {}

    add(view: Repaintable): void {
        this.views.add(view);
    }

    remove(view: Repaintable): void {
        this.views.delete(view);
    }

    /** Repaint every view. Reports whether one of `openType` is still focused — when none is, its editing UI closes. */
    repaint(openType: string | null): boolean {
        let openStillFocused = false;
        for (const view of this.views) {
            const { type, focused } = view.paint();
            openStillFocused ||= focused && type === openType;
        }
        return openStillFocused;
    }
}

/**
 * What every React-hosted view shares: its place among the live views, open
 * state, the paint diff and props, and tearing down. A kind of view says where
 * its node is, what its value is, and how to change or remove it.
 *
 * No view owns a React root: each portals its component through the shell
 * (`ViewPortals`), so all render in one commit inside the host app's providers.
 * The engine never waits on React: the editable content is built outside React
 * and is in the page at once, so typing that creates a view goes on; `ContentHole`
 * moves it into the component once it renders (no `flushSync`, which React drops
 * inside the engine's dispatch).
 * A view only hands React work over, never does it: the engine destroys views
 * mid-update, which may be mid-React-render.
 */
export abstract class ReactEditView<TCurrent> implements Repaintable {
    private container: HTMLElement | null = null;
    private painted: Painted | null = null;
    protected destroyed = false;

    constructor(
        protected readonly view: EditorView,
        private readonly Component: EditComponent<TCurrent>,
        private readonly api: EditorControlApi,
        private readonly live: LiveViews,
        private readonly openEditors: OpenEditors,
    ) {}

    /** The node or mark type this view draws. */
    protected abstract get type(): string;
    /** Whether the selection is in the node, and whether it covers it whole. */
    protected abstract placement(): { focused: boolean; selected: boolean };
    /** The value handed to the component; a new identity means a repaint. */
    protected abstract value(): TCurrent;
    /** What goes in as `children`. */
    protected abstract children(): ReactNode;
    protected abstract store(value: Record<string, unknown>): void;
    protected abstract drop(): void;
    /** Called with each new paint, before React renders it. */
    protected painting(_next: Painted): void {
        // Most views show a paint through their component alone; one whose own element shows it overrides this.
    }
    /** Where the editable content sits in the document, for views that have some. */
    protected contentRange(): { from: number; to: number } | null {
        return null;
    }

    private absorbQueued = false;

    /**
     * Whether a DOM change is React drawing the chrome rather than editing in the content.
     * Text typed beside the content (`isTypedBesideContent`) is ignored too, then moved into the document once the browser is done.
     */
    protected ignoresMutation(mutation: ViewMutationRecord, dom: HTMLElement, content: HTMLElement): boolean {
        if (mutation.type === 'selection' || content.contains(mutation.target)) {
            return false;
        }
        if (!this.absorbQueued && isTypedBesideContent(mutation, dom)) {
            this.absorbQueued = true;
            queueMicrotask(() => {
                this.absorbQueued = false;
                this.absorbTypedText(dom, content);
            });
        }
        return true;
    }

    private isLive(): boolean {
        return !this.destroyed && !this.view.isDestroyed;
    }

    private absorbTypedText(dom: HTMLElement, content: HTMLElement): void {
        let range: { from: number; to: number } | null = null;
        if (this.isLive()) {
            range = this.contentRange();
        }
        const { before, after } = takeTypedText(dom, content);
        if (range === null || before + after === '') {
            return;
        }
        // After the content first, so `range.from` still holds for the rest.
        const transaction = this.view.state.tr.insertText(after, range.to).insertText(before, range.from);
        const caret = after === '' ? range.from + before.length : range.to + before.length + after.length;
        transaction.setSelection(TextSelection.create(transaction.doc, caret));
        this.view.dispatch(transaction);
    }

    /**
     * Call last in the constructor, once the DOM is built: the component is
     * portalled into `container`.
     */
    protected start(container: HTMLElement): void {
        this.container = container;
        this.live.add(this);
        this.paint();
    }

    private readonly setOpen = (open: boolean): void => {
        if (open) {
            this.api.editors.open(this.type);
        } else {
            this.api.editors.close();
        }
    };

    // `setValue` and `remove` are stable so a repaint hands the component the same callbacks.
    private readonly setValue = (value: Record<string, unknown>): void => {
        if (this.isLive()) {
            this.store(value);
        }
    };

    private readonly remove = (): void => {
        if (this.isLive()) {
            this.drop();
        }
    };

    paint(): PaintResult {
        const { type } = this;
        if (this.destroyed || this.container === null) {
            return { type, focused: false };
        }
        const { focused, selected } = this.placement();
        const value = this.value();
        const next: Painted = { focused, selected, open: focused && this.openEditors.type === type, value };
        if (samePaint(this.painted, next)) {
            return { type, focused };
        }
        this.painted = next;
        this.painting(next);
        const { Component } = this;
        this.live.portals.set(
            this,
            createPortal(
                <Component
                    value={value}
                    isFocused={next.focused}
                    isSelected={next.selected}
                    isOpen={next.open}
                    setOpen={this.setOpen}
                    api={this.api}
                    setValue={this.setValue}
                    remove={this.remove}
                >
                    {this.children()}
                </Component>,
                this.container,
            ),
        );
        return { type, focused };
    }

    destroy(): void {
        if (this.destroyed) {
            return;
        }
        this.destroyed = true;
        this.live.remove(this);
        this.live.portals.delete(this);
    }
}

/** A view standing for a node — a block or an inline — rather than a mark's run. */
export abstract class ReactNodeView<TCurrent> extends ReactEditView<TCurrent> implements NodeView {
    abstract dom: HTMLElement;

    constructor(
        protected node: PmNode,
        view: EditorView,
        private readonly getPos: () => number | undefined,
        Component: EditComponent<TCurrent>,
        api: EditorControlApi,
        live: LiveViews,
        openEditors: OpenEditors,
    ) {
        super(view, Component, api, live, openEditors);
    }

    protected get type(): string {
        return this.node.type.name;
    }

    /** Where the node is, while the view still stands for one. Not gated on `view.isDestroyed`, which is also true during the engine's first DOM build, when the position is already known. */
    protected pos(): number | undefined {
        return this.destroyed ? undefined : this.getPos();
    }

    /** A new node of the same type: take it, or say no and get a new view. */
    protected accepts(node: PmNode): boolean {
        return !this.destroyed && node.type === this.node.type;
    }

    update(node: PmNode): boolean {
        if (!this.accepts(node)) {
            return false;
        }
        this.node = node;
        this.paint();
        return true;
    }
}

/**
 * A text node the browser typed into the view's element outside the content
 * (Chrome puts a character typed at the end of a link AFTER the component's
 * `<a>`). Text inside a non-editable island is React's own, not typed.
 */
const isTypedText = (node: Node, dom: HTMLElement): node is Text => {
    if (node.nodeType !== Node.TEXT_NODE) {
        return false;
    }
    const island = node.parentElement?.closest('[contenteditable="false"]');
    return island === null || island === undefined || !dom.contains(island);
};

/** A DOM change outside the content that is typing rather than React drawing the chrome. */
const isTypedBesideContent = (mutation: ViewMutationRecord, dom: HTMLElement): boolean => {
    if (mutation.type === 'characterData') {
        return isTypedText(mutation.target, dom);
    }
    if (mutation.type === 'childList') {
        return [...mutation.addedNodes].some((node) => isTypedText(node, dom));
    }
    return false;
};

/** Takes the typed text outside `content` out of the DOM, split by whether it sat before or after it. */
const takeTypedText = (dom: HTMLElement, content: HTMLElement): { before: string; after: string } => {
    const found = { before: '', after: '' };
    const walker = dom.ownerDocument.createTreeWalker(dom, NodeFilter.SHOW_TEXT);
    const typed: Text[] = [];
    for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
        if (!content.contains(node) && isTypedText(node, dom)) {
            typed.push(node);
        }
    }
    for (const node of typed) {
        const isBefore = node.compareDocumentPosition(content) === Node.DOCUMENT_POSITION_FOLLOWING;
        found[isBefore ? 'before' : 'after'] += node.data;
        node.remove();
    }
    return found;
};
