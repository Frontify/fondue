/* (c) Copyright Frontify Ltd., all rights reserved. */

import styles from './styles/badgestatus.module.scss';
import { type RgbaColor } from './types';
import { colorToCss } from './utils';

type BadgeStatusType = 'default' | 'positive' | 'highlight' | 'warning' | 'negative';

const badgeStatusTypes = new Set<string>(['default', 'positive', 'highlight', 'warning', 'negative']);

export type BadgeStatusProps = ({ status: BadgeStatusType } | { status: RgbaColor | string }) & {
    disabled?: boolean;
};

const isBadgeStatusType = (value: RgbaColor | string): value is BadgeStatusType =>
    typeof value === 'string' && badgeStatusTypes.has(value);

export const BadgeStatus = ({ status, disabled = false }: BadgeStatusProps) => {
    if (disabled) {
        const disabledStatus = isBadgeStatusType(status) ? status : undefined;

        return (
            <div
                data-test-id="badge-status"
                className={styles.root}
                data-disabled="true"
                data-status={disabledStatus}
            />
        );
    }

    const colorProps = isBadgeStatusType(status)
        ? { 'data-status': status }
        : { style: { backgroundColor: typeof status === 'string' ? status : (colorToCss(status) ?? 'transparent') } };

    return <div data-test-id="badge-status" className={styles.root} {...colorProps}></div>;
};
