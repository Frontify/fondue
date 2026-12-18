/* (c) Copyright Frontify Ltd., all rights reserved. */

// Mounted by pickerPlacement.ct.tsx: a narrow editor fixed to the bottom-left, the top-right or the vertical middle of the viewport.

import { type ReactNode } from 'react';

import { EditorWithMentions } from './editorWithMentions';
import styles from './PickerPlacementFrame.module.scss';

type PickerPlacementFrameProps = { edge: 'bottom' | 'right' | 'middle' };

export const PickerPlacementFrame = ({ edge }: PickerPlacementFrameProps): ReactNode => (
    <div className={`${styles.host} ${styles[edge]}`}>
        <EditorWithMentions />
    </div>
);
