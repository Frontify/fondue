/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Notice } from '@frontify/fondue-components';
import { type CSSProperties, type MouseEvent, type ReactNode, useEffect, useId, useMemo, useRef } from 'react';

import documentStyles from '#/codecs/html/document.module.scss';
import {
    buildPluginRegistry,
    newerVersionOf,
    type FocusPosition,
    type PluginRegistry,
    type RteBlockNode,
    type RteDocumentOf,
    type RtePlugin,
} from '#/core';
import { RegistryRenderer } from '#/renderer';
import { contentTranslatorFor, ContentTranslationContext } from '#/ui/contentTranslation';
import {
    type EditorLabelContext,
    labelContextOf,
    resolveLabel,
    translatorFor,
    TranslationContext,
    useTranslate,
} from '#/ui/translation';

import {
    editableAttributesOf,
    type EditorAriaProps,
    type EditorStatus,
    type GroupAttributes,
    groupAttributesOf,
} from './aria';
import { EditorErrorBoundary } from './components/EditorErrorBoundary';
import { EditorFallback } from './components/EditorFallback';
import { FloatingToolbar } from './components/FloatingToolbar';
import { SlashMenu } from './components/SlashMenu';
import { isFloatingPlacement, Toolbar, type ToolbarPlacement } from './components/Toolbar';
import { commandsOf, turnIntoCommands } from './helpers/blockCommands';
import { useEditorHandle } from './hooks/useEditorHandle';
import { useEditorStrings } from './hooks/useEditorStrings';
import { useFocusWithin } from './hooks/useFocusWithin';
import { useKeyboardFocus } from './hooks/useKeyboardFocus';
import { useMountFocus } from './hooks/useMountFocus';
import { useMouseDrag } from './hooks/useMouseDrag';
import { type RetryFocus, useRetryRecovery } from './hooks/useRetryRecovery';
import { useToolbarFocus } from './hooks/useToolbarFocus';
import styles from './richTextEditor.module.scss';
import { warnNewerVersion } from './warnings';

/**
 * `TBlock` is the document's block union. It defaults to the structural
 * skeleton here; the package root re-exports the component with the official
 * `RteBlock` union as default. Consumer plugins widen it:
 * `RichTextEditor<RteBlock | CalloutBlock>`.
 */
