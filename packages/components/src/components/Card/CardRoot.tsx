/* (c) Copyright Frontify Ltd., all rights reserved. */

import {
    Children,
    type ForwardedRef,
    isValidElement,
    type MouseEvent,
    type MouseEventHandler,
    type ReactNode,
    useCallback,
    useId,
    useMemo,
    useState,
} from 'react';

import { type CommonGlobalProps } from '#/helpers/aria';

import { useFondueRouter } from '../RouterProvider/RouterProvider';

import { ForwardedRefCardAction } from './CardAction';
import { CardCheckbox } from './CardCheckbox';
import { CardContext } from './CardContext';
import styles from './styles/card.module.scss';

export type CardActionsVisibility = 'always' | 'hover';

type CardRootBaseProps = CommonGlobalProps & {
    'data-test-id'?: string;
    /**
     * Additional class name(s) merged onto the card's root element. Useful for
     * layout hooks such as Tailwind's `group` (e.g. to drive `group-hover:`
     * styles on descendants). Merged after the internal styles.
     */
    className?: string;
    /**
     * When the `Card.Action` children are shown. `hover` hides them, without
     * keeping their space, until the card is hovered, has keyboard focus or has
     * an open menu, so the title can use the full width. On devices without
     * hover the actions stay visible.
     *
     * @default 'always'
     */
    actionsVisibility?: CardActionsVisibility;
    /**
     * Shows the whole card as a drop target, for example while assets are dragged over a folder. The card
     * takes the secondary container color, and the banner drops its background so its icon stands out.
     *
     * @default false
     */
    dropTarget?: boolean;
    /**
     * Called when the pointer enters the card.
     */
    onMouseEnter?: MouseEventHandler<HTMLDivElement>;
    /**
     * Called when the pointer leaves the card.
     */
    onMouseLeave?: MouseEventHandler<HTMLDivElement>;
    children?: ReactNode;
};

type CardRootSurfaceLabelProps = {
    /**
     * Accessible label for the card's surface.
     */
    'aria-label'?: string;
    /**
     * ID of the element that describes the card (e.g. a subtitle element).
     */
    'aria-describedby'?: string;
    /**
     * Tab index of the card's surface, e.g. `-1` to take the card out of the tab order
     * when a parent widget, such as a grid, moves focus between cards itself.
     *
     * @default 0
     */
    tabIndex?: number;
};

type CardRootLinkProps = CardRootSurfaceLabelProps & {
    /**
     * Navigation URL. The surface renders as an anchor (`<a>`),
     * enabling native link behavior (middle-click, right-click "Open in new tab", SEO).
     *
     * When the card is selected and `onSelect` is provided, clicking the
     * surface fires `onSelect` instead (e.g. to deselect).
     */
    href: string;
    /**
     * The target attribute for the link surface.
     * Use `target="_blank"` with `rel="noopener noreferrer"` for external links.
     *
     * @default '_self'
     */
    target?: string;
    /**
     * The rel attribute for the link surface.
     */
    rel?: string;
    /**
     * Called when the user activates the card's link surface, before navigation.
     * Fires for plain clicks, modifier clicks (cmd/ctrl/shift/middle), and keyboard activation.
     * Does not fire when the card is selected (the surface becomes a button that calls `onSelect`).
     * Useful for analytics/tracking. Call `event.preventDefault()` to cancel navigation.
     */
    onNavigate?: MouseEventHandler<HTMLAnchorElement>;
    onClick?: never;
};

type CardRootButtonProps = CardRootSurfaceLabelProps & {
    /**
     * Action of a card that does not navigate. The surface renders as a `<button>`.
     *
     * When the card is selected and `onSelect` is provided, clicking the
     * surface fires `onSelect` instead (e.g. to deselect).
     *
     * With `onSelect` the surface is a toggle button (`aria-pressed`), so `onClick`
     * should select the card.
     */
    onClick: MouseEventHandler<HTMLButtonElement>;
    href?: never;
    target?: never;
    rel?: never;
    onNavigate?: never;
};

type CardRootNoSurfaceProps = {
    href?: never;
    target?: never;
    rel?: never;
    onNavigate?: never;
    onClick?: never;
    'aria-label'?: never;
    'aria-describedby'?: never;
    tabIndex?: never;
};

type CardRootSelectableProps = {
    /**
     * Selection callback for the card's checkbox. The checkbox shows on every card that has
     * `onSelect`, with or without a surface.
     */
    onSelect: MouseEventHandler<HTMLElement>;
    /**
     * Whether the card is in a selected state.
     * @default false
     */
    selected?: boolean;
    /**
     * Tab index of the card's selection checkbox.
     *
     * @default 0
     */
    checkboxTabIndex?: number;
};

type CardRootNotSelectableProps = {
    onSelect?: never;
    selected?: never;
    checkboxTabIndex?: never;
};

export type CardRootProps = CardRootBaseProps &
    (CardRootLinkProps | CardRootButtonProps | CardRootNoSurfaceProps) &
    (CardRootSelectableProps | CardRootNotSelectableProps);

