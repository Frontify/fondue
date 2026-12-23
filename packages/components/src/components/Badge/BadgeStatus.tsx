/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type ComponentProps } from 'react';

import styles from './styles/badgestatus.module.scss';
import { type RgbaColor } from './types';
import { colorToCss } from './utils';

type BadgeStatusType = 'default' | 'positive' | 'highlight' | 'warning' | 'negative';

const badgeStatusTypes = new Set<string>(['default', 'positive', 'highlight', 'warning', 'negative']);

export type BadgeStatusProps = ({ status: BadgeStatusType } | { status: RgbaColor | string }) & {
    disabled: boolean;
};

const isBadgeStatusType = (value: RgbaColor | string): value is BadgeStatusType =>
    typeof value === 'string' && badgeStatusTypes.has(value);

export const BadgeStatus = ({ status, disabled }: BadgeStatusProps) => {
    let dataStatus: BadgeStatusType | undefined;
    let dataDisabled: 'true' | undefined;
    let style: ComponentProps<'div'>['style'];

    if (disabled) {
        dataDisabled = 'true';
        if (isBadgeStatusType(status)) {
            dataStatus = status;
        }
    } else if (isBadgeStatusType(status)) {
        dataStatus = status;
    } else {
        style = { backgroundColor: typeof status === 'string' ? status : (colorToCss(status) ?? 'transparent') };
    }

    return (
        <div
            data-test-id="badge-status"
            className={styles.root}
            data-disabled={dataDisabled}
            data-status={dataStatus}
            style={style}
        />
    );
};
