/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconCaretDown } from '@frontify/fondue-icons';
import * as RadixPopover from '@radix-ui/react-popover';
import { useSelect } from 'downshift';
import { forwardRef, useCallback, useMemo, useRef, useState, type ForwardedRef, type ReactNode } from 'react';

import { mergeAriaIds, type CommonAriaProps } from '#/helpers/aria';

import { useBadgeItems } from '../hooks/useBadgeItems';
import { useFocusRing } from '../hooks/useFocusRing';
import { useSelectData } from '../hooks/useSelectData';
import { useSelectionDescription } from '../hooks/useSelectionDescription';
import styles from '../styles/select.module.scss';
import { getIndeterminateItemValues } from '../utils';

import { ClearButton } from './ClearButton';
import { CollapsibleBadges } from './CollapsibleBadges';
import { SelectMenu, type SelectMenuViewportCollisionPadding } from './SelectMenu';
import { StatusIcons } from './StatusIcons';

export type SelectSize = 'small' | 'medium';

export type SelectSharedProps = {
    /**
     * Children of the Select component. This can contain the `Select.Slot` components for the label, decorators, clear action and menu
     */
    children?: ReactNode;
    /**
     * The placeholder in the select component
     */
    placeholder?: string;
    /**
     * Status of the text input
     * @default "neutral"
     */
    status?: 'neutral' | 'success' | 'error';
    /**
     * Disables the select component
     */
    disabled?: boolean;
    /**
     * The alignment of the menu
     * @default "start"
     */
    alignMenu?: 'start' | 'center' | 'end';
    /**
     * Defines the preferred side of the select. It will not be respected if there are collisions with the viewport
     * @default "bottom"
     */
    side?: 'left' | 'right' | 'bottom' | 'top';
    /**
     * The data test id of the select component
     */
    'data-test-id'?: string;
    /**
     * Id of the select component
     */
    id?: string;
    /**
     * The value of the select is shown as plain text (from the label prop) when set to true
     * Items child components are used if set to false
     * @default true
     */
    showStringValue?: boolean;
    /**
     * Define the minimum distance between the select menu and the viewport edge
     * @default 'compact'
     */
    viewportCollisionPadding?: SelectMenuViewportCollisionPadding;
    /**
     * Event handler called when the escape key is pressed
     */
    onEscapeKeyDown?: (event: KeyboardEvent) => void;
    /**
     * Event handler called when the menu opens or closes.
     * Useful for multiple selects to act once the user has finished selecting, e.g. to persist the selection when the menu closes.
     */
    onOpenChange?: (open: boolean) => void;
} & CommonAriaProps;

type SelectBaseProps = SelectSharedProps & {
    /**
     * The currently selected item values
     */
    selectedItemValues: string[];
    /**
     * @internal
     * Item values that are only partially applied. Only supplied by the multiple variant.
     */
    indeterminateValues?: string[];
    /**
     * Callback fired when an item is selected or deselected
     */
    onItemSelect: (value?: string) => void;
    /**
     * Callback fired when the selection is cleared
     */
    onClear: () => void;
    /**
     * Whether the select allows multiple selections
     */
    multiple: boolean;
    /**
     * Height and spacing of the trigger.
     */
    size: SelectSize;
};

