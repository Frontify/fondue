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

type CardRootInteractiveProps = {
    /**
     * Navigation URL. The overlay renders as an anchor (`<a>`),
     * enabling native link behavior (middle-click, right-click "Open in new tab", SEO).
     *
     * When the card is not selected, clicking the surface navigates.
     * When the card is selected and `onSelect` is provided, clicking the
     * surface fires `onSelect` instead (e.g. to deselect).
     */
    href: string;
    /**
     * The target attribute for the link overlay.
     * Use `target="_blank"` with `rel="noopener noreferrer"` for external links.
     *
     * @default '_self'
     */
    target?: string;
    /**
     * The rel attribute for the link overlay.
     */
    rel?: string;
    /**
     * Accessible label for the card's clickable overlay.
     */
    'aria-label'?: string;
    /**
     * ID of the element that describes the card (e.g. a subtitle element).
     */
    'aria-describedby'?: string;
    /**
     * Called when the user activates the card's link overlay, before navigation.
     * Fires for plain clicks, modifier clicks (cmd/ctrl/shift/middle), and keyboard activation.
     * Does not fire when the card is selected (the overlay becomes a button that calls `onSelect`).
     * Useful for analytics/tracking. Call `event.preventDefault()` to cancel navigation.
     */
    onNavigate?: MouseEventHandler<HTMLAnchorElement>;
    /**
     * Tab index of the card's overlay link or button, e.g. `-1` to take the card out of the tab order
     * when a parent widget, such as a grid, moves focus between cards itself.
     *
     * @default 0
     */
    tabIndex?: number;
    /**
     * Tab index of the card's selection checkbox. Only used when `onSelect` is provided.
     *
     * @default 0
     */
    checkboxTabIndex?: number;
};

type CardRootSelectionProps = {
    /**
     * Selection callback for the card's checkbox.
     * Also fires on the card surface when the card is selected.
     *
     * Works without `href`, for an item that can be selected but not opened: the card
     * shows the checkbox, and its surface does nothing until the card is selected.
     */
    onSelect: MouseEventHandler<HTMLElement>;
    /**
     * Whether the card is in a selected state.
     * @default false
     */
    selected?: boolean;
};

export type CardRootProps = CardRootBaseProps &
    (
        | (CardRootInteractiveProps & CardRootSelectionProps)
        | (CardRootInteractiveProps & {
              onSelect?: never;
              selected?: never;
              checkboxTabIndex?: never;
          })
        | (Pick<CardRootInteractiveProps, 'aria-label' | 'aria-describedby' | 'tabIndex' | 'checkboxTabIndex'> &
              CardRootSelectionProps & {
                  href?: never;
                  onNavigate?: never;
                  target?: never;
                  rel?: never;
              })
        | {
              href?: never;
              onNavigate?: never;
              onSelect?: never;
              selected?: never;
              target?: never;
              rel?: never;
              'aria-label'?: never;
              'aria-describedby'?: never;
              tabIndex?: never;
              checkboxTabIndex?: never;
          }
    );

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

    const showLinkOverlay = !!href && !(isSelectable && selected);
    const showButtonOverlay = isSelectable && selected;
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
        () => ({ titleId, bannerDescriptionId, hasOverlay, selection, registerBanner, registerBannerDescription }),
        [titleId, bannerDescriptionId, hasOverlay, selection, registerBanner, registerBannerDescription],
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
                        aria-pressed={selected}
                        onClick={onSelect}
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
