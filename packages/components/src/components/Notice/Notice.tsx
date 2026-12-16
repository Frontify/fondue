/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconCross } from '@frontify/fondue-icons';
import { type MouseEvent, type ReactNode } from 'react';

import { type CommonGlobalProps } from '#/helpers/aria';
import { useTranslation } from '#/hooks/useTranslation';

import styles from './styles/notice.module.scss';

type NoticeVariant = 'default' | 'highlight' | 'positive' | 'danger' | 'warning';

type NoticeEmphasis = 'default' | 'strong' | 'weak';

type NoticeSize = 'medium' | 'large';

type NoticeAlignContent = 'center' | 'top';

type NoticeRole = 'status' | 'alert';

const ARIA_LIVE_BY_ROLE = {
    status: 'polite',
    alert: 'assertive',
} as const satisfies Record<NoticeRole, 'polite' | 'assertive'>;

export type NoticeProps = CommonGlobalProps & {
    /**
     * @default 'default'
     */
    variant?: NoticeVariant;
    /**
     * @default 'default'
     */
    emphasis?: NoticeEmphasis;
    /**
     * @default 'medium'
     */
    size?: NoticeSize;
    /**
     * Vertical alignment of the notice's contents
     * @default 'center'
     */
    alignContent?: NoticeAlignContent;
    /**
     * How assistive technologies announce the notice.
     * Use `alert` for errors that need immediate attention, such as a failed action the user just triggered, it interrupts the screen reader and is announced even when the notice is rendered conditionally.
     * @default 'status'
     */
    role?: NoticeRole;
    /**
     * Leading icon element
     */
    icon?: ReactNode;
    /**
     * Action element (typically a button)
     */
    action?: ReactNode;
    /**
     * Callback when the dismiss button is clicked
     */
    onDismiss?: (event?: MouseEvent<HTMLButtonElement>) => void;
    /**
     * Custom aria-label for the dismiss button
     */
    'aria-label'?: string;
    /**
     * Test ID for the component
     */
    'data-test-id'?: string;
    /**
     * Additional CSS class
     */
    className?: string;
    /**
     * Message content
     */
    children: ReactNode;
};

export const Notice = ({
    'aria-label': ariaLabel,
    'data-test-id': dataTestId = 'notice',
    variant = 'default',
    emphasis = 'default',
    size = 'medium',
    alignContent = 'center',
    role = 'status',
    icon,
    action,
    lang,
    onDismiss,
    className = '',
    children,
}: NoticeProps) => {
    const { t } = useTranslation();

    return (
        <div
            data-component="notice"
            data-variant={variant}
            data-emphasis={emphasis}
            data-size={size}
            data-align-content={alignContent}
            data-test-id={dataTestId}
            className={[styles.root, className].filter(Boolean).join(' ')}
            role={role}
            aria-live={ARIA_LIVE_BY_ROLE[role]}
        >
            {icon ? <div className={styles.icon}>{icon}</div> : null}
            <div className={styles.content} lang={lang}>
                {children}
            </div>
            {action ? <div className={styles.action}>{action}</div> : null}
            {onDismiss ? (
                <button
                    type="button"
                    // oxlint-disable-next-line typescript/prefer-nullish-coalescing -- an empty aria-label falls back to the translated label
                    aria-label={ariaLabel || t('Notice_dismiss')}
                    className={styles.dismiss}
                    onClick={onDismiss}
                >
                    <IconCross size={size === 'large' ? '20' : '16'} />
                </button>
            ) : null}
        </div>
    );
};
Notice.displayName = 'Notice';
