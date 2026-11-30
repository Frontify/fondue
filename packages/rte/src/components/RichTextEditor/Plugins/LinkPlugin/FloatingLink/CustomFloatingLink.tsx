/* (c) Copyright Frontify Ltd., all rights reserved. */

import { DismissableLayer } from '@radix-ui/react-dismissable-layer';
import { FocusScope } from '@radix-ui/react-focus-scope';
import { type UseVirtualFloatingOptions, flip, offset } from '@udecode/plate-floating';
import {
    type LinkFloatingToolbarState,
    useFloatingLinkEdit,
    useFloatingLinkEditState,
    useFloatingLinkInsert,
    useFloatingLinkInsertState,
} from '@udecode/plate-link';
import { type CSSProperties, type ReactElement } from 'react';
import { createPortal } from 'react-dom';

import { EditModal } from './EditLinkModal';
import { InsertLinkModal } from './InsertLinkModal/InsertLinkModal';

const preventDefault = (event: Event) => event.preventDefault();

const floatingOptions: UseVirtualFloatingOptions = {
    placement: 'bottom-start',
    strategy: 'absolute',
    middleware: [
        offset(12),
        flip({
            padding: 12,
            fallbackPlacements: ['bottom-end', 'top-start', 'top-end'],
        }),
    ],
};

type RadixLayerProps = {
    children: ReactElement;
};

/**
 * Registers the portaled form with the layers of a surrounding modal dialog, so the dialog neither blocks its pointer events nor pulls focus out of it.
 */
const RadixLayer = ({ children }: RadixLayerProps) => (
    <FocusScope asChild onMountAutoFocus={preventDefault} onUnmountAutoFocus={preventDefault}>
        <DismissableLayer asChild>{children}</DismissableLayer>
    </FocusScope>
);

export type LinkFloatingToolbarProps = {
    state?: LinkFloatingToolbarState;
};

export const CustomFloatingLink = () => {
    const insertState = useFloatingLinkInsertState({
        floatingOptions,
    });
    const { props: insertProps, ref: insertRef, hidden } = useFloatingLinkInsert(insertState);

    const editState = useFloatingLinkEditState({
        floatingOptions,
    });

    const { props: editProps, ref: editRef, editButtonProps, unlinkButtonProps } = useFloatingLinkEdit(editState);

    if (hidden) {
        return null;
    }

    const input = <InsertLinkModal />;
    const editContent = editState.isEditing ? (
        input
    ) : (
        <EditModal editButtonProps={editButtonProps} unlinkButtonProps={unlinkButtonProps} />
    );

    return (
        <>
            {insertState.isOpen &&
                !editState.isOpen &&
                createPortal(
                    <RadixLayer>
                        <div
                            data-is-underlay
                            ref={insertRef}
                            {...insertProps}
                            style={insertProps.style as CSSProperties}
                        >
                            {input}
                        </div>
                    </RadixLayer>,
                    document.body,
                )}

            {editState.isOpen &&
                createPortal(
                    <RadixLayer>
                        <div data-is-underlay ref={editRef} {...editProps} style={editProps.style as CSSProperties}>
                            {editContent}
                        </div>
                    </RadixLayer>,
                    document.body,
                )}
        </>
    );
};
