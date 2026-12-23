/* (c) Copyright Frontify Ltd., all rights reserved. */

import { useEditorRef } from '@udecode/plate-core';
import { type FloatingToolbarState, useFloatingToolbar, useFloatingToolbarState } from '@udecode/plate-floating';
import { PortalBody, useComposedRef } from '@udecode/react-utils';
import { focusEditor, toDOMNode } from '@udecode/slate-react';
import { type KeyboardEvent, type ReactNode, forwardRef } from 'react';

import { focusElementNextTo } from '@components/RichTextEditor/helpers/focusElementNextTo';
import { zIndexLayers } from '@components/RichTextEditor/helpers/zIndexLayers';
import { merge } from '@utilities/merge';

import { ToolbarWrapper } from './ToolbarWrapper';

export const FLOATING_TOOLBAR_EDITOR_ATTRIBUTE = 'data-toolbar-for-editor';

export const FloatingToolbar = forwardRef<
    HTMLDivElement,
    {
        state?: FloatingToolbarState;
        className: string;
        children: ReactNode;
    }
>(({ state, children, className, ...props }, componentRef) => {
    const floatingToolbarState = useFloatingToolbarState({
        ...state,
        floatingOptions: {
            placement: 'top',
            ...state?.floatingOptions,
        },
    });

    const { ref: floatingRef, props: rootProps, hidden } = useFloatingToolbar(floatingToolbarState);

    const ref = useComposedRef<HTMLDivElement>(componentRef, floatingRef);
    const editor = useEditorRef();

    // The toolbar is portaled to the end of `body`, so the browser's Tab order would leave the page from here.
    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const isInsideToolbar = event.currentTarget.contains(event.target as Node);
        const editable = toDOMNode(editor, editor);
        if (event.key !== 'Tab' || !isInsideToolbar || !editable) {
            return;
        }
        event.preventDefault();
        if (event.shiftKey) {
            focusEditor(editor);
        } else {
            focusElementNextTo(editable, true, event.currentTarget);
        }
    };

    if (hidden) {
        return null;
    }

    return (
        <PortalBody>
            <ToolbarWrapper
                ref={ref}
                style={{
                    ...rootProps.style,
                    zIndex: zIndexLayers.floatingToolbar,
                }}
                className={merge([
                    className,
                    'tw-relative tw-flex tw-select-none tw-items-center tw-gap-1 tw-box-border',
                ])}
                {...props}
                {...{ [FLOATING_TOOLBAR_EDITOR_ATTRIBUTE]: editor.id as string }}
                onKeyDown={onKeyDown}
            >
                {children}
            </ToolbarWrapper>
        </PortalBody>
    );
});

FloatingToolbar.displayName = 'FloatingToolbar';
