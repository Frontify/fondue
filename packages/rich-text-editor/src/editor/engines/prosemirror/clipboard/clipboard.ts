/* (c) Copyright Frontify Ltd., all rights reserved. */

import {
    DOMParser as PmDOMParser,
    DOMSerializer,
    Fragment,
    type Node as PmNode,
    type ResolvedPos,
    type Schema,
    Slice,
} from 'prosemirror-model';
import { Selection } from 'prosemirror-state';
import { type EditorView } from 'prosemirror-view';

import { type EditorControlApi, type Paste, type PasteHandler, type PasteSource, type PluginRegistry } from '#/core';

import { EXTRA_ATTR, mapExtras } from '../schema/documentConversion';
import { labelledItemList, isCodeType } from '../schema/nodeKinds';

import { tidyGoogleDocs } from './pasteGoogleDocs';
import { tidyOffice } from './pasteOffice';
import { keepUnreadStructureApart } from './unreadStructure';

/** Put on what this editor copies, so a paste can tell it came from an editor like this one. */
export const COPIED_FROM_EDITOR = 'data-rte-copy';

// Copy and paste fixes beyond what the engine does on its own.

// Copy

/** Marks a text block's content element while copying, so its breaks can be fixed after. */
const TEXT_BLOCK_MARKER = 'data-rte-copied-text-block';

/**
 * Breaks other apps would lose. A line break at the end of a block shows a
 * line in the editor, but a single trailing `<br>` draws nothing in HTML; an
 * empty block (`<p></p>`) collapses to nothing. Both get the extra `<br>` the
 * export writes too.
 */
const keepBreaks = (root: ParentNode): void => {
    for (const content of root.querySelectorAll(`[${TEXT_BLOCK_MARKER}]`)) {
        content.removeAttribute(TEXT_BLOCK_MARKER);
        const last = content.lastChild;
        if (last === null || last.nodeName === 'BR') {
            content.append(content.ownerDocument.createElement('br'));
        }
    }
};

/** The engine's serializer, with `keepBreaks` applied to what it writes to the clipboard. */
class ClipboardSerializer extends DOMSerializer {
    serializeFragment(...args: Parameters<DOMSerializer['serializeFragment']>): HTMLElement | DocumentFragment {
        const written = super.serializeFragment(...args);
        keepBreaks(written);
        const [, , target] = args;
        // Only the outer call, which the engine makes without a target; nested content is serialized into one.
        if (target === undefined) {
            written.firstElementChild?.setAttribute(COPIED_FROM_EDITOR, '');
        }
        return written;
    }
}

/**
 * A pasted or dropped slice without the undeclared stored keys: every block it
 * brings is new, as with cut and paste. A drag within the editor moves its
 * blocks, so they keep them, and `copiedExtrasPlugin` clears a copy-drag's copy.
 */
export const pastedWithoutExtras = (slice: Slice, view: EditorView): Slice => {
    if (view.dragging !== null) {
        return slice;
    }
    return new Slice(
        Fragment.fromArray(slice.content.content.map((node) => mapExtras(node, () => null))),
        slice.openStart,
        slice.openEnd,
    );
};

export const clipboardSerializer = (schema: Schema): DOMSerializer => {
    const nodes = DOMSerializer.nodesFromSchema(schema);
    for (const [name, nodeType] of Object.entries(schema.nodes)) {
        const toDom = nodes[name];
        // A block of code keeps its spaces and lines as written, so an extra `<br>` would paste back as a line.
        if (!nodeType.isTextblock || isCodeType(nodeType) || !toDom) {
            continue;
        }
        nodes[name] = (node: PmNode) => {
            const rendered = DOMSerializer.renderSpec(document, toDom(node));
            rendered.contentDOM?.setAttribute(TEXT_BLOCK_MARKER, '');
            return rendered;
        };
    }
    return new ClipboardSerializer(nodes, DOMSerializer.marksFromSchema(schema));
};

// Paste

// The HTML pass that keeps Word's list styles alive for `tidyOffice` after the engine reads the paste.
export { keepOfficeListStyles } from './pasteOffice';

