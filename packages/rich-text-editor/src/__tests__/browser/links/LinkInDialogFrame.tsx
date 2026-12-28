/* (c) Copyright Frontify Ltd., all rights reserved. */

// Mounted by linkInDialog.ct.tsx and linkFormEscape.ct.tsx.

import { Dialog } from '@frontify/fondue-components';
import { type ComponentProps, useState } from 'react';

import { RichTextEditor, type RteDocument } from '../../../index';
import { linkPlugin } from '../../../plugins';

import { LINK_HREF } from './linkInDialogValues';

const PLUGINS = [linkPlugin()];
const DIALOG_TITLE = 'Link in a dialog';
const HOST_CONTROL_LABEL = 'Host control';
const HOST_CLICKS_LABEL = 'Host clicks';
const HOST_CONTROL_HEIGHT = '120px';

const DOCUMENT: RteDocument = {
    version: 1,
    blocks: [
        {
            type: 'paragraph',
            children: [{ text: 'link', link: { href: LINK_HREF } }, { text: ' then plain text' }],
        },
    ],
};

type LinkInDialogFrameProps = Pick<ComponentProps<typeof RichTextEditor>, 'value'> &
    Pick<ComponentProps<typeof Dialog.Root>, 'modal' | 'onOpenChange'>;

export const LinkInDialogFrame = ({ value = DOCUMENT, onOpenChange, modal = true }: LinkInDialogFrameProps) => {
    const [count, setCount] = useState(0);

    return (
        <Dialog.Root open onOpenChange={onOpenChange} modal={modal}>
            <Dialog.Content>
                <Dialog.Header>{DIALOG_TITLE}</Dialog.Header>
                <Dialog.Body>
                    <RichTextEditor value={value} plugins={PLUGINS} />
                    <button
                        type="button"
                        onClick={() => setCount(count + 1)}
                        style={{
                            display: 'block',
                            width: '100%',
                            height: HOST_CONTROL_HEIGHT,
                        }}
                    >
                        {HOST_CONTROL_LABEL}
                    </button>
                    <output aria-label={HOST_CLICKS_LABEL}>{count}</output>
                </Dialog.Body>
            </Dialog.Content>
        </Dialog.Root>
    );
};