export type EditorShellProps<TBlock extends RteBlockNode = RteBlockNode> = {
    /**
     * The id of the editable element, or of the read-only view's root while the
     * editor is read-only or shows its crash message: the target for a host's
     * `aria-*` references and a label's `htmlFor`. A label's `htmlFor` alone does
     * not name an editable `div`, so name the editor with `aria-labelledby`
     * pointing at the label.
     */
    id?: string;
    /**
     * The document to show. One handed back from `onChange` is an echo and changes nothing,
     * unless the host has since handed over a document of its own or handed back a later one.
     * Any other document replaces only what differs, so a caret outside the change stays put,
     * and clears the undo history when its content differs.
     * A host that changes the content on save, such as by normalizing it, clears the undo history on each save.
     * While text is being composed, it waits until the composition ends.
     * The composed text survives only when the held document says what the document said before the composition
     * it arrived in; any other document wins. So a host that normalizes on save loses a word being composed,
     * and a normalized save that arrives after later keystrokes drops them.
     * Never mutate a document once passed.
     */
    value?: RteDocumentOf<TBlock>;
    onChange?: (value: RteDocumentOf<TBlock>) => void;
    /**
     * The plugins to mount (e.g. `defaultPlugins`, extended or reduced as
     * needed). The toolbar draws them by `toolbarGroup` in the fixed group
     * order, list order within a group, ungrouped plugins last. Defaults to
     * `defaultPlugins` at the package root.
     *
     * Every plugin needs a unique `id`: ids key the toolbar and identify the
     * editor (duplicates are warned about in development).
     *
     * A new list with the same ids updates the toolbar items, the content's
     * class and custom properties, and the plugins' `edit` and `drafts` views
     * (such as the mention picker and its `items`). Each new list redraws those
     * views, so build it once with `useMemo` when the host re-renders often.
     *
     * Only a new set of ids makes the editor read the schema, node rendering,
     * hotkeys, typing rules and paste. A later list that drops an `edit` or
     * `drafts` view for a type the editor already shows makes the editor show
     * its error message. Remount the editor with a new `key` to change any of these.
     */
    plugins?: readonly RtePlugin[];
    /**
     * Where the toolbar goes.
     *
     * `'floating'` hangs it over the selected text, shown only while there is
     * a selection to act on.
     *
     * `'top'` puts it in an always-visible row above the content.
     *
     * `'bottom'` puts it in an always-visible row below the content, as in a
     * comment box sent with Enter.
     *
     * Either way it is one tab stop, moved through with the arrow keys,
     * reached from the text with Alt+F10 (the floating bar while text is
     * selected); Escape goes back to the text.
     *
     * @default 'top'
     */
    toolbarPlacement?: ToolbarPlacement;
    /**
     * Show the content without allowing edits. The toolbar goes away with it.
     * A document from a newer format version is always shown this way, with no
     * `onChange` or `onBlur`, and with a notice saying why unless this is set.
     */
    readonly?: boolean;
    /**
     * Draw the editor's own UI: the toolbar and the `/` menu. Off, only the
     * content is rendered, still editable unless `readonly` or the document is
     * from a newer format version.
     *
     * The editor draws no box either way — no border, background or inset;
     * a host that wants a field wraps the editor in one, and draws the focus
     * ring while it `:has([data-keyboard-focus='true'])`.
     *
     * @default true
     */
    showEditor?: boolean;
    /**
     * Puts the caret before the first text or after the last when the editor first mounts, and scrolls to it.
     * Use it only when the person opened the editor (a Reply or Edit button), never on page load.
     * Left out, the editor takes no focus. Ignored while `readonly` and when editing turns on later.
     */
    autoFocus?: FocusPosition;
    /**
     * The most lines of body text the content shows before it scrolls inside the editor.
     * The toolbar row stays outside the scrolled content, above or below it.
     * Unset, the content grows with the text.
     */
    maxRows?: number;
    /** Shown while the document is empty, and given to assistive technology as the field's placeholder. */
    placeholder?: string;
    /**
     * Sets `aria-required` on the editable element. The host's label draws the asterisk.
     *
     * @default false
     */
    required?: boolean;
    /**
     * `'error'` sets `aria-invalid`, and `aria-errormessage` when given, on the
     * editable element. The host draws the error border.
     *
     * @default 'neutral'
     */
    status?: EditorStatus;
    /**
     * The editor lost focus, handed the document as it stands: the hook to
     * commit on instead of every keystroke. Fires once focus has left the
     * editor: moving into its toolbar or a plugin's UI (the link flyout's
     * fields, a mention being typed) is still inside.
     */
    onBlur?: (value: RteDocumentOf<TBlock>) => void;
    /**
     * The editor crashed: something in it threw while rendering or mounting (a
     * toolbar item, a plugin's view, the engine). It now shows a message, a
     * way to try again and, when it can, its content read-only. Handed the
     * error, for the host to report; `onBlur` does not fire for a crash.
     * Fires for every crash, including one after Try again, and once until
     * Try again for the read-only view shown after a crash when that throws
     * too (never in a readonly editor, whose own view was the one that threw);
     * not for errors in event handlers, such as a key press or a paste, which
     * React does not route here.
     */
    onError?: (error: Error) => void;
    /**
     * The test id of the editor's root element.
     * @default 'fondue-rich-text-editor'
     */
    'data-test-id'?: string;
} & EditorAriaProps;

