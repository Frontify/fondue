/* (c) Copyright Frontify Ltd., all rights reserved. */

// Mounted by tableInsert.ct.tsx.

import { type ComponentProps, type ReactNode } from 'react';

import { RichTextEditor } from '../../../index';
import { boldPlugin, tablePlugin } from '../../../plugins';
import { OUTSIDE_FIELD_LABEL } from '../focusAfterClose/outsideFieldLabel';

import { EMPTY_DOCUMENT } from './tablePasteValues';

const PLUGINS = [boldPlugin(), tablePlugin()];

type TableInsertFrameProps = Pick<ComponentProps<typeof RichTextEditor>, 'onBlur'>;

/** An empty editor, whose toolbar holds Bold before the table controls for the keyboard to move past, and a field outside it. */
export const TableInsertFrame = ({ onBlur }: TableInsertFrameProps): ReactNode => (
    <>
        <RichTextEditor value={EMPTY_DOCUMENT} plugins={PLUGINS} onBlur={onBlur} />
        <input aria-label={OUTSIDE_FIELD_LABEL} />
    </>
);
