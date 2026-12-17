/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type ReactElement, type RefObject } from 'react';

import { useHasContentBelow } from './hooks/useHasContentBelow';
import { type ScrollAreaProps } from './ScrollArea';
import styles from './styles/scrollArea.module.scss';

type ScrollAreaFadeProps = {
    viewportRef: RefObject<HTMLElement | null>;
    color: NonNullable<ScrollAreaProps['shadowColor']>;
    maxHeight: string | number;
    'data-test-id': string;
};

export const ScrollAreaFade = ({
    viewportRef,
    color,
    maxHeight,
    'data-test-id': dataTestId,
}: ScrollAreaFadeProps): ReactElement => {
    const hasContentBelow = useHasContentBelow(viewportRef);

    return (
        <div
            aria-hidden="true"
            className={styles.fade}
            style={{ maxHeight }}
            data-shadow-color={color}
            data-visible={hasContentBelow}
            data-test-id={dataTestId}
        />
    );
};
ScrollAreaFade.displayName = 'ScrollAreaFade';
