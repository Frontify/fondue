/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconCheckMark } from '@frontify/fondue-icons';
import { useId } from 'react';

import { useTranslation } from '#/hooks/useTranslation';

import { useCardContext } from './CardContext';
import styles from './styles/card.module.scss';

export const CardCheckbox = () => {
    const { t } = useTranslation();
    const context = useCardContext();
    const checkboxId = useId();

    if (!context?.selection) {
        return null;
    }

    const { selection, hasOverlay, titleId } = context;

    return (
        <button
            className={styles.checkbox}
            type="button"
            id={checkboxId}
            tabIndex={selection.tabIndex}
            aria-label={selection.selected ? t('Card_deselect') : t('Card_select')}
            aria-labelledby={hasOverlay ? undefined : `${checkboxId} ${titleId}`}
            aria-pressed={selection.selected}
            onClick={selection.onSelect}
        >
            <IconCheckMark size={16} />
        </button>
    );
};
