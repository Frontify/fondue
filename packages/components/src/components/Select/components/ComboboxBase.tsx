/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconCaretDown } from '@frontify/fondue-icons';
import * as RadixPopover from '@radix-ui/react-popover';
import { useCombobox, useMultipleSelection } from 'downshift';
import {
    forwardRef,
    useCallback,
    useMemo,
    useRef,
    useState,
    type FocusEvent,
    type ForwardedRef,
    type ReactNode,
} from 'react';

import { LoadingCircle } from '#/components/LoadingCircle/LoadingCircle.tsx';
import { mergeAriaIds, type CommonAriaProps, type CommonGlobalProps } from '#/helpers/aria';
import { useTranslation } from '#/hooks/useTranslation';

import { useBadgeItems } from '../hooks/useBadgeItems';
import { useFocusRing } from '../hooks/useFocusRing';
import { useSelectData, type AsyncItemsFetcher } from '../hooks/useSelectData';
import { useSelectionDescription } from '../hooks/useSelectionDescription';
import styles from '../styles/select.module.scss';
import { getIndeterminateItemValues } from '../utils';

import { ClearButton } from './ClearButton';
import { CollapsibleBadges } from './CollapsibleBadges';
import { type SelectSize } from './SelectBase';
import { SelectMenu, type SelectMenuViewportCollisionPadding } from './SelectMenu';
import { ForwardedRefSelectSlot } from './SelectSlot';
import { StatusIcons } from './StatusIcons';

type SelectItem = {
    value: string;
    label: string;
    children?: ReactNode;
};

export type ComboboxSharedProps = {
    /**
     * Children of the Combobox component. This can contain the `Select.Slot` components for the label, decorators, clear action and menu
     */
    children?: ReactNode;
    /**
     * The placeholder in the combobox component
     */
    placeholder?: string;
    /**
     * Status of the text input
     * @default "neutral"
     */
    status?: 'neutral' | 'success' | 'error';
    /**
     * Disables the combobox component
     */
    disabled?: boolean;
    /**
     * The alignment of the menu
     * @default "start"
     */
    alignMenu?: 'start' | 'center' | 'end';
    /**
     * Defines the preferred side of the combobox. It will not be respected if there are collisions with the viewport
     * @default "bottom"
     */
    side?: 'left' | 'right' | 'bottom' | 'top';
    /**
     * Id of the combobox component
     */
    id?: string;
    /**
     * The data test id of the combobox component
     */
    'data-test-id'?: string;
    /**
     * Define the minimum distance between the select menu and the viewport edge
     * @default 'compact'
     */
    viewportCollisionPadding?: SelectMenuViewportCollisionPadding;
    /**
     * Function to fetch items asynchronously
     */
    getAsyncItems?: AsyncItemsFetcher;
    /**
     * Event handler called when the escape key is pressed
     */
    onEscapeKeyDown?: (event: KeyboardEvent) => void;
    /**
     * Event handler called when the menu opens or closes.
     * Useful for multiple selects to act once the user has finished selecting, e.g. to persist the selection when the menu closes.
     */
    onOpenChange?: (open: boolean) => void;
} & CommonAriaProps &
    CommonGlobalProps;

type ComboboxBaseProps = ComboboxSharedProps & {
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
     * Whether the combobox allows multiple selections
     */
    multiple: boolean;
    /**
     * Height and spacing of the trigger.
     */
    size: SelectSize;
};

