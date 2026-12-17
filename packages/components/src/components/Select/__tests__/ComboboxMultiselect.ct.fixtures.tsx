/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Select } from '#/components/Select';

import { ComboboxMultiple } from '../ComboboxMultiple';

const SELECT_TEST_ID = 'test-combobox-multiselect';
const ITEM_TEST_ID1 = 'test-item1';
const ITEM_TEST_ID2 = 'test-item2';
const ITEM_TEXT1 = 'sample text1';
const ITEM_TEXT2 = 'sample text2';

export const SelectAnItemWithEmptyStringValue = ({
    onSelectChange,
}: {
    onSelectChange: (selectedValues: string[] | null) => void;
}) => (
    <ComboboxMultiple
        onSelect={onSelectChange}
        aria-label="test"
        data-test-id={SELECT_TEST_ID}
        placeholder="Choose items"
    >
        <Select.Slot name="menu">
            <Select.Item data-test-id={ITEM_TEST_ID1} value="">
                {ITEM_TEXT1}
            </Select.Item>
            <Select.Item data-test-id={ITEM_TEST_ID2} value="test2">
                {ITEM_TEXT2}
            </Select.Item>
        </Select.Slot>
    </ComboboxMultiple>
);

export const DeselectAnItemWithEmptyStringValue = ({
    onSelectChange,
}: {
    onSelectChange: (selectedValues: string[] | null) => void;
}) => (
    <ComboboxMultiple onSelect={onSelectChange} aria-label="test" data-test-id={SELECT_TEST_ID} defaultValue={['']}>
        <Select.Slot name="menu">
            <Select.Item data-test-id={ITEM_TEST_ID1} value="">
                {ITEM_TEXT1}
            </Select.Item>
            <Select.Item data-test-id={ITEM_TEST_ID2} value="test2">
                {ITEM_TEXT2}
            </Select.Item>
        </Select.Slot>
    </ComboboxMultiple>
);
