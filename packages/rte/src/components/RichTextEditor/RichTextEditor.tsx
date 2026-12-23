/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Plate, PlateContent, type TEditableProps } from '@udecode/plate-core';
import { noop } from 'lodash-es';
import { type AriaAttributes, type KeyboardEvent, useCallback, useMemo } from 'react';

import { BlurObserver } from '@components/RichTextEditor/BlurObserver';
import { useMemoizedId } from '@hooks/useMemoizedId';
import { merge } from '@utilities/merge';

import { Position } from './components/EditorPositioningWrapper';
import { RenderPlaceholder } from './components/RenderPlaceholder';
import { FLOATING_TOOLBAR_EDITOR_ATTRIBUTE } from './components/Toolbar/FloatingToolbar';
import { ContentReplacement } from './ContentReplacement';
import { RichTextEditorProvider } from './context/RichTextEditorContext';
import { forceToFocusNextElement } from './helpers';
import { useEditorState } from './hooks';
import { GAP_DEFAULT, KEY_ELEMENT_BREAK_AFTER_COLUMN, type PluginComposer, defaultPlugins } from './Plugins';
import { PaddingSizes, type PlaceholderOpacity, type TreeOfNodes } from './types';
import { parseRawValue } from './utils';

export type RichTextEditorProps = {
    id?: string;
    placeholder?: string;
    value?: string;
    onTextChange?: (value: string) => void;
    onBlur?: (value: string) => void;
    readonly?: boolean;
    padding?: PaddingSizes;
    position?: Position;
    plugins?: PluginComposer;
    onValueChanged?: (value: TreeOfNodes | null) => void;
    border?: boolean;
    updateValueOnChange?: boolean; // Only set to true when you are sure that performance isn't an issue
    toolbarWidth?: number;
    hideExternalFloatingModals?: (editorId: string) => void;
    placeholderOpacity?: PlaceholderOpacity;
    'aria-label'?: AriaAttributes['aria-label'];
    'aria-labelledby'?: AriaAttributes['aria-labelledby'];
    'aria-describedby'?: AriaAttributes['aria-describedby'];
};

export const RichTextEditor = ({
    id,
    value,
    placeholder = '',
    readonly: readOnly = false,
    onTextChange,
    onBlur,
    padding = PaddingSizes.None,
    position = Position.FLOATING,
    plugins = defaultPlugins,
    updateValueOnChange = false,
    onValueChanged,
    border = true,
    toolbarWidth,
    hideExternalFloatingModals,
    placeholderOpacity = 'low',
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
}: RichTextEditorProps) => {
    const editorId = useMemoizedId(id);
    const { localValue, onChange, memoizedValue, config } = useEditorState({
        editorId,
        initialValue: value,
        onTextChange,
        plugins,
        onValueChanged,
    });
    const breakAfterPlugin = plugins.plugins.find((plugin) => plugin.key === KEY_ELEMENT_BREAK_AFTER_COLUMN);
    const customClass = breakAfterPlugin?.options?.customClass as string | undefined;
    const columns = customClass ? null : (breakAfterPlugin?.options?.columns ?? 1);
    const columnGap = breakAfterPlugin?.options?.gap ?? GAP_DEFAULT;

    const style = useMemo(
        () => ({
            columns,
            columnGap,
            outline: 'none',
        }),
        [columns, columnGap],
    );

    const onBlurHandler = useCallback(() => {
        if (onBlur) {
            onBlur(JSON.stringify(localValue.current));
        }
    }, [onBlur, localValue]);

    const onKeyDownHandler = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key !== 'Tab') {
            return;
        }
        const floatingToolbar = event.shiftKey
            ? null
            : document.querySelector<HTMLElement>(`[${FLOATING_TOOLBAR_EDITOR_ATTRIBUTE}="${CSS.escape(editorId)}"]`);
        if (floatingToolbar) {
            // It is portaled to the end of `body`, where Tab would not reach it.
            event.preventDefault();
            floatingToolbar.focus();
            return;
        }
        forceToFocusNextElement(event, !event.shiftKey);
    };

    const isNamedReadOnly = readOnly && (ariaLabel !== undefined || ariaLabelledBy !== undefined);

    const editableProps: TEditableProps = {
        placeholder,
        renderPlaceholder: (props) => <RenderPlaceholder {...props} opacity={placeholderOpacity} />,
        readOnly,
        onBlur: onBlurHandler,
        className: merge([padding, customClass]),
        // Overrides Slate's inline `word-wrap: break-word`, which lets long tokens overflow shrink-wrapping containers.
        style: { overflowWrap: 'anywhere', ...style },
        onKeyDown: onKeyDownHandler,
        scrollSelectionIntoView: noop,
        'aria-label': ariaLabel,
        'aria-labelledby': ariaLabelledBy,
        'aria-describedby': ariaDescribedBy,
        // Spread only when needed: an explicit `role: undefined` would override Slate's `textbox`.
        ...(isNamedReadOnly && { role: 'group' }),
    };

    return (
        <RichTextEditorProvider styles={config.styles()} position={position} border={border} editorId={editorId}>
            <Plate id={editorId} onChange={onChange} plugins={config.plugins} initialValue={memoizedValue}>
                <PlateContent {...editableProps} />
                {!editableProps.readOnly && config.toolbar(toolbarWidth)}
                {config.inline()}
                {updateValueOnChange && <ContentReplacement value={parseRawValue({ editorId, raw: value, plugins })} />}
                {position === Position.FLOATING && (
                    <BlurObserver hideExternalFloatingModals={hideExternalFloatingModals} />
                )}
            </Plate>
        </RichTextEditorProvider>
    );
};
RichTextEditor.displayName = 'FondueRichTextEditor';