export const CardRoot = (
    {
        'data-test-id': dataTestId = 'fondue-card',
        'aria-label': ariaLabel,
        'aria-describedby': ariaDescribedby,
        className = '',
        actionsVisibility = 'always',
        dropTarget = false,
        lang,
        selected = false,
        href,
        target,
        rel,
        onNavigate,
        onClick,
        onSelect,
        tabIndex = 0,
        checkboxTabIndex,
        onMouseEnter,
        onMouseLeave,
        children,
    }: CardRootProps,
    ref: ForwardedRef<HTMLDivElement>,
) => {
    const { navigate, useHref: resolveHref } = useFondueRouter();
    const resolvedHref = href ? resolveHref(href) : '';

    const isSelectable = !!onSelect;
    const generatedTitleId = useId();
    const titleId = `${generatedTitleId}-title`;
    const bannerDescriptionId = `${generatedTitleId}-banner-description`;
    const [hasBannerDescription, setHasBannerDescription] = useState(false);
    const [hasBanner, setHasBanner] = useState(false);
    const [hasTitle, setHasTitle] = useState(false);

    const registerTitle = useCallback(() => {
        setHasTitle(true);
        return () => setHasTitle(false);
    }, []);

    const registerBanner = useCallback(() => {
        setHasBanner(true);
        return () => setHasBanner(false);
    }, []);

    const registerBannerDescription = useCallback(() => {
        setHasBannerDescription(true);
        return () => setHasBannerDescription(false);
    }, []);

    const handleLinkClick = useCallback(
        (event: MouseEvent<HTMLAnchorElement>) => {
            onNavigate?.(event);
            if (event.defaultPrevented) {
                return;
            }
            const useClientNavigation = !target || target === '_self';
            if (
                href &&
                useClientNavigation &&
                !event.metaKey &&
                !event.ctrlKey &&
                !event.shiftKey &&
                event.button === 0
            ) {
                event.preventDefault();
                navigate(href);
            }
        },
        [href, navigate, onNavigate, target],
    );

    const isSelectedSurface = isSelectable && selected;
    const showLinkOverlay = !!href && !isSelectedSurface;
    const showButtonOverlay = href ? isSelectedSurface : !!onClick;
    const hasOverlay = showLinkOverlay || showButtonOverlay;

    const labelledby = ariaLabel ? undefined : titleId;
    const describedby =
        [ariaDescribedby, hasBannerDescription ? bannerDescriptionId : undefined].filter(Boolean).join(' ') ||
        undefined;
    const selection = useMemo(
        () => (onSelect ? { selected, onSelect, tabIndex: checkboxTabIndex } : undefined),
        [selected, onSelect, checkboxTabIndex],
    );
    const contextValue = useMemo(
        () => ({
            titleId,
            bannerDescriptionId,
            hasOverlay,
            hasTitle,
            selection,
            registerTitle,
            registerBanner,
            registerBannerDescription,
        }),
        [
            titleId,
            bannerDescriptionId,
            hasOverlay,
            hasTitle,
            selection,
            registerTitle,
            registerBanner,
            registerBannerDescription,
        ],
    );

    const { actions, otherChildren } = useMemo(() => {
        const actions: ReactNode[] = [];
        const otherChildren: ReactNode[] = [];

        Children.forEach(children, (child) => {
            if (isValidElement(child) && child.type === ForwardedRefCardAction) {
                actions.push(child);
            } else {
                otherChildren.push(child);
            }
        });

        return { actions, otherChildren };
    }, [children]);

    return (
        <div
            ref={ref}
            className={[styles.root, className].filter(Boolean).join(' ')}
            data-test-id={dataTestId}
            lang={lang}
            data-interactive={hasOverlay}
            data-selectable={isSelectable}
            data-selected={isSelectable && selected}
            data-actions-visibility={actionsVisibility}
            data-drop-target={dropTarget}
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
        >
            <CardContext.Provider value={contextValue}>
                {showLinkOverlay && (
                    <a
                        className={styles.overlay}
                        href={resolvedHref}
                        target={target}
                        rel={rel}
                        tabIndex={tabIndex}
                        onClick={handleLinkClick}
                        aria-label={ariaLabel}
                        aria-labelledby={labelledby}
                        aria-describedby={describedby}
                        aria-current={selected ? 'true' : undefined}
                    />
                )}
                {showButtonOverlay && (
                    <button
                        className={styles.overlay}
                        type="button"
                        tabIndex={tabIndex}
                        aria-label={ariaLabel}
                        aria-labelledby={labelledby}
                        aria-describedby={describedby}
                        aria-pressed={isSelectable ? selected : undefined}
                        onClick={isSelectedSurface ? onSelect : onClick}
                    />
                )}
                {hasBanner ? null : <CardCheckbox />}
                {otherChildren}
                {actions.length > 0 && (
                    <div className={styles.actions} data-test-id="fondue-card-actions">
                        {actions}
                    </div>
                )}
            </CardContext.Provider>
        </div>
    );
};
CardRoot.displayName = 'Card.Root';
