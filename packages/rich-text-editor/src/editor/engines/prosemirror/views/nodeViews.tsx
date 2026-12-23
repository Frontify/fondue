/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type Mark as PmMark, type Node as PmNode } from 'prosemirror-model';
import { NodeSelection, TextSelection } from 'prosemirror-state';
import {
    type EditorView,
    type MarkView,
    type MarkViewConstructor,
    type NodeViewConstructor,
    type ViewMutationRecord,
} from 'prosemirror-view';
import { type ReactNode } from 'react';

import {
    attributeEntries,
    type BlockDefinition,
    blockHtml,
    blockValueOf,
    type EditorControlApi,
    holdsText,
    type PluginRegistry,
} from '#/core';

import { markValueOf, VALUE_ATTR } from '../schema/documentConversion';

import { ContentHole, wrapper } from './contentHole';
import { type OpenEditors } from './openEditors';
import { type LiveViews, type Painted, ReactEditView, ReactNodeView } from './reactEditView';

/** Only marks with editing UI get a view; the rest are drawn from `toHtml`, as in the readonly view and export. */
export const createMarkViews = (
    registry: PluginRegistry,
    api: EditorControlApi,
    live: LiveViews,
    openEditors: OpenEditors,
): Record<string, MarkViewConstructor> => {
    const views: Record<string, MarkViewConstructor> = {};
    for (const type of registry.marks.keys()) {
        if (registry.edits.has(type)) {
            views[type] = (mark, view) => new ReactMarkView(mark, view, api, live, openEditors);
        }
    }
    return views;
};

/** Only blocks and inlines with editing UI get a view; the rest are drawn from `toHtml`, without React. */
export const createNodeViews = (
    registry: PluginRegistry,
    api: EditorControlApi,
    live: LiveViews,
    openEditors: OpenEditors,
): Record<string, NodeViewConstructor> => {
    const views: Record<string, NodeViewConstructor> = {};
    for (const [type, definition] of registry.blocks) {
        if (registry.edits.has(type)) {
            views[type] = (node, view, getPos) =>
                new ReactBlockView(node, view, getPos, registry, definition, api, live, openEditors);
        }
    }
    for (const type of registry.inlines.keys()) {
        if (registry.edits.has(type)) {
            views[type] = (node, view, getPos) => new ReactInlineView(node, view, getPos, api, live, openEditors);
        }
    }
    for (const type of registry.drafts.keys()) {
        views[type] = (node, view, getPos) => new ReactInlineView(node, view, getPos, api, live, openEditors);
    }
    return views;
};

/** The tag and attributes of a block's outermost element, as `toHtml` (with alignment) says. */
const outerElement = (
    registry: PluginRegistry,
    definition: BlockDefinition,
    node: PmNode,
): { tag: string; attrs: Record<string, string> } => {
    const spec = blockHtml(registry, definition, node.attrs);
    return { tag: spec.tag, attrs: Object.fromEntries(attributeEntries(spec.attrs)) };
};

const classTokens = (value: string | undefined): string[] => (value ?? '').split(/\s+/).filter(Boolean);

/** What a view draws that can hold focus while the caret stays in the text. */
const FOCUSABLE_CONTROL = 'input, a[href]';

/** The keys a focused control answers itself: Tab leaves it, Enter activates it. The rest still reach the editor, such as undo. */
const CONTROL_KEYS = new Set(['Tab', 'Enter']);

/** Whether the key is the focused control's own, which the engine would otherwise apply at the caret left in the text. */
const isControlKey = (event: Event): boolean =>
    event instanceof KeyboardEvent &&
    CONTROL_KEYS.has(event.key) &&
    event.target instanceof Element &&
    event.target.matches(FOCUSABLE_CONTROL);

/**
 * Hosts a block's `edit` view. The outer element comes from the block's
 * `toHtml` (alignment applied); React draws what is inside, and the block's
 * content sits in the hole the component places via `{children}`.
 *
 * The engine also sets attributes on the outer element (selection class,
 * decorations), so the view tracks the ones it set and on update removes only
 * what the new `toHtml` no longer says.
 */
class ReactBlockView extends ReactNodeView<Record<string, unknown>> {
    dom: HTMLElement;
    contentDOM: HTMLElement | undefined;
    private readonly tag: string;
    private ownAttrs: Record<string, string> = {};