export const RichTextEditor = <TBlock extends RteBlockNode = RteBlockNode>({
    value,
    plugins = [],
    onError,
    'data-test-id': dataTestId = 'fondue-rich-text-editor',
    ...shellProps
}: EditorShellProps<TBlock>): ReactNode => {
    const {
        attempt,
        shellDocument,
        retryFocus,
        shownDocument,
        onShown,
        onRetry,
        focusWasWithin,
        onFocusWithinChange,
        onFallbackCatch,
    } = useRetryRecovery({ value, readonly: shellProps.readonly, onError });

    // The language comes with the components' strings, in the `ThemeProvider`'s `locale`.
    const { lang, strings } = useEditorStrings();
    const translate = useMemo(() => translatorFor(strings), [strings]);
    const contentTranslate = useMemo(() => contentTranslatorFor(strings), [strings]);
    const labelContext = useMemo(() => labelContextOf(lang, translate), [lang, translate]);
    const registry = useMemo(() => buildPluginRegistry(plugins), [plugins]);

    // The fallback keeps the host's name, as the readonly view does.
    const fallbackGroupAttributes = groupAttributesOf({
        'aria-label': shellProps['aria-label'],
        'aria-labelledby': shellProps['aria-labelledby'],
        'aria-describedby': shellProps['aria-describedby'],
    });

    return (
        <TranslationContext.Provider value={translate}>
            <ContentTranslationContext.Provider value={contentTranslate}>
                <EditorErrorBoundary
                    key={attempt}
                    onCatch={onError}
                    fallback={
                        <EditorFallback
                            value={value}
                            shownDocument={shownDocument}
                            onShown={onShown}
                            registry={registry}
                            onRetry={onRetry}
                            focusWasWithin={focusWasWithin}
                            groupAttributes={fallbackGroupAttributes}
                            id={shellProps.id}
                            dataTestId={dataTestId}
                            onCatch={onFallbackCatch}
                        />
                    }
                >
                    <Shell
                        {...shellProps}
                        retryFocus={retryFocus}
                        onFocusWithinChange={onFocusWithinChange}
                        document={shellDocument}
                        onShown={onShown}
                        registry={registry}
                        labelContext={labelContext}
                        dataTestId={dataTestId}
                    />
                </EditorErrorBoundary>
            </ContentTranslationContext.Provider>
        </TranslationContext.Provider>
    );
};

type ShellProps<TBlock extends RteBlockNode> = Omit<
    EditorShellProps<TBlock>,
    'value' | 'plugins' | 'onError' | 'data-test-id'
> & {
    /** The document to show: the host's `value`, else what the editor last reported. */
    document: RteDocumentOf;
    /** Told what the editor shows, for the fallback a crash puts in its place. */
    onShown: (document: RteDocumentOf) => void;
    registry: PluginRegistry;
    /** What a plugin's label function is called with: the shown language, and the translator. */
    labelContext: EditorLabelContext;
    /** How the editor came to be mounted, which decides what takes focus once it has. */
    retryFocus: RetryFocus;
    /** Told when focus enters or leaves the editor, for the fallback a crash puts in its place. */
    onFocusWithinChange: (focusWithin: boolean) => void;
    /** The test id of the editor's root element. */
    dataTestId: string;
};

