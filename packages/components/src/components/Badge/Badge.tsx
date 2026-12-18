/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconCross } from '@frontify/fondue-icons';
import { type MouseEvent, type ReactNode } from 'react';

import { type CommonGlobalProps } from '#/helpers/aria';
import { useTranslation } from '#/hooks/useTranslation';

import { BadgeStatus, type BadgeStatusProps } from './BadgeStatus';
import styles from './styles/badge.module.scss';

type BadgeStyle = 'default' | 'positive' | 'highlight' | 'warning' | 'negative';

type BadgeEmphasis = 'strong' | 'weak';

type BadgeSize = 'default' | 'small';

type BadgeProps = CommonGlobalProps & {
    /**
     * @default 'strong'
     */
    emphasis?: BadgeEmphasis;
    /**
     * @default 'default'
     */
    variant?: BadgeStyle;
    /**
     * @default 'default'
     */
    size?: BadgeSize;
    /**
     * @default false
     */
    disabled?: boolean;
    /**
     * Click handler
     */
    onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
    /**
     * Click handler on dismiss - providing this will show the dismiss button
     */
    onDismiss?: (event: MouseEvent<HTMLButtonElement>) => void;
    /**
     * The color of the status dot
     */
    status?: BadgeStatusProps['status'];
    title?: string;
    'aria-label'?: string;
    'data-test-id'?: string;
    children: ReactNode;
};

export const Badge = ({
    'aria-label': ariaLabel,
    'data-test-id': dataTestId = 'badge',
    children,
    disabled = false,
    emphasis = 'strong',
    lang,
    onClick,
    onDismiss,
    size = 'default',
    status,
    title,
    variant = 'default',
}: BadgeProps) => {
    const { t } = useTranslation();
    // oxlint-disable-next-line typescript/prefer-nullish-coalescing -- an empty aria-label falls back to the title
    const accessibleName = ariaLabel || title;

    const commonProps = {
        'aria-label': accessibleName,
        'data-component': 'badge',
        'data-disabled': disabled,
        'data-dismissable': !!onDismiss,
        'data-emphasis': emphasis,
        'data-size': size,
        'data-test-id': dataTestId,
        'data-variant': variant,
        className: styles.root,
        lang,
        title,
    };

    const dismissButton = onDismiss ? (
        <button
            type="button"
            aria-label={t('Badge_dismiss', { label: accessibleName ?? '' })}
            className={styles.dismiss}
            data-test-id={`${dataTestId}-dismiss`}
            disabled={disabled}
            onClick={onDismiss}
        >
            <IconCross size="12" />
        </button>
    ) : null;

    // When both onClick and onDismiss are provided, render as siblings inside a
    // wrapper div to avoid nesting interactive elements (invalid HTML / a11y issue).
    if (onClick && onDismiss) {
        return (
            <div {...commonProps}>
                <button
                    type="button"
                    aria-label={accessibleName}
                    className={styles.inner}
                    disabled={disabled}
                    onClick={onClick}
                >
                    <BadgeContent disabled={disabled} status={status}>
                        {children}
                    </BadgeContent>
                </button>
                {dismissButton}
            </div>
        );
    }

    if (onClick) {
        return (
            <button type="button" disabled={disabled} {...commonProps} onClick={onClick}>
                <BadgeContent disabled={disabled} status={status}>
                    {children}
                </BadgeContent>
            </button>
        );
    }

    return (
        <div {...commonProps}>
            <BadgeContent disabled={disabled} status={status}>
                {children}
            </BadgeContent>
            {dismissButton}
        </div>
    );
};

Badge.displayName = 'Badge';

type BadgeContentProps = {
    children: ReactNode;
    disabled?: boolean;
    status?: BadgeStatusProps['status'];
};

const BadgeContent = ({ children, disabled = false, status }: BadgeContentProps) => (
    <>
        {status && <BadgeStatus disabled={disabled} status={status} />}
        {children}
    </>
);