    constructor(
        node: PmNode,
        view: EditorView,
        getPos: () => number | undefined,
        private readonly registry: PluginRegistry,
        private readonly definition: BlockDefinition,
        api: EditorControlApi,
        live: LiveViews,
        openEditors: OpenEditors,
    ) {
        super(node, view, getPos, api, live, openEditors);
        const { tag, attrs } = outerElement(registry, definition, node);
        this.tag = tag;
        this.dom = document.createElement(tag);
        this.syncAttrs(attrs);

        const container = wrapper('span');
        this.dom.append(container);
        if (definition.content !== undefined) {
            // Text in a span, blocks in a div; neither adds a box.
            let contentTag: 'span' | 'div' = 'div';
            if (holdsText(definition.content)) {
                contentTag = 'span';
            }
            this.contentDOM = wrapper(contentTag);
            this.dom.append(this.contentDOM);
        }
        this.start(container);
    }

    private syncAttrs(next: Record<string, string>): void {
        const previous = this.ownAttrs;
        for (const name of Object.keys(previous)) {
            if (name !== 'class' && !(name in next)) {
                this.dom.removeAttribute(name);
            }
        }
        const nextClasses = classTokens(next.class);
        this.dom.classList.remove(...classTokens(previous.class).filter((token) => !nextClasses.includes(token)));
        this.dom.classList.add(...nextClasses);
        for (const [name, value] of Object.entries(next)) {
            if (name !== 'class' && this.dom.getAttribute(name) !== value) {
                this.dom.setAttribute(name, value);
            }
        }
        this.ownAttrs = next;
    }

    protected placement(): { focused: boolean; selected: boolean } {
        // Unplaced while the engine is still building the view: paints unfocused, then again once the state moves.
        const pos = this.pos();
        if (pos === undefined) {
            return { focused: false, selected: false };
        }
        const end = pos + this.node.nodeSize;
        const { from, to, empty } = this.view.state.selection;
        return { focused: from >= pos && to <= end, selected: !empty && from <= pos && to >= end };
    }

    private cachedValue: { attrs: PmNode['attrs']; value: Record<string, unknown> } | null = null;

    /** Rebuilt only when `node.attrs` is replaced, so its identity tells a repaint whether it changed. */
    protected value(): Record<string, unknown> {
        if (this.cachedValue?.attrs !== this.node.attrs) {
            this.cachedValue = { attrs: this.node.attrs, value: blockValueOf(this.definition, this.node.attrs) };
        }
        return this.cachedValue.value;
    }

    protected children(): ReactNode {
        if (!this.contentDOM) {
            return undefined;
        }

        return <ContentHole element={this.contentDOM} home={this.dom} />;
    }

    protected store(value: Record<string, unknown>): void {
        const pos = this.pos();
        if (pos !== undefined) {
            this.view.dispatch(this.view.state.tr.setNodeMarkup(pos, undefined, { ...this.node.attrs, ...value }));
        }
    }

    protected drop(): void {
        const pos = this.pos();
        if (pos !== undefined) {
            this.view.dispatch(this.view.state.tr.delete(pos, pos + this.node.nodeSize));
        }
    }

    update(node: PmNode): boolean {
        if (!this.accepts(node)) {
            return false;
        }
        const { tag, attrs } = outerElement(this.registry, this.definition, node);
        if (tag !== this.tag) {
            // A different element altogether: the engine builds a new view.
            return false;
        }
        this.node = node;
        this.syncAttrs(attrs);
        this.paint();
        return true;
    }

    protected contentRange(): { from: number; to: number } | null {
        const pos = this.pos();
        if (pos === undefined || !this.node.isTextblock) {
            return null;
        }

        return { from: pos + 1, to: pos + this.node.nodeSize - 1 };
    }

    ignoreMutation(mutation: ViewMutationRecord): boolean {
        if (!this.contentDOM) {
            return true;
        }

        return this.ignoresMutation(mutation, this.dom, this.contentDOM);
    }

    stopEvent(event: Event): boolean {
        return isControlKey(event);
    }
}

/** Set on an inline node view inside a selected range; engine.scss paints the highlight. */
const IN_SELECTION_CLASS = 'rte-in-selection';

/** Class on an inline node view's element; engine.scss keeps host styles off it. */
const INLINE_VIEW_CLASS = 'rte-inline-view';

/**
 * Hosts an inline element's `edit` view. Events from inside it belong to it: an input there types into the input, not the document
 */
class ReactInlineView extends ReactNodeView<Record<string, unknown> | null> {
    dom: HTMLElement;

    constructor(
        node: PmNode,
        view: EditorView,
        getPos: () => number | undefined,
        api: EditorControlApi,
        live: LiveViews,
        openEditors: OpenEditors,
    ) {
        super(node, view, getPos, api, live, openEditors);
        this.dom = document.createElement('span');
        this.dom.className = INLINE_VIEW_CLASS;
        this.dom.contentEditable = 'false';
        this.start(this.dom);
    }