const Shell = <TBlock extends RteBlockNode = RteBlockNode>({
    id,
    document,
    onShown,
    registry,
    labelContext,
    retryFocus,
    onFocusWithinChange,
    onChange,
    toolbarPlacement = 'top',
    readonly: readonlyProp = false,
    showEditor = true,
    autoFocus,
    maxRows,
    placeholder = '',
    required = false,
    status = 'neutral',
    onBlur,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    'aria-errormessage': ariaErrorMessage,
    dataTestId,
}: ShellProps<TBlock>): ReactNode => {
    // A document from a newer format may hold what this editor would drop on save, so it is only shown.
    const newerVersion = newerVersionOf(document);
    const readOnly = readonlyProp || newerVersion !== null;
    useEffect(() => {
        if (newerVersion !== null) {
            warnNewerVersion(newerVersion);
        }
    }, [newerVersion]);

    const translate = useTranslate();
    // A label function is called here, once per language, for every menu and toolbar.
    const commands = useMemo(
        () => commandsOf(registry).map((command) => ({ ...command, label: resolveLabel(command.label, labelContext) })),
        [registry, labelContext],
    );
    const toolbarItems = useMemo(
        () => registry.toolbarItems.map((item) => ({ ...item, label: resolveLabel(item.label, labelContext) })),
        [registry, labelContext],
    );
    const editorName = translate('RichTextEditor_editor');

    const generatedId = useId();
    const editableId = id ?? generatedId;
    // Read-only renders without the engine, so this editor always takes edits.
    const className = [documentStyles.document, styles.content, styles.editable, ...registry.contentClassNames].join(
        ' ',
    );
    const attributes = useMemo(
        () =>
            editableAttributesOf({
                id: editableId,
                className,
                placeholder,
                defaultLabel: editorName,
                required,
                status,
                ariaLabel,
                ariaLabelledBy,
                ariaDescribedBy,
                ariaErrorMessage,
            }),
        [
            editableId,
            className,
            placeholder,
            editorName,
            required,
            status,
            ariaLabel,
            ariaLabelledBy,
            ariaDescribedBy,
            ariaErrorMessage,
        ],
    );

    const { containerRef, handle, editorState, viewPortals } = useEditorHandle({
        registry,
        document,
        placeholder,
        placeholderClassName: styles.placeholder ?? '',
        attributes,
        onDocChange: (doc) => {
            onShown(doc);
            onChange?.(doc as RteDocumentOf<TBlock>);
        },
        onDocApplied: onShown,
        enabled: !readOnly,
    });
    // The readonly view has no engine to report what it shows.
    useEffect(() => {
        if (readOnly) {
            onShown(document);
        }
    }, [readOnly, document, onShown]);

    const { readonlyViewRef, readonlyViewTabIndex } = useMountFocus({ retryFocus, readOnly, autoFocus, handle });

    const { focusWithin, focusProps } = useFocusWithin();
    useKeyboardFocus({ elementRef: containerRef, isMounted: !readOnly });
    // Blur as the host hears it: focus leaving the whole editor — text,
    // toolbar and the flyouts they portal out — not just the editable element.
    const hadFocusRef = useRef(false);
    useEffect(() => {
        // The handle can outlive a switch to a newer document by one render; its document would overwrite that one.
        if (hadFocusRef.current && !focusWithin && handle !== null && newerVersion === null) {
            onBlur?.(handle.document() as RteDocumentOf<TBlock>);
        }
        // Changes only: the mount must not overwrite the focus a pressed Retry handed over.
        if (hadFocusRef.current !== focusWithin) {
            onFocusWithinChange(focusWithin);
        }
        hadFocusRef.current = focusWithin;
        // Only the change of focus is the event; the callback is read when it happens.
        // eslint-disable-next-line @eslint-react/exhaustive-deps
    }, [focusWithin]);
    // The notice takes the focus the removed text dropped onto the page, and says why; `focusWithin` lags a blur.
    const noticeRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const { activeElement, body } = window.document;
        if (newerVersion !== null && focusWithin && (activeElement === null || activeElement === body)) {
            noticeRef.current?.focus();
        }
        // Only the switch is the event; focus is read when it happens.
        // eslint-disable-next-line @eslint-react/exhaustive-deps
    }, [newerVersion]);
    // A selection being dragged out with the mouse is not finished yet; the
    // floating bar waits for the button to come up rather than chasing the pointer.
    const { isDragging, startDragging } = useMouseDrag();

    const toolbarFloats = isFloatingPlacement(toolbarPlacement);
    // The floating bar holds Turn into (more than the built-in Text) and the
    // inline items; with neither there is no bar to draw.
    const hasToolbarContent = toolbarFloats
        ? turnIntoCommands(commands).length > 1 || toolbarItems.some((item) => item.floating === 'inline')
        : toolbarItems.length > 0;
    const hasToolbar = handle !== null && !readOnly && showEditor && hasToolbarContent;
    const { focusPending, onFocusTaken, onKeyDown } = useToolbarFocus({
        handle,
        editableRef: containerRef,
        hasToolbar,
        toolbarFloats,
    });

    const onFrameMouseDown = (event: MouseEvent<HTMLDivElement>): void => {
        if (event.button !== 0 || handle === null) {
            return;
        }
        // The editor's own space outside the text — between the toolbar and
        // the content — puts the caret back in the text rather than nowhere.
        if (event.target === event.currentTarget) {
            event.preventDefault();
            handle.api.focus();
            return;
        }
        startDragging();
    };

    // Nothing here reads the editor state: the toolbar and the floating bar
    // subscribe to it themselves, so a keystroke re-renders them, not this.
    const toolbar = hasToolbar ? (
        <Toolbar
            items={toolbarItems}
            commands={commands}
            api={handle.api}
            editorState={editorState}
            placement={toolbarPlacement}
            controls={editableId}
            focusPending={focusPending}
            onFocusTaken={onFocusTaken}
        />
    ) : null;

    // The readonly view is not a field, but a host's name for the editor still
    // applies, so a labelled editor keeps its name when it turns readonly.
    let readonlyViewAttributes: GroupAttributes = {};
    let readonlyViewId: string | undefined;
    if (readOnly) {
        readonlyViewAttributes = groupAttributesOf({
            'aria-label': ariaLabel,
            'aria-labelledby': ariaLabelledBy,
            'aria-describedby': ariaDescribedBy,
        });
        readonlyViewId = editableId;
    }

    // The row sits where it is drawn in the DOM, so Tab reaches it in reading order.
    let rowBeforeContent: ReactNode = null;
    let rowAfterContent: ReactNode = null;
    switch (toolbarPlacement) {
        case 'top':
            rowBeforeContent = toolbar;
            break;
        case 'bottom':
            rowAfterContent = toolbar;
            break;
        case 'floating':
            break;
    }

    let bodyStyle: MaxRowsStyle | undefined;
    if (maxRows !== undefined) {
        bodyStyle = { [MAX_ROWS_PROPERTY]: String(maxRows) };
    }

    // A host that shows it read-only anyway offered no editing to explain.
    const showsNewerVersionNotice = newerVersion !== null && !readonlyProp;
    const showsFloatingToolbar = toolbarFloats && toolbar !== null && handle !== null && focusWithin && !isDragging;
    // Only worth having when a plugin offers something beyond the built-in Text.
    const hasSlashMenu = !readOnly && showEditor && handle !== null && commands.length >= 2;

    return (
        // Not a control: it hears the keys, clicks and focus moving among the
        // controls inside it.
        // oxlint-disable-next-line jsx-a11y/no-static-element-interactions
        <div
            {...focusProps}
            onKeyDown={onKeyDown}
            className={styles.root}
            data-test-id={dataTestId}
            style={registry.contentProperties as CSSProperties}
        >
            {/* Its mousedown is for the text inside: a drag starting, or a click beside it. */}
            {/* oxlint-disable-next-line jsx-a11y/no-static-element-interactions */}
            <div
                id={readonlyViewId}
                onMouseDown={readOnly ? undefined : onFrameMouseDown}
                // No default name: the readonly view reads as text.
                {...readonlyViewAttributes}
                ref={readonlyViewRef}
                // To take a pressed Retry's focus.
                tabIndex={readonlyViewTabIndex}
                className={styles.body}
                data-max-rows={maxRows !== undefined}
                style={bodyStyle}
            >
                {rowBeforeContent}
                {showsNewerVersionNotice ? (
                    <div ref={noticeRef} tabIndex={-1} className={styles.notice}>
                        <Notice variant="warning" emphasis="weak">
                            {translate('RichTextEditor_newerVersion')}
                        </Notice>
                    </div>
                ) : null}
                {readOnly ? (
                    // The renderer adds the document and plugin classes itself.
                    <RegistryRenderer value={document} registry={registry} className={styles.content} />
                ) : (
                    <div ref={containerRef} className={styles.mount} />
                )}
                {rowAfterContent}
            </div>
            {showsFloatingToolbar ? (
                <FloatingToolbar
                    handle={handle}
                    editorState={editorState}
                    editableRef={containerRef}
                    label={translate('RichTextEditor_toolbar')}
                >
                    {toolbar}
                </FloatingToolbar>
            ) : null}
            {/* The plugins' editing UI, portalled into the text but part of this tree, so it shares the host's context. */}
            {viewPortals}
            {hasSlashMenu ? (
                <SlashMenu handle={handle} editorState={editorState} editableRef={containerRef} commands={commands} />
            ) : null}
        </div>
    );
};

/** The custom property the stylesheet turns into the content's maximum height. */
const MAX_ROWS_PROPERTY = '--max-rows';

/** The body's style: `CSSProperties` has no custom properties, so the one key is added. */
type MaxRowsStyle = CSSProperties & Record<typeof MAX_ROWS_PROPERTY, string>;
