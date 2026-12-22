/* (c) Copyright Frontify Ltd., all rights reserved. */

/**
 * The editor engine as a contract: what the React shell drives and what an
 * engine adapter provides. The shell and the adapter depend on this file and
 * never on each other. Readonly display does not go through it
 * (see `RichTextRenderer`).
 */

import { type ReactNode } from 'react';

import { type EditorControlApi, type PluginRegistry, type RteDocumentOf } from '#/core';

export const REQUIRED_LIST_ITEM_LABEL = Symbol('required-list-item-label');

/** What an engine adapter implements: put an editable document in a container. */
export type MountDocument = (options: MountOptions) => MountedDocument;

/** What an engine adapter implements to read HTML into a document, by the rules it reads a paste with. */
export type ParseHtmlDocument = (options: ParseHtmlDocumentOptions) => RteDocumentOf;

export type ParseHtmlDocumentOptions = {
    html: string;
    /** The plugins whose parse rules read the HTML, already gathered. */
    registry: PluginRegistry;
    /** Where the HTML's elements are built; only its DOM implementation is used, never its page. */
    document: Document;
};

/** An `undefined` value leaves the attribute unset. */
export type ElementAttributes = Readonly<Record<string, string | undefined>>;

export type MountOptions = {
    container: HTMLElement;
    initialDoc: RteDocumentOf;
    /** The mounted plugins, already gathered: the engine never reads a plugin itself. */
    registry: PluginRegistry;
    /** Starting value; change it later through `setPlaceholder`. */
    placeholder: string;
    /** Class the placeholder decoration carries. */
    placeholderClassName: string;
    /** Attributes for the editable element: its classes (the editor's own plus the plugins'; the adapter does no styling) and accessible name. Starting value; change it later through `setAttributes`. */
    attributes: ElementAttributes;
    /** The document changed through editing. */
    onDocChange: (doc: RteDocumentOf) => void;
    /** The editor now shows this document from the host: the initial one, or one `setDoc` took rather than ignored as its own. */
    onDocApplied: (doc: RteDocumentOf) => void;
    /** The editor state moved: any transaction, including a caret move. */
    onStateChange: () => void;
    viewPortals: ViewPortals;
};

/** The plugins' editing views, by node type; what a mounted editor follows without being rebuilt. */
export type EditViewMaps = Pick<PluginRegistry, 'edits' | 'drafts'>;

export type MountedDocument = {
    handle: EditorHandle;
    /** Replace the content with an externally set document (the controlled `value`). */
    setDoc(doc: RteDocumentOf): void;
    /** Change the text shown while the document is empty. Empty string means none. */
    setPlaceholder(placeholder: string): void;
    /** Make the plugins' `edit` and `drafts` views follow the latest registry, without rebuilding the editor. */
    setEditViews(views: EditViewMaps): void;
    /** Make the keys bound at mount run what these hotkeys hold for them, without rebuilding the editor. */
    setHotkeys(hotkeys: PluginRegistry['hotkeys']): void;
    /** Replace the further attributes of the editable element. */
    setAttributes(attributes: ElementAttributes): void;
    destroy(): void;
};

export type EditableAriaAttribute = 'aria-controls' | 'aria-activedescendant';

/** `null` removes an attribute; an absent name leaves it alone. */
export type EditableAttributes = Readonly<Partial<Record<EditableAriaAttribute, string | null>>>;

/** What a live editor offers the shell: the commands, and where the selection is on screen. */
export type EditorHandle = {
    api: EditorControlApi;
    /** For state that changes while the editor is mounted, such as the `/` menu's active option. */
    setEditableAttributes(attributes: EditableAttributes): void;
    /**
     * The box around the selected text, or around the caret when nothing is
     * selected. For the editor's own chrome (the floating toolbar, the `/`
     * menu); plugin UI anchors itself.
     */
    selectionRect(): FloatingRect;
    /** The document as it stands now, as the host would be handed it. */
    document(): RteDocumentOf;
    /** Whether the engine is torn down. A handle can outlive its engine by one render. */
    isDestroyed(): boolean;
};

/**
 * Where the engine hands over the React its views draw (a plugin's
 * `edit` view), one portal per view and keyed by the owning view. The shell
 * renders them all from one place inside its own tree, so they commit together
 * and see the host's context providers.
 */
export type ViewPortals = {
    set(owner: object, portal: ReactNode): void;
    delete(owner: object): void;
};

/** A box in viewport coordinates. */
export type FloatingRect = { left: number; top: number; width: number; height: number };
