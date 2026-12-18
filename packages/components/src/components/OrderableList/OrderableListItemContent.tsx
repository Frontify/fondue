/* (c) Copyright Frontify Ltd., all rights reserved. */

import { forwardRef, type KeyboardEvent, type ReactNode } from 'react';

import { getItemTitle } from './helpers/getItemTitle';
import { useOrderableListAnnounce } from './hooks/useOrderableListAnnounce';
import { useOrderableItemContext } from './hooks/useOrderedListItemContext';
import styles from './styles/orderable-list.module.scss';

export const OrderableListItemContent = forwardRef<HTMLDivElement, { children: ReactNode }>(({ children }, ref) => {
    const { itemId, onSelect, selected } = useOrderableItemContext();
    const announce = useOrderableListAnnounce();

    if (!onSelect) {
        return (
            <div className={styles.content} ref={ref}>
                {children}
            </div>
        );
    }

    const handleSelect = () => {
        const newSelected = !selected;
        onSelect(newSelected);
        announce(`${getItemTitle(itemId)} ${newSelected ? 'selected' : 'unselected'}`);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handleSelect();
        }
    };

    return (
        <div
            className={styles.content}
            ref={ref}
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- the content can hold block and interactive elements, which a <button> must not contain
            role="button"
            tabIndex={0}
            aria-pressed={Boolean(selected)}
            onClick={handleSelect}
            onKeyDown={handleKeyDown}
            data-clickable
        >
            {children}
        </div>
    );
});
OrderableListItemContent.displayName = 'OrderableListItemContent';
