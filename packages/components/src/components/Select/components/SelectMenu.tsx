/* (c) Copyright Frontify Ltd., all rights reserved. */

import * as RadixPopover from '@radix-ui/react-popover';
import { Slot as RadixSlot } from '@radix-ui/react-slot';
import { type UseComboboxPropGetters, type UseSelectPropGetters } from 'downshift';
import { isValidElement, type ForwardedRef, type MouseEvent, type ReactElement, type ReactNode } from 'react';

import { ThemeProvider, useFondueTheme } from '#/components/ThemeProvider/ThemeProvider';
import { type CommonAriaProps } from '#/helpers/aria';

import styles from '../styles/select.module.scss';
import { getSelectOptionValue, recursiveMap } from '../utils';

import { type SelectItemProps } from './SelectItem';

export type SelectMenuViewportCollisionPadding = 'compact' | 'spacious';

export type SelectMenuProps = {
    /**
     * @internal
     * The index of the highlighted item in the menu.
     */
    highlightedIndex: number;
    /**
     * @internal
     * Callback function to retrieve the props for a menu element.
     */
    getMenuProps: UseSelectPropGetters<unknown>['getMenuProps'] | UseComboboxPropGetters<unknown>['getMenuProps'];
    /**
     * @internal
     * Callback function to retrieve the props for a item element.
     */
    getItemProps: UseSelectPropGetters<unknown>['getItemProps'] | UseComboboxPropGetters<unknown>['getItemProps'];
    /**
     * @internal
     * The children of the menu component. This can contain multiple `Select.Item` or `Select.Group` components.
     */
    children: ReactNode;
    /**
     * @internal
     * The filter text shown in the combobox input element.
     */
    filterText?: string;
    /**
     * @internal
     * The alignment of the menu.
     */
    align: 'start' | 'center' | 'end';
    /**
     * @internal
     * Defines the preferred side of the select. It will not be respected if there are collisions with the viewport.
     * @default "bottom"
     */
    side: 'left' | 'right' | 'bottom' | 'top';
    /**
     * @internal
     * The type of the menu.
     */
    selectedItemValues?: string[];
    /**
     * @internal
     * Item values that are only partially applied. Rendered with a dash instead of a checkmark.
     */
    indeterminateItemValues?: string[];
    /**
     * @internal
     * A boolean to indicate if highlighted item was changed since opening the menu.
     * This is used to determine the style of the selected/highlighted item.
     */
    hasInteractedSinceOpening?: boolean;
    /**
     * Define the minimum distance between the select menu and the viewport edge
     * @default 'compact'
     */
    viewportCollisionPadding?: SelectMenuViewportCollisionPadding;
    /**
     * @internal
     * Event handler called when the escape key is pressed.
     */
    onEscapeKeyDown?: (event: KeyboardEvent) => void;
    /**
     * @internal
     * The list's accessible name, the trigger's own `aria-label`. Without it downshift labels the list by a label element only a labelled Select renders.
     */
    'aria-label'?: CommonAriaProps['aria-label'];
};

export const SelectMenu = ({
    highlightedIndex,
    getMenuProps,
    getItemProps,
    children,
    filterText,
    align,
    side,
    selectedItemValues,
    indeterminateItemValues,
    hasInteractedSinceOpening,
    viewportCollisionPadding = 'compact',
    onEscapeKeyDown,
    'aria-label': ariaLabel,
}: SelectMenuProps) => {
    const hasIndeterminateValues = (indeterminateItemValues?.length ?? 0) > 0;

    const handleOnOpenAutoFocus = (event: Event) => {
        event.preventDefault();
    };

    const VIEWPORT_COLLISION_PADDING_MAP: Record<SelectMenuViewportCollisionPadding, number> = {
        compact: 8,
        spacious: 24,
    };

    const { dir } = useFondueTheme();

    const getAdjustedSide = (side: 'left' | 'right' | 'bottom' | 'top') => {
        if (dir === 'ltr') {
            return side;
        }

        if (side === 'left') {
            return 'right';
        }
        if (side === 'right') {
            return 'left';
        }

        return side;
    };

    return (
        <RadixPopover.Portal>
            <ThemeProvider>
                <RadixPopover.Content
                    // The listbox is the popup the trigger controls, so the wrapper is no dialog
                    role={undefined}
                    dir={dir}
                    align={align}
                    side={getAdjustedSide(side)}
                    collisionPadding={VIEWPORT_COLLISION_PADDING_MAP[viewportCollisionPadding] + 8}
                    onOpenAutoFocus={handleOnOpenAutoFocus}
                    onEscapeKeyDown={onEscapeKeyDown}
                    className={styles.portal}
                >
                    <ul
                        className={styles.menu}
                        // oxlint-disable-next-line no-warning-comments -- still unresolved, keep the marker searchable
                        // TODO: fix this accessibility issue
                        // We are mounting/unmounting the menu on open/close
                        // We should instead toggle its visibility for accessibility reasons
                        // https://github.com/downshift-js/downshift?tab=readme-ov-file#getmenuprops
                        {...getMenuProps({ 'aria-label': ariaLabel }, { suppressRefError: true })}
                        data-has-interacted={hasInteractedSinceOpening ? 'true' : 'false'}
                        data-test-id="fondue-select-menu"
                    >
                        {
                            recursiveMap(
                                children,
                                (child, index) => {
                                    const isValid = <TProps,>(
                                        child: ReactNode,
                                    ): child is ReactElement<TProps> & { ref: ForwardedRef<HTMLElement> } =>
                                        // @ts-expect-error - We are explicitly checking for ref
                                        isValidElement<TProps>(child) && child.ref !== undefined;

                                    if (isValid<SelectItemProps>(child)) {
                                        const optionData = getSelectOptionValue(child.props);
                                        const itemProps = getItemProps({
                                            item: optionData,
                                            index,
                                            ...(child.ref ? { ref: child.ref } : {}),
                                        });

                                        const isSelected = selectedItemValues?.includes(optionData.value);
                                        const isIndeterminate =
                                            !isSelected && Boolean(indeterminateItemValues?.includes(optionData.value));
                                        // `aria-selected` has no mixed value, so the tri-state
                                        // `aria-checked` carries it. Set on every option once any is
                                        // partial: an absent `aria-checked` would read as "not
                                        // checkable" rather than "unchecked".
                                        let ariaChecked: boolean | 'mixed' | undefined;
                                        if (hasIndeterminateValues) {
                                            ariaChecked = isIndeterminate ? 'mixed' : Boolean(isSelected);
                                        }

                                        return (
                                            <RadixSlot
                                                className={styles.item}
                                                data-highlighted={highlightedIndex === index}
                                                data-selected={isSelected}
                                                data-indeterminate={isIndeterminate}
                                                key={child.props.value}
                                                // Workaround for the issue where the onClick event is not fired on touch devices because of portal usage
                                                onTouchStart={(event) => {
                                                    if (itemProps.onClick) {
                                                        itemProps.onClick(event as unknown as MouseEvent<HTMLElement>);
                                                    }
                                                }}
                                                {...itemProps}
                                                aria-selected={isSelected}
                                                aria-checked={ariaChecked}
                                            >
                                                {child}
                                            </RadixSlot>
                                        );
                                    }
                                },
                                filterText,
                            ).parsedChildren
                        }
                    </ul>
                </RadixPopover.Content>
            </ThemeProvider>
        </RadixPopover.Portal>
    );
};
SelectMenu.displayName = 'SelectMenu';