/** Cleans what Word, Outlook and Google Docs write besides content, then reads the rest as any HTML. */
const tidyPasted = (dom: HTMLElement, schema: Schema): void => {
    tidyOffice(dom);
    tidyGoogleDocs(dom);
    keepUnreadStructureApart(dom, schema);
};

const COMPLETE_LIST_SELECTOR = 'ul, ol';
const COPIED_SLICE_SELECTOR = '[data-pm-slice]';
const LABEL_SLICE_DEPTH = 3;

class PasteParser extends PmDOMParser {
    private readonly registry: PluginRegistry;
    private readonly restrictedLists: string;
    private importedList: Slice | null = null;
    private importedContext: ResolvedPos | null = null;

    constructor(schema: Schema, registry: PluginRegistry) {
        super(schema, PmDOMParser.fromSchema(schema).rules);
        this.registry = registry;
        const selectors: string[] = [];

        for (const item of registry.itemTypeByList.values()) {
            const list = labelledItemList(item, registry);
            if (list !== null) {
                for (const rule of registry.blocks.get(list)?.parse ?? []) {
                    selectors.push(rule.tag);
                }
            }
        }

        this.restrictedLists = selectors.join(', ');
    }

    private itemAt($position: ResolvedPos): number | null {
        for (let depth = $position.depth; depth > 0; depth--) {
            if (labelledItemList($position.node(depth).type.name, this.registry) !== null) {
                return depth;
            }
        }

        return null;
    }

    parseSlice(...args: Parameters<PmDOMParser['parseSlice']>): Slice {
        this.importedList = null;
        this.importedContext = null;
        const [dom, options] = args;
        if (dom instanceof HTMLElement) {
            tidyPasted(dom, this.schema);
            if (
                dom.querySelector(COMPLETE_LIST_SELECTOR) !== null &&
                (
                    (this.restrictedLists !== '' && dom.querySelector(this.restrictedLists) !== null) ||
                    (options?.context !== undefined && this.itemAt(options.context) !== null)
                )
            ) {
                if (dom.querySelector(COPIED_SLICE_SELECTOR) !== null) {
                    const copied = super.parseSlice(...args);
                    this.importedContext = options?.context ?? null;

                    return copied;
                }

                // Open list edges can merge checked text into an incompatible target item and lose its checkbox.
                const imported = new Slice(this.parse(dom, options).content, 0, 0);
                this.importedList = imported;
                this.importedContext = options?.context ?? null;

                return imported;
            }
        }

        return super.parseSlice(...args);
    }

    finishImport(slice: Slice): Slice {
        const imported = this.importedList;
        this.importedList = null;
        if (imported !== null) {
            return imported;
        }

        if (slice.openStart !== 0 || slice.openEnd !== 0) {
            this.importedContext = null;
        }

        return slice;
    }

    discardImportContext(): void {
        this.importedContext = null;
    }

    private insertLabelText(view: EditorView, slice: Slice): boolean {
        const { $from, empty } = view.state.selection;
        if (
            !empty ||
            $from.parentOffset !== 0 ||
            !$from.parent.isTextblock ||
            $from.parent.content.size === 0 ||
            $from.depth < 2 ||
            $from.index(-1) !== 0 ||
            slice.openStart !== LABEL_SLICE_DEPTH ||
            slice.openEnd !== LABEL_SLICE_DEPTH ||
            slice.content.childCount !== 1
        ) {
            return false;
        }

        const target = $from.node(-1);
        const list = labelledItemList(target.type.name, this.registry);
        const importedList = slice.content.firstChild;
        if (list === null || importedList?.type.name !== list || importedList.childCount !== 1) {
            return false;
        }

        const importedItem = importedList.firstChild;
        const label = importedItem?.firstChild;
        if (
            importedItem?.type !== target.type ||
            importedItem.childCount !== 1 ||
            label?.type !== $from.parent.type ||
            !label.isTextblock ||
            label.content.size === 0
        ) {
            return false;
        }

        const transaction = view.state.tr.insert($from.pos, label.content);
        transaction.setSelection(Selection.near(transaction.doc.resolve($from.pos + label.content.size)));
        view.dispatch(transaction.scrollIntoView().setMeta('paste', true).setMeta('uiEvent', 'paste'));

        return true;
    }