    protected placement(): { focused: boolean; selected: boolean } {
        const pos = this.pos();
        if (pos === undefined) {
            return { focused: false, selected: false };
        }
        const { selection } = this.view.state;
        const end = pos + this.node.nodeSize;
        const focused =
            selection instanceof NodeSelection ? selection.from === pos : selection.empty && selection.from === end;
        // Inside a selected range, e.g. a drag across the text around this node.
        const selected = !selection.empty && selection.from <= pos && selection.to >= end;
        return { focused, selected };
    }

    protected value(): Record<string, unknown> | null {
        return this.node.attrs[VALUE_ATTR] as Record<string, unknown> | null;
    }

    protected children(): ReactNode {
        return undefined;
    }

    protected painting(next: Painted): void {
        // Safari does not paint a selection inside a non-editable island; engine.scss does.
        this.dom.classList.toggle(IN_SELECTION_CLASS, next.selected);
    }

    protected store(value: Record<string, unknown>): void {
        const pos = this.pos();
        if (pos !== undefined) {
            this.view.dispatch(this.view.state.tr.setNodeMarkup(pos, undefined, { [VALUE_ATTR]: value }));
        }
    }

    protected drop(): void {
        const pos = this.pos();
        if (pos === undefined) {
            return;
        }
        const transaction = this.view.state.tr.delete(pos, pos + this.node.nodeSize);
        transaction.setSelection(TextSelection.create(transaction.doc, pos));
        this.view.dispatch(transaction);
    }

    selectNode(): void {
        this.paint();
    }

    deselectNode(): void {
        this.paint();
    }

    stopEvent(event: Event): boolean {
        if (isControlKey(event)) {
            return true;
        }

        // Form controls own their events; a click on the finished node still reaches the editor.
        return event.target instanceof HTMLElement && event.target.closest('input, textarea, select, button') !== null;
    }

    ignoreMutation(): boolean {
        return true;
    }
}

/**
 * Hosts a mark's `edit` view around the marked text, which stays editable in
 * the hole the component places via `{children}`. The engine builds a new view
 * whenever the mark's value changes, so only focus and openness repaint it.
 */
class ReactMarkView extends ReactEditView<Record<string, unknown>> implements MarkView {
    dom: HTMLElement;
    contentDOM: HTMLElement;
    private readonly fixedValue: Record<string, unknown>;

    constructor(
        private readonly mark: PmMark,
        view: EditorView,
        api: EditorControlApi,
        live: LiveViews,
        openEditors: OpenEditors,
    ) {
        super(view, api, live, openEditors);
        this.fixedValue = markValueOf(mark);
        this.dom = document.createElement('span');
        const container = wrapper('span');
        this.contentDOM = wrapper('span');
        this.dom.append(container, this.contentDOM);
        this.start(container);
    }

    protected get type(): string {
        return this.mark.type.name;
    }

    /** Where this run of the mark sits in the document, read off its content. */
    private range(): { from: number; to: number } | null {
        if (this.destroyed || this.view.isDestroyed || !this.contentDOM.isConnected) {
            return null;
        }
        try {
            return {
                from: this.view.posAtDOM(this.contentDOM, 0),
                to: this.view.posAtDOM(this.contentDOM, this.contentDOM.childNodes.length),
            };
        } catch {
            return null;
        }
    }

    protected placement(): { focused: boolean; selected: boolean } {
        const range = this.range();
        if (range === null) {
            return { focused: false, selected: false };
        }
        const { from, to, empty } = this.view.state.selection;
        return {
            focused: from >= range.from && to <= range.to,
            selected: !empty && from <= range.from && to >= range.to,
        };
    }

    protected value(): Record<string, unknown> {
        return this.fixedValue;
    }

    protected children(): ReactNode {
        return <ContentHole element={this.contentDOM} home={this.dom} />;
    }

    protected store(value: Record<string, unknown>): void {
        const range = this.range();
        if (range !== null) {
            this.view.dispatch(
                this.view.state.tr
                    .removeMark(range.from, range.to, this.mark.type)
                    .addMark(range.from, range.to, this.mark.type.create({ [VALUE_ATTR]: value })),
            );
        }
    }

    protected drop(): void {
        const range = this.range();
        if (range !== null) {
            this.view.dispatch(this.view.state.tr.removeMark(range.from, range.to, this.mark.type));
        }
    }

    protected contentRange(): { from: number; to: number } | null {
        return this.range();
    }

    ignoreMutation(mutation: ViewMutationRecord): boolean {
        return this.ignoresMutation(mutation, this.dom, this.contentDOM);
    }
}
