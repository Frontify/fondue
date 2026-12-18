/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconCheckMark } from '@frontify/fondue-icons';

import { useTranslation } from '#/hooks/useTranslation';

import { useCardContext } from './CardContext';
import styles from './styles/card.module.scss';

export const CardCheckbox = () => {
    const { t } = useTranslation();
    const context = useCardContext();

    if (!context?.selection) {
        return null;
    }

    const { selection, hasOverlay, hasTitle, titleId } = context;
    const isDescribedByTitle = hasTitle && !hasOverlay;

    return (
        <button
            className={styles.checkbox}
            type="button"
            tabIndex={selection.tabIndex}
            aria-label={selection.selected ? t('Card_deselect') : t('Card_select')}
            aria-describedby={isDescribedByTitle ? titleId : undefined}
            aria-pressed={selection.selected}
            onClick={selection.onSelect}
        >
            <IconCheckMark size={16} />
        </button>
    );
};