const ComboboxBaseInput = (
    {
        children,
        selectedItemValues,
        indeterminateValues,
        onItemSelect,
        onClear,
        placeholder = '',
        status = 'neutral',
        disabled,
        'data-test-id': dataTestId = 'fondue-select-combobox',
        alignMenu = 'start',
        side = 'bottom',
        id,
        viewportCollisionPadding = 'compact',
        getAsyncItems,
        onEscapeKeyDown,
        onOpenChange,
        multiple,
        size,
        lang,
        ...props
    }: ComboboxBaseProps,
    forwardedRef: ForwardedRef<HTMLDivElement>,
): ReactNode => {
    const inputRef = useRef<HTMLInputElement | null>(null);
    const inputCallbackRef = useCallback((node: HTMLInputElement | null): void => {
        inputRef.current = node;
    }, []);
    const { t } = useTranslation();
    const { inputSlots, menuSlots, items, filterText, clearButton, getItemByValue, setFilterText, asyncItemStatus } =
        useSelectData(children, getAsyncItems);
    const { wasClickedRef, onMouseDown, onFocus, onBlur } = useFocusRing();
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

    const selectedItems = useMemo((): SelectItem[] => {
        return selectedItemValues
            .map((value) => getItemByValue(value))
            .filter((item): item is SelectItem => item !== undefined && 'value' in item && 'label' in item);
    }, [selectedItemValues, getItemByValue]);

    const multipleSelectionResult = useMultipleSelection<SelectItem>(
        multiple
            ? {
                  selectedItems,
                  onStateChange({ selectedItems: newSelectedItems, type }) {
                      if (type === useMultipleSelection.stateChangeTypes.SelectedItemKeyDownBackspace) {
                          const removedItem = selectedItems.find((item) => !newSelectedItems?.includes(item));
                          if (removedItem) {
                              onItemSelect(removedItem.value);
                          }
                      }
                  },
              }
            : { selectedItems: [] },
    );
    const removeSelectedItem = multiple ? multipleSelectionResult.removeSelectedItem : (): void => {};

    const {
        getInputProps,
        getToggleButtonProps,
        getMenuProps,
        getItemProps,
        reset,
        selectedItem,
        isOpen,
        highlightedIndex,
        inputValue,
    } = useCombobox<SelectItem>({
        items,
        selectedItem: multiple ? null : getItemByValue(selectedItemValues[0]),
        defaultHighlightedIndex: 0,
        toggleButtonId: id,
        // Only set labelId if aria-labelledby is explicitly provided, otherwise downshift generates an orphan ID
        ...('aria-labelledby' in props && props['aria-labelledby'] ? { labelId: props['aria-labelledby'] } : {}),
        onSelectedItemChange: ({ selectedItem }) => {
            if (selectedItem) {
                onItemSelect(selectedItem.value);
            }
            if (multiple) {
                setFilterText('');
            }
        },
        onInputValueChange: ({ inputValue }) => {
            setFilterText(inputValue);
        },
        onIsOpenChange: ({ isOpen }) => {
            setHasInteractedSinceOpening(false);
            setFilterText('');
            onOpenChange?.(isOpen);
        },
        onHighlightedIndexChange: () => {
            setHasInteractedSinceOpening(true);
        },
        itemToString: (item) => (item ? item.label : ''),
        stateReducer: (state, actionAndChanges) => {
            const { changes, type } = actionAndChanges;
            if (multiple) {
                switch (type) {
                    case useCombobox.stateChangeTypes.InputKeyDownEnter:
                    case useCombobox.stateChangeTypes.ItemClick:
                        return {
                            ...changes,
                            isOpen: true,
                            highlightedIndex: state.highlightedIndex,
                            inputValue: '',
                        };
                    case useCombobox.stateChangeTypes.InputBlur:
                        // Select item on blur (Tab key) but clear the input
                        return {
                            ...changes,
                            inputValue: '',
                        };
                }
            } else {
                // For single select, handle re-selection of the same item
                // onSelectedItemChange doesn't fire when selecting the same item, so we call onItemSelect here
                switch (type) {
                    case useCombobox.stateChangeTypes.InputKeyDownEnter:
                    case useCombobox.stateChangeTypes.ItemClick:
                        if (
                            changes.selectedItem &&
                            state.selectedItem &&
                            changes.selectedItem.value === state.selectedItem.value
                        ) {
                            onItemSelect(changes.selectedItem.value);
                        }
                        break;
                }
            }
            return changes;
        },
    });

    const valueInvalid = useMemo(() => {
        if (multiple) {
            return false;
        }
        if (getAsyncItems || inputValue.trim() === '') {
            return false;
        }
        return !items.some((item) => item.label.toLowerCase().includes(inputValue.toLowerCase()));
    }, [inputValue, items, getAsyncItems, multiple]);

    const hasStatusError = status === 'error';
    const hasError = valueInvalid || !!asyncItemStatus.error || hasStatusError;

    const handleDismissBadge = (value: string, preventFocusRing: boolean): void => {
        const item = getItemByValue(value);
        if (item) {
            removeSelectedItem(item);
            onItemSelect(value);
            if (inputRef.current) {
                inputRef.current.focus();
                if (preventFocusRing) {
                    inputRef.current.dataset.showFocusRing = 'false';
                }
            }
        }
    };

    const handleClear = (): void => {
        onClear();
        reset();
    };

    const handleBlur = (blurEvent: FocusEvent<HTMLInputElement, Element>): void => {
        onBlur(blurEvent);

        if (!multiple) {
            const selectedItemLabel = selectedItem?.label ?? '';
            const isOutdated = selectedItemLabel.toLocaleLowerCase() !== inputValue.toLocaleLowerCase();

            if (isOutdated) {
                reset();
            }
        }

        if (getInputProps().onBlur) {
            getInputProps().onBlur?.(blurEvent);
        }
    };

    return (
        <RadixPopover.Root open={isOpen}>
            <RadixPopover.Anchor asChild>
                <div
                    ref={forwardedRef}
                    className={styles.root}
                    data-status={hasError ? 'error' : status}
                    data-size={size}
                    data-disabled={disabled}
                    data-empty={selectedItemValues.length === 0 && !hasIndeterminateValues}
                >
                    {multiple ? (
                        <>
                            {/* Hidden description for screen readers - announced on focus */}
                            <span id={selectionDescriptionId} className={styles.srOnly}>
                                {selectionDescription}
                            </span>
                            <CollapsibleBadges
                                items={badgeItems}
                                onDismiss={handleDismissBadge}
                                disabled={disabled}
                                selectedCount={selectedItemValues.length}
                                indeterminateCount={indeterminateItemValues.length}
                            >
                                <input
                                    {...getInputProps({
                                        ref: inputCallbackRef,
                                        onKeyDown: (event) => {
                                            if (event.metaKey || event.ctrlKey) {
                                                Object.assign(event.nativeEvent, { preventDownshiftDefault: true });
                                            }
                                        },
                                        'aria-label': 'aria-label' in props ? props['aria-label'] : undefined,
                                        // Remove auto-generated aria-labelledby if not explicitly provided
                                        'aria-labelledby':
                                            'aria-labelledby' in props && props['aria-labelledby']
                                                ? props['aria-labelledby']
                                                : undefined,
                                        'aria-describedby': mergeAriaIds(
                                            selectionDescription && selectionDescriptionId,
                                            props['aria-describedby'],
                                        ),
                                        'aria-invalid': hasStatusError || undefined,
                                    })}
                                    data-test-id={dataTestId}
                                    lang={lang}
                                    placeholder={
                                        selectedItemValues.length === 0 && !hasIndeterminateValues ? placeholder : ''
                                    }
                                    className={styles.multiSelectInput}
                                    disabled={disabled}
                                    onMouseDown={onMouseDown}
                                    onFocus={onFocus}
                                    onBlur={handleBlur}
                                />
                            </CollapsibleBadges>
                        </>
                    ) : (
                        <input
                            {...getInputProps({
                                onKeyDown: (event: React.KeyboardEvent) => {
                                    if (event.metaKey || event.ctrlKey) {
                                        Object.assign(event.nativeEvent, { preventDownshiftDefault: true });
                                    }
                                },
                                'aria-label': 'aria-label' in props ? props['aria-label'] : undefined,
                                // Remove auto-generated aria-labelledby if not explicitly provided
                                'aria-labelledby':
                                    'aria-labelledby' in props && props['aria-labelledby']
                                        ? props['aria-labelledby']
                                        : undefined,
                                'aria-describedby': props['aria-describedby'],
                                'aria-invalid': hasStatusError || undefined,
                            })}
                            data-test-id={dataTestId}
                            lang={lang}
                            placeholder={placeholder}
                            className={styles.input}
                            disabled={disabled}
                            onMouseDown={onMouseDown}
                            onFocus={onFocus}
                            onBlur={handleBlur}
                        />
                    )}
                    {inputSlots}
                    {clearButton ? <ClearButton onClear={handleClear}>{clearButton}</ClearButton> : null}
                    {asyncItemStatus.isLoading && isOpen ? (
                        <ForwardedRefSelectSlot name="right" data-test-id={`${dataTestId}-right-slot`}>
                            <LoadingCircle size="x-small" data-test-id={`${dataTestId}-loading-circle`} />
                        </ForwardedRefSelectSlot>
                    ) : null}
                    <div className={styles.icons}>
                        <button
                            aria-label={t('Select_toggleMenu')}
                            {...getToggleButtonProps()}
                            type="button"
                            disabled={disabled}
                            onMouseDown={() => {
                                wasClickedRef.current = true;
                            }}
                        >
                            <IconCaretDown size={16} className={styles.caret} />
                        </button>
                        <StatusIcons status={status} hasError={hasError} dataTestId={dataTestId} />
                    </div>
                </div>
            </RadixPopover.Anchor>

            <SelectMenu
                align={alignMenu}
                side={side}
                highlightedIndex={highlightedIndex}
                filterText={filterText}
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
ComboboxBaseInput.displayName = 'ComboboxBase';

export const ComboboxBase = forwardRef<HTMLDivElement, ComboboxBaseProps>(ComboboxBaseInput);