    insertImportedItems(view: EditorView, slice: Slice, source: 'paste' | 'drop'): boolean {
        const $context = this.importedContext;
        this.importedContext = null;
        if (source === 'paste' && this.insertLabelText(view, slice)) {
            return true;
        }

        if ($context === null || (source === 'paste' && !view.state.selection.empty) || view.dragging !== null) {
            return false;
        }

        const itemDepth = this.itemAt($context);
        const imported = slice.content.firstChild;
        if (itemDepth === null || imported === null || slice.content.childCount !== 1) {
            return false;
        }

        const item = $context.node(itemDepth);
        const list = labelledItemList(item.type.name, this.registry);
        if (imported.type.name !== list) {
            return false;
        }

        const label = item.firstChild;
        if (
            item.childCount === 1 &&
            label !== null &&
            label.content.size > 0 &&
            $context.depth === itemDepth + 1 &&
            $context.parentOffset === label.content.size
        ) {
            return false;
        }

        const parent = $context.node(itemDepth - 1);
        const index = $context.index(itemDepth - 1) + 1;
        if (!parent.canReplace(index, index, imported.content)) {
            return false;
        }

        const position = $context.after(itemDepth);
        const transaction = view.state.tr.insert(position, imported.content);
        transaction.setSelection(Selection.near(transaction.doc.resolve(position + imported.content.size), -1));
        if (source === 'paste') {
            transaction.setMeta('paste', true);
        } else {
            view.focus();
        }

        view.dispatch(transaction.scrollIntoView().setMeta('uiEvent', source));

        return true;
    }
}

export const clipboardParser = (schema: Schema, registry: PluginRegistry): PasteParser =>
    new PasteParser(schema, registry);

/** Feature paste handlers run before every other paste rule; the first to return true ends the paste. */
export const handlePasteByFeatures =
    (handlers: readonly PasteHandler[], api: EditorControlApi) =>
    (_view: EditorView, event: ClipboardEvent): boolean => {
        const data = event.clipboardData;
        if (handlers.length === 0 || !data) {
            return false;
        }
        const html = data.getData('text/html') || null;
        let source: PasteSource = 'elsewhere';
        // Only a marker: forged, it just leaves a caret paste to the editor's own paste rules.
        if (html?.includes(COPIED_FROM_EDITOR) === true) {
            source = 'editor';
        }
        const paste: Paste = { text: data.getData('text/plain'), html, source };
        return handlers.some((handler) => handler(paste, api));
    };

/**
 * Pasting blocks into an empty one: the engine keeps the target block's type
 * and attributes (a centred heading pasted into an empty paragraph would turn
 * plain), so the empty block takes on the first pasted block's instead.
 */
export const handlePasteIntoEmptyBlock = (view: EditorView, _event: ClipboardEvent, slice: Slice): boolean => {
    const { $from, empty } = view.state.selection;
    const target = $from.parent;
    if (!empty || !target.isTextblock || target.content.size > 0 || slice.openStart === 0) {
        return false;
    }
    let first = slice.content.firstChild;
    for (let depth = 1; depth < slice.openStart && first; depth++) {
        first = first.firstChild;
    }
    if (!first?.isTextblock || (first.type === target.type && first.sameMarkup(target))) {
        return false;
    }

    const at = $from.before();
    const transaction = view.state.tr.replaceSelection(slice);
    const merged = transaction.doc.nodeAt(at);
    const $at = transaction.doc.resolve(at);
    if (
        merged?.isTextblock &&
        $at.parent.canReplaceWith($at.index(), $at.index() + 1, first.type) &&
        first.type.validContent(merged.content)
    ) {
        // The block stays the one it was: its undeclared stored keys are not the pasted block's to replace.
        transaction.setNodeMarkup(at, first.type, {
            ...first.attrs,
            [EXTRA_ATTR]: merged.attrs[EXTRA_ATTR] as unknown,
        });
    }
    view.dispatch(transaction.scrollIntoView().setMeta('paste', true).setMeta('uiEvent', 'paste'));
    return true;
};
