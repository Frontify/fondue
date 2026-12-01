/* (c) Copyright Frontify Ltd., all rights reserved. */

import { forwardRef, type ForwardedRef } from 'react';

import { ComboboxBase, type ComboboxSharedProps } from './components/ComboboxBase';
import { type SelectSize } from './components/SelectBase';
import { useSingleSelect } from './hooks/useSingleSelect';

export type ComboboxSingleProps = ComboboxSharedProps & {
    /**
     * The active value in the combobox component. This is used to control the combobox externally
     */
    value?: string | null;
    /**
     * Callback function that is called when an item is selected.
     * Receives the selected item's value, or `null` when the selection is cleared (e.g. via `<Select.Slot name="clear" />`).
     */
    onSelect?: (selectedValue: string | null) => void;
    /**
     * The default value of the combobox component. Used for uncontrolled usages
     */
    defaultValue?: string;
    /**
     * Height and spacing of the trigger. Use small next to small buttons, for example in toolbars.
     * @default 'medium'
     */
    size?: SelectSize;
};

const ComboboxSingleInput = (
    { value, onSelect, defaultValue, size = 'medium', ...rest }: ComboboxSingleProps,
    ref: ForwardedRef<HTMLDivElement>,
) => {
    const { selectedItemValues, selectItem, clear } = useSingleSelect(onSelect, value, defaultValue);

    return (
        <ComboboxBase
            ref={ref}
            multiple={false}
            selectedItemValues={selectedItemValues}
            onItemSelect={selectItem}
            onClear={clear}
            size={size}
            {...rest}
        />
    );
};

export const ComboboxSingle = forwardRef<HTMLDivElement, ComboboxSingleProps>(ComboboxSingleInput);
ComboboxSingle.displayName = 'Select.Combobox';
