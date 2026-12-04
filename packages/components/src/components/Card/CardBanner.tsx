/* (c) Copyright Frontify Ltd., all rights reserved. */

import {
    type ForwardedRef,
    type ReactNode,
    useCallback,
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import { createPortal } from 'react-dom';

import { syncRefs } from '#/utilities/domUtilities';

import { CardCheckbox } from './CardCheckbox';
import { CardBannerContext, useCardBannerContext, useCardContext } from './CardContext';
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

export type CardBannerProps = {
    'data-test-id'?: string;
    /**
     * The height variant of the banner.
     * @default 'large'
     */
    size?: CardBannerSize;
    /**
     * Shows the banner as a drop target, with a near-black background and a white icon, for example while
     * files are dragged over a folder.
     * @default false
     */
    dropTarget?: boolean;
    children?: ReactNode;
};

export const CardBanner = (
    {
        'data-test-id': dataTestId = 'fondue-card-banner',
        size = 'large',
        dropTarget = false,
        children,
    }: CardBannerProps,
    ref: ForwardedRef<HTMLDivElement>,
) => {
    const registerBanner = useCardContext()?.registerBanner;
    const [descriptionSlot, setDescriptionSlot] = useState<HTMLDivElement | null>(null);
    const bannerContextValue = useMemo(() => ({ descriptionSlot }), [descriptionSlot]);

    // Before paint, so the checkbox never shows in the card root for a frame.
    useLayoutEffect(() => registerBanner?.(), [registerBanner]);

    return (
        <div
            ref={ref}
            className={styles.banner}
            data-test-id={dataTestId}
            data-size={size}
            data-drop-target={dropTarget}
        >
            <CardBannerContext.Provider value={bannerContextValue}>{children}</CardBannerContext.Provider>
            <div className={styles.bannerLayer}>
                <CardCheckbox />
                <div ref={setDescriptionSlot} className={styles.bannerDescriptionSlot} />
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
    /**
     * A color painted behind the image, for example the preview background color of a logo or icon.
     */
    backgroundColor?: string;
};

export const CardBannerImage = (
    {
        'data-test-id': dataTestId = 'fondue-card-banner-image',
        src,
        alt = '',
        fit = 'cover',
        padding = 'none',
        backgroundColor,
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
            style={backgroundColor ? { backgroundColor } : undefined}
        />
    );
};
CardBannerImage.displayName = 'Card.BannerImage';

export type CardBannerIconVariant = 'default' | 'primary' | 'warning' | 'error' | 'success' | 'overlay';

export type CardBannerIconProps = {
    'data-test-id'?: string;
    /**
     * The color variant of the icon. `overlay` centers a white icon with a shadow on top of a
     * `Card.BannerImage`, for example a play icon on a video preview.
     * @default 'default'
     */
    variant?: CardBannerIconVariant;
    /**
     * The icon. The card sizes it to 48px, so don't pass `size`. For a user-defined color, such as a folder
     * color, pass `color` to the icon.
     */
    children?: ReactNode;
};

export const CardBannerIcon = (
    { 'data-test-id': dataTestId = 'fondue-card-banner-icon', variant = 'default', children }: CardBannerIconProps,
    ref: ForwardedRef<HTMLDivElement>,
) => {
    return (
        <div
            ref={ref}
            className={styles.bannerIcon}
            data-test-id={dataTestId}
            data-variant={variant}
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
    const bannerContext = useCardBannerContext();
    const descriptionSlot = bannerContext?.descriptionSlot;
    const containerRef = useRef<HTMLDivElement | null>(null);
    const textRef = useRef<HTMLParagraphElement>(null);
    const hasContent = children !== null && children !== undefined && children !== false && children !== '';
    const registerBannerDescription = context?.registerBannerDescription;

    // A callback ref, because the container mounts one render after the description when it is portaled.
    const setContainer = useCallback(
        (node: HTMLDivElement | null) => {
            containerRef.current = node;
            syncRefs(containerRef, ref);
        },
        [ref],
    );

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
    }, [hasContent, descriptionSlot]);

    if (!hasContent) {
        return null;
    }

    const description = (
        <div
            ref={setContainer}
            className={styles.bannerDescription}
            data-test-id={dataTestId}
            aria-hidden={context?.hasOverlay ? true : undefined}
        >
            <p ref={textRef} id={context?.bannerDescriptionId} className={styles.bannerDescriptionText}>
                {children}
            </p>
        </div>
    );

    if (!bannerContext) {
        return description;
    }

    // Rendered in the banner's layer next to the checkbox, so the layout keeps the text below it.
    return descriptionSlot ? createPortal(description, descriptionSlot) : null;
};
CardBannerDescription.displayName = 'Card.BannerDescription';
