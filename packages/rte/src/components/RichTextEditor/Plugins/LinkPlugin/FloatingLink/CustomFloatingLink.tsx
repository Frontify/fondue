/* (c) Copyright Frontify Ltd., all rights reserved. */

import * as Popover from '@radix-ui/react-popover';
import { type PlateEditor } from '@udecode/plate-core';
import { type VirtualRef, createVirtualRef } from '@udecode/plate-floating';
import {
    ELEMENT_LINK,
    type LinkFloatingToolbarState,
    useFloatingLinkEdit,
    useFloatingLinkEditState,
    useFloatingLinkInsert,
    useFloatingLinkInsertState,
} from '@udecode/plate-link';
import { type TPath, getAboveNode } from '@udecode/slate';
import { type ReactNode, type Ref } from 'react';

import { zIndexLayers } from '@components/RichTextEditor/helpers/zIndexLayers';

import { EditModal } from './EditLinkModal';
import { InsertLinkModal } from './InsertLinkModal/InsertLinkModal';

const FORM_OFFSET = 12;
const COLLISION_PADDING = 12;

const preventDefault = (event: Event) => event.preventDefault();

type CreateAnchorParams = {
    editor: PlateEditor;
    at?: TPath;
};

/**
 * Anchors a form to a location in the editor, or to the selection when no location is given.
 */
const createAnchor = ({ editor, at }: CreateAnchorParams) =>
    createVirtualRef(editor, at, { fallbackRect: new DOMRect() });

type LinkFormPopoverProps = {
    anchorRef: VirtualRef;
    formRef: Ref<HTMLDivElement>;
    children: ReactNode;
};

/**
 * Renders a link form as a Radix popover, so a surrounding modal dialog counts it as one of its layers and lets clicks and focus reach it.
 */
const LinkFormPopover = ({ anchorRef, formRef, children }: LinkFormPopoverProps) => (
    <Popover.Root open>
        <Popover.Anchor virtualRef={anchorRef} />
        <Popover.Portal>
            <Popover.Content
                ref={formRef}
                data-is-underlay
                side="bottom"
                align="start"
                sideOffset={FORM_OFFSET}
                collisionPadding={COLLISION_PADDING}
                style={{ zIndex: zIndexLayers.floatingModal }}
                onOpenAutoFocus={preventDefault}
                onCloseAutoFocus={preventDefault}
            >
                {children}
            </Popover.Content>
        </Popover.Portal>
    </Popover.Root>
);

export type LinkFloatingToolbarProps = {
    state?: LinkFloatingToolbarState;
};

export const CustomFloatingLink = () => {
    const insertState = useFloatingLinkInsertState();
    const { ref: insertRef, hidden } = useFloatingLinkInsert(insertState);

    const editState = useFloatingLinkEditState();
    const { ref: editRef, editButtonProps, unlinkButtonProps } = useFloatingLinkEdit(editState);

    if (hidden) {
        return null;
    }

    const input = <InsertLinkModal />;

    const { editor } = editState;

    if (editState.isOpen) {
        const linkEntry = getAboveNode(editor, { match: { type: ELEMENT_LINK } });
        let editContent = <EditModal editButtonProps={editButtonProps} unlinkButtonProps={unlinkButtonProps} />;
        if (editState.isEditing) {
            editContent = input;
        }

        return (
            <LinkFormPopover anchorRef={createAnchor({ editor, at: linkEntry?.[1] })} formRef={editRef}>
                {editContent}
            </LinkFormPopover>
        );
    }

    if (insertState.isOpen) {
        return (
            <LinkFormPopover anchorRef={createAnchor({ editor })} formRef={insertRef}>
                {input}
            </LinkFormPopover>
        );
    }

    return null;
};