const SelectBaseInput = (
    {
        children,
        selectedItemValues,
        indeterminateValues,
        onItemSelect,
        onClear,
        placeholder = '',
        status = 'neutral',
        disabled,
        alignMenu = 'start',
        side = 'bottom',
        id,
        showStringValue = true,
        'data-test-id': dataTestId = 'fondue-select',
        viewportCollisionPadding = 'compact',
        onEscapeKeyDown,
        onOpenChange,
        multiple,
        size,
        ...props
    }: SelectBaseProps,
    forwardedRef: ForwardedRef<HTMLDivElement>,
): ReactNode => {
    const internalRef = useRef<HTMLDivElement | null>(null);
    const triggerRef = useCallback(
        (node: HTMLDivElement | null): void => {
            internalRef.current = node;
            if (typeof forwardedRef === 'function') {
                forwardedRef(node);
            } else if (forwardedRef) {
                forwardedRef.current = node;
            }
        },
        [forwardedRef],
    );
    const { inputSlots, menuSlots, items, clearButton, getItemByValue } = useSelectData(children);
    const { onMouseDown, onFocus, onBlur } = useFocusRing();
    const indeterminateItemValues = getIndeterminateItemValues(indeterminateValues, selectedItemValues);
    const hasIndeterminateValues = indeterminateItemValues.length > 0;
    const { selectionDescriptionId, selectionDescription } = useSelectionDescription(
        multiple,
        selectedItemValues,
        getItemByValue,
        indeterminateItemValues.length,
    );
    const badgeItems = useBadgeItems(selectedItemValues, getItemByValue);

    const [hasInteractedSinceOpening, setHasInteractedSinceOpening] = useState(false);

    const getDisplayedValue = useCallback(
        (itemValue?: string): ReactNode => {
            const selectedItem = getItemByValue(itemValue);
            if (selectedItem) {
                return !showStringValue && selectedItem?.children ? selectedItem.children : selectedItem?.label;
            }
            return undefined;
        },
        [getItemByValue, showStringValue],
    );

    let defaultHighlightedIndex: number | undefined;
    const selectedIndex = items.findIndex((item) => item.value === selectedItemValues[0]);
    if (!multiple && selectedIndex !== -1) {
        defaultHighlightedIndex = selectedIndex;
    }

    const { getToggleButtonProps, getMenuProps, getItemProps, reset, isOpen, highlightedIndex } = useSelect<{
        value: string;
        label: string;
        children?: ReactNode;
    }>({
        items,
        selectedItem: null,
        defaultHighlightedIndex,
        toggleButtonId: id,
        labelId: 'aria-labelledby' in props ? props['aria-labelledby'] : undefined,
        onIsOpenChange: ({ isOpen }) => {
            setHasInteractedSinceOpening(false);
            onOpenChange?.(isOpen);
        },
        onHighlightedIndexChange: () => {
            setHasInteractedSinceOpening(true);
        },
        onSelectedItemChange: ({ selectedItem, type }) => {
            // A blur on the option already chosen is no pick
            if (type === useSelect.stateChangeTypes.ToggleButtonBlur && selectedItem?.value === selectedItemValues[0]) {
                return;
            }

            onItemSelect(selectedItem?.value);
        },
        itemToString: (item) => (item ? item.label : ''),
        stateReducer: (state, actionAndChanges) => {
            const { changes, type } = actionAndChanges;

            if (!multiple) {
                // A closed list highlights nothing, so a later blur cannot commit a stale option
                if (changes.isOpen) {
                    return changes;
                }

                return { ...changes, highlightedIndex: -1 };
            }

            switch (type) {
                case useSelect.stateChangeTypes.ToggleButtonKeyDownEnter:
                case useSelect.stateChangeTypes.ToggleButtonKeyDownSpaceButton:
                case useSelect.stateChangeTypes.ItemClick:
                    return {
                        ...changes,
                        isOpen: true,
                        highlightedIndex: state.highlightedIndex,
                    };
                case useSelect.stateChangeTypes.ToggleButtonBlur:
                    return {
                        ...changes,
                        selectedItem: state.selectedItem,
                    };
            }

            return changes;
        },
    });

    const hasError = status === 'error';

    const handleClear = (): void => {
        onClear();
        reset();
    };

    const singleSelectValue = useMemo(
        // oxlint-disable-next-line typescript/prefer-nullish-coalescing -- an empty label shows the placeholder
        (): ReactNode => getDisplayedValue(selectedItemValues[0]) || placeholder,
        [getDisplayedValue, selectedItemValues, placeholder],
    );

    return (
        <RadixPopover.Root open={isOpen}>
            <RadixPopover.Anchor asChild onMouseDown={onMouseDown} onFocus={onFocus} onBlur={onBlur}>
                <div
                    ref={triggerRef}
                    className={styles.root}
                    data-status={hasError ? 'error' : status}
                    data-size={size}
                    data-disabled={disabled}
                    data-empty={selectedItemValues.length === 0 && !hasIndeterminateValues}
                    data-test-id={dataTestId}
                    {...(disabled
                        ? {}
                        : getToggleButtonProps({
                              'aria-label': 'aria-label' in props ? props['aria-label'] : undefined,
                              'aria-describedby': mergeAriaIds(
                                  selectionDescription && selectionDescriptionId,
                                  props['aria-describedby'],
                              ),
                              'aria-invalid': hasError || undefined,
                              ref: triggerRef,
                              onKeyDown: (event) => {
                                  if (event.metaKey || event.ctrlKey) {
                                      Object.assign(event.nativeEvent, { preventDownshiftDefault: true });
                                  }
                              },
                          }))}
                >
                    {selectionDescription ? (
                        <span id={selectionDescriptionId} className={styles.srOnly}>
                            {selectionDescription}
                        </span>
                    ) : null}
                    {multiple ? (
                        <div className={styles.selectedValue}>
                            <CollapsibleBadges
                                items={badgeItems}
                                placeholder={placeholder}
                                disabled={disabled}
                                indeterminateCount={indeterminateItemValues.length}
                                onDismiss={(value) => {
                                    onItemSelect(value);
                                    internalRef.current?.focus();
                                }}
                                selectedCount={selectedItemValues.length}
                            />
                        </div>
                    ) : (
                        <span className={styles.selectedValue}>{singleSelectValue}</span>
                    )}
                    {inputSlots}
                    {clearButton && (selectedItemValues.length > 0 || hasIndeterminateValues) && !disabled ? (
                        <ClearButton onClear={handleClear}>{clearButton}</ClearButton>
                    ) : null}
                    <div className={styles.icons}>
                        <IconCaretDown size={16} className={styles.caret} />
                        <StatusIcons status={status} hasError={hasError} dataTestId={dataTestId} />
                    </div>
                </div>
            </RadixPopover.Anchor>

            <SelectMenu
                align={alignMenu}
                side={side}
                highlightedIndex={highlightedIndex}
                getMenuProps={getMenuProps}
                getItemProps={getItemProps}
                selectedItemValues={selectedItemValues}
                indeterminateItemValues={indeterminateItemValues}
                hasInteractedSinceOpening={hasInteractedSinceOpening}
                viewportCollisionPadding={viewportCollisionPadding}
                onEscapeKeyDown={onEscapeKeyDown}
                aria-label={props['aria-label']}
            >
                {menuSlots}
            </SelectMenu>
        </RadixPopover.Root>
    );
};
SelectBaseInput.displayName = 'SelectBase';

export const SelectBase = forwardRef<HTMLDivElement, SelectBaseProps>(SelectBaseInput);
