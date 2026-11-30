/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconCheckMark } from '@frontify/fondue-icons';
import { type CSSProperties, type ForwardedRef, type ReactNode, useEffect, useRef } from 'react';

import { useSyncRefs } from '#/hooks/useSyncRefs';

import { useCardContext } from './CardContext';
import { getCardIconColorStyle } from './cardIconColor';
import styles from './styles/card.module.scss';

export type CardBannerSize = 'small' | 'large';
export type CardBannerFit = 'cover' | 'contain';
/**
 * Inner padding applied to a banner image, giving the preview breathing room
 * inside the banner (e.g. logo or icon libraries).
 *
 * - `none` – no padding (default)
 * - `small` – 12px
 * - `medium` – 24px
 * - `large` – 32px
 */
export type CardBannerImagePadding = 'none' | 'small' | 'medium' | 'large';

/**
 * Background tone of the banner.
 *
 * - `dim` – deprecated: the banner is always `surface-dim`, so omit `tone` instead.
 * - `inverted` – near-black background (`primary-default`) with a white icon,
 *   for states like a folder drop target.
 */
export type CardBannerTone = 'dim' | 'inverted';

export type CardBannerProps = {
    'data-test-id'?: string;
    /**
     * The height variant of the banner.
     * @default 'large'
     */
    size?: CardBannerSize;
    /**
     * Background tone of the banner. `dim` is deprecated: it looks the same as the default.
     */
    tone?: CardBannerTone;
    children?: ReactNode;
};

export const CardBanner = (
    { 'data-test-id': dataTestId = 'fondue-card-banner', size = 'large', tone, children }: CardBannerProps,
    ref: ForwardedRef<HTMLDivElement>,
) => {
    return (
        <div ref={ref} className={styles.banner} data-test-id={dataTestId} data-size={size} data-tone={tone}>
            {children}
            <div
                className={styles.selectionIndicator}
                data-test-id="fondue-card-selection-indicator"
                aria-hidden="true"
            >
                <IconCheckMark size={16} />
            </div>
        </div>
    );
};
CardBanner.displayName = 'Card.Banner';

export type CardBannerImageProps = {
    'data-test-id'?: string;
    /**
     * The image source URL.
     */
    src: string;
    /**
     * Alternative text for the image.
     * @default ''
     */
    alt?: string;
    /**
     * How the image should fit within its container.
     * @default 'cover'
     */
    fit?: CardBannerFit;
    /**
     * Inner padding between the image and the banner edges, giving the preview
     * breathing room (e.g. logo or icon libraries). Pairs best with `fit="contain"`,
     * which lets the padded image scale down without cropping.
     * @default 'none'
     */
    padding?: CardBannerImagePadding;
};

export const CardBannerImage = (
    {
        'data-test-id': dataTestId = 'fondue-card-banner-image',
        src,
        alt = '',
        fit = 'cover',
        padding = 'none',
    }: CardBannerImageProps,
    ref: ForwardedRef<HTMLImageElement>,
) => {
    return (
        <img
            ref={ref}
            className={styles.bannerImage}
            data-test-id={dataTestId}
            data-fit={fit}
            data-padding={padding}
            src={src}
            alt={alt}
        />
    );
};
CardBannerImage.displayName = 'Card.BannerImage';

export type CardBannerIconVariant = 'default' | 'primary' | 'warning' | 'error' | 'success';

export type CardBannerIconProps = {
    'data-test-id'?: string;
    /**
     * The color variant of the icon.
     * @default 'default'
     */
    variant?: CardBannerIconVariant;
    /**
     * Custom icon color, such as a folder color. Takes precedence over `variant` and the banner `tone`.
     *
     * Accepts any CSS color value or token (e.g., `'#E3A7FD'`, `'var(--color-primary-default)'`)
     */
    customColor?: CSSProperties['color'];
    /**
     * The icon. The card sizes it to 48px, so don't pass `size`.
     */
    children?: ReactNode;
};

export const CardBannerIcon = (
    {
        'data-test-id': dataTestId = 'fondue-card-banner-icon',
        variant = 'default',
        customColor,
        children,
    }: CardBannerIconProps,
    ref: ForwardedRef<HTMLDivElement>,
) => {
    return (
        <div
            ref={ref}
            className={styles.bannerIcon}
            data-test-id={dataTestId}
            data-variant={variant}
            style={getCardIconColorStyle(customColor)}
            aria-hidden="true"
        >
            {children}
        </div>
    );
};
CardBannerIcon.displayName = 'Card.BannerIcon';

export type CardBannerDescriptionProps = {
    'data-test-id'?: string;
    children?: ReactNode;
};

export const CardBannerDescription = (
    { 'data-test-id': dataTestId = 'fondue-card-banner-description', children }: CardBannerDescriptionProps,
    ref: ForwardedRef<HTMLDivElement>,
) => {
    const context = useCardContext();
    const containerRef = useRef<HTMLDivElement>(null);
    const textRef = useRef<HTMLParagraphElement>(null);
    const hasContent = children !== null && children !== undefined && children !== false && children !== '';
    const registerBannerDescription = context?.registerBannerDescription;

    useSyncRefs(containerRef, ref);

    useEffect(() => {
        if (!hasContent) {
            return;
        }
        return registerBannerDescription?.();
    }, [hasContent, registerBannerDescription]);

    useEffect(() => {
        const container = containerRef.current;
        const text = textRef.current;
        if (!container || !text) {
            return;
        }

        const observer = new ResizeObserver(() => {
            const containerStyle = getComputedStyle(container);
            const availableHeight =
                container.clientHeight -
                Number.parseFloat(containerStyle.paddingTop) -
                Number.parseFloat(containerStyle.paddingBottom);
            const lineHeight = Number.parseFloat(getComputedStyle(text).lineHeight);
            if (!Number.isFinite(lineHeight) || lineHeight <= 0 || !Number.isFinite(availableHeight)) {
                return;
            }
            text.style.setProperty(
                '--card-banner-description-lines',
                String(Math.max(1, Math.floor(availableHeight / lineHeight))),
            );
        });

        observer.observe(container);
        return () => observer.disconnect();
    }, [hasContent]);

    if (!hasContent) {
        return null;
    }

    return (
        <div
            ref={containerRef}
            className={styles.bannerDescription}
            data-test-id={dataTestId}
            aria-hidden={context?.hasOverlay ? true : undefined}
        >
            <p ref={textRef} id={context?.bannerDescriptionId} className={styles.bannerDescriptionText}>
                {children}
            </p>
        </div>
    );
};
CardBannerDescription.displayName = 'Card.BannerDescription';
