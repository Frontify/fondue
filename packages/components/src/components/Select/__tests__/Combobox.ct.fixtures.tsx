/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconIcon } from '@frontify/fondue-icons';

import { Select } from '#/components/Select';
import { MockComboboxWithAsyncFetcher } from '#/components/Select/__tests__/MockComboboxWithAsyncFetcher.tsx';

const SELECT_TEST_ID = 'test-combobox';
const GROUP_TEST_ID = 'test-group';
const ITEM_TEST_ID1 = 'test-item1';
const ITEM_TEST_ID2 = 'test-item2';
const SLOT_LEFT_TEST_ID = 'test-slot-left';
const SLOT_RIGHT_TEST_ID = 'test-slot-right';
const SLOT_CLEAR_TEST_ID = 'test-slot-clear';
const PLACEHOLDER_TEXT = 'sample placeholder1';
const ITEM_LABEL1 = 'test1';
const ITEM_TEXT1 = 'sample text1';
const ITEM_LABEL2 = 'test2';
const ITEM_TEXT2 = 'sample text2';

export const Placeholder = () => (
    <Select.Combobox aria-label="test" data-test-id={SELECT_TEST_ID} placeholder={PLACEHOLDER_TEXT}>
        <Select.Slot name="menu">
            <Select.Item value="test1">{ITEM_TEXT1}</Select.Item>
        </Select.Slot>
    </Select.Combobox>
);

export const SuccessStatus = () => (
    <Select aria-label="test" data-test-id={SELECT_TEST_ID} status="success">
        <Select.Slot name="menu">
            <Select.Item value="test1">{ITEM_TEXT1}</Select.Item>
        </Select.Slot>
    </Select>
);

export const ErrorStatus = () => (
    <Select aria-label="test" data-test-id={SELECT_TEST_ID} status="error">
        <Select.Slot name="menu">
            <Select.Item value="test1">{ITEM_TEXT1}</Select.Item>
        </Select.Slot>
    </Select>
);

export const OpenMenuAndShowItem = () => (
    <Select.Combobox aria-label="test" data-test-id={SELECT_TEST_ID} placeholder={PLACEHOLDER_TEXT}>
        <Select.Slot name="menu">
            <Select.Item data-test-id={ITEM_TEST_ID1} value="test1">
                {ITEM_TEXT1}
            </Select.Item>
            <Select.Item data-test-id={ITEM_TEST_ID2} value="test2">
                {ITEM_TEXT2}
            </Select.Item>
        </Select.Slot>
    </Select.Combobox>
);

export const SelectItemInList = ({ onSelectChange }: { onSelectChange: (selectedValue: string | null) => void }) => (
    <Select.Combobox
        onSelect={onSelectChange}
        aria-label="test"
        data-test-id={SELECT_TEST_ID}
        placeholder={PLACEHOLDER_TEXT}
    >
        <Select.Slot name="menu">
            <Select.Item data-test-id={ITEM_TEST_ID1} value="test1">
                {ITEM_TEXT1}
            </Select.Item>
            <Select.Item data-test-id={ITEM_TEST_ID2} value="test2">
                {ITEM_TEXT2}
            </Select.Item>
        </Select.Slot>
    </Select.Combobox>
);

export const SelectItemInGroupInList = ({
    onSelectChange,
}: {
    onSelectChange: (selectedValue: string | null) => void;
}) => (
    <Select.Combobox
        onSelect={onSelectChange}
        aria-label="test"
        data-test-id={SELECT_TEST_ID}
        placeholder={PLACEHOLDER_TEXT}
    >
        <Select.Slot name="menu">
            <Select.Item data-test-id={ITEM_TEST_ID1} value="test1">
                {ITEM_TEXT1}
            </Select.Item>
            <Select.Group data-test-id={GROUP_TEST_ID} groupId="group1">
                <Select.Item data-test-id={ITEM_TEST_ID2} value="test2">
                    {ITEM_TEXT2}
                </Select.Item>
            </Select.Group>
        </Select.Slot>
    </Select.Combobox>
);

export const SelectCustomItemInList = ({
    onSelectChange,
}: {
    onSelectChange: (selectedValue: string | null) => void;
}) => (
    <Select.Combobox
        onSelect={onSelectChange}
        aria-label="test"
        data-test-id={SELECT_TEST_ID}
        placeholder={PLACEHOLDER_TEXT}
    >
        <Select.Slot name="menu">
            <Select.Item data-test-id={ITEM_TEST_ID1} label={ITEM_LABEL1} value="test1">
                <IconIcon />
            </Select.Item>
            <Select.Item data-test-id={ITEM_TEST_ID2} label={ITEM_LABEL2} value="test2">
                <IconIcon />
            </Select.Item>
        </Select.Slot>
    </Select.Combobox>
);

export const NotOpenMenuWhenDisabled = () => (
    <Select.Combobox disabled aria-label="test" data-test-id={SELECT_TEST_ID} placeholder={PLACEHOLDER_TEXT}>
        <Select.Slot name="menu">
            <Select.Item data-test-id={ITEM_TEST_ID1} value="test1">
                {ITEM_TEXT1}
            </Select.Item>
            <Select.Item data-test-id={ITEM_TEST_ID2} value="test2">
                {ITEM_TEXT2}
            </Select.Item>
        </Select.Slot>
    </Select.Combobox>
);

export const AllowToClear = ({ onSelectChange }: { onSelectChange: (selectedValue: string | null) => void }) => (
    <Select.Combobox
        onSelect={onSelectChange}
        data-test-id={SELECT_TEST_ID}
        aria-label="test"
        placeholder={PLACEHOLDER_TEXT}
    >
        <Select.Slot name="left">
            <div data-test-id={SLOT_LEFT_TEST_ID}>Left Slot</div>
        </Select.Slot>
        <Select.Slot data-test-id={SLOT_CLEAR_TEST_ID} name="clear" />
        <Select.Slot name="menu">
            <Select.Item data-test-id={ITEM_TEST_ID1} value="test1">
                {ITEM_TEXT1}
            </Select.Item>
            <Select.Item data-test-id={ITEM_TEST_ID2} value="test2">
                {ITEM_TEXT2}
            </Select.Item>
        </Select.Slot>
    </Select.Combobox>
);

export const LeftSlot = () => (
    <Select.Combobox aria-label="test" data-test-id={SELECT_TEST_ID} placeholder={PLACEHOLDER_TEXT}>
        <Select.Slot data-test-id={SLOT_LEFT_TEST_ID} name="left">
            <div>Left Slot</div>
        </Select.Slot>
        <Select.Slot name="menu">
            <Select.Item data-test-id={ITEM_TEST_ID1} value="test1">
                {ITEM_TEXT1}
            </Select.Item>
            <Select.Item data-test-id={ITEM_TEST_ID2} value="test2">
                {ITEM_TEXT2}
            </Select.Item>
        </Select.Slot>
    </Select.Combobox>
);

export const RightSlot = () => (
    <Select.Combobox aria-label="test" data-test-id={SELECT_TEST_ID} placeholder={PLACEHOLDER_TEXT}>
        <Select.Slot data-test-id={SLOT_RIGHT_TEST_ID} name="right">
            <div>Right Slot</div>
        </Select.Slot>
        <Select.Slot name="menu">
            <Select.Item data-test-id={ITEM_TEST_ID1} value="test1">
                {ITEM_TEXT1}
            </Select.Item>
            <Select.Item data-test-id={ITEM_TEST_ID2} value="test2">
                {ITEM_TEXT2}
            </Select.Item>
        </Select.Slot>
    </Select.Combobox>
);

export const CustomClearSlot = () => (
    <Select.Combobox aria-label="test" data-test-id={SELECT_TEST_ID} placeholder={PLACEHOLDER_TEXT}>
        <Select.Slot data-test-id={SLOT_CLEAR_TEST_ID} name="clear">
            <div>Clear Slot</div>
        </Select.Slot>
        <Select.Slot name="menu">
            <Select.Item data-test-id={ITEM_TEST_ID1} value="test1">
                {ITEM_TEXT1}
            </Select.Item>
            <Select.Item data-test-id={ITEM_TEST_ID2} value="test2">
                {ITEM_TEXT2}
            </Select.Item>
        </Select.Slot>
    </Select.Combobox>
);

export const ShowTheOtherOptionsWhenOpeningTheMenu = ({
    onSelectChange,
}: {
    onSelectChange: (selectedValue: string | null) => void;
}) => (
    <Select.Combobox
        onSelect={onSelectChange}
        aria-label="test"
        data-test-id={SELECT_TEST_ID}
        placeholder={PLACEHOLDER_TEXT}
        defaultValue={ITEM_LABEL1}
    >
        <Select.Item data-test-id={ITEM_TEST_ID1} value={ITEM_LABEL1}>
            {ITEM_TEXT1}
        </Select.Item>
        <Select.Item data-test-id={ITEM_TEST_ID2} value={ITEM_LABEL2}>
            {ITEM_TEXT2}
        </Select.Item>
    </Select.Combobox>
);

export const DisplayLoadingCircleWhenTypingAndHideLoading = () => {
    const items = [
        { value: 'test1', label: 'test1', content: <span data-test-id={'test1'}>{'TEST1'}</span> },
        { value: 'test2', label: 'test2', content: <span data-test-id={'test2'}>{'TEST2'}</span> },
    ];
    return (
        <MockComboboxWithAsyncFetcher
            aria-label="test"
            data-test-id={SELECT_TEST_ID}
            placeholder={PLACEHOLDER_TEXT}
            asyncItems={items}
        />
    );
};

export const DisplayErrorWhenGetAsyncItemsFails = () => {
    const items = [
        { value: 'test1', label: 'test1', content: <span data-test-id={'test1'}>{'TEST1'}</span> },
        { value: 'test2', label: 'test2', content: <span data-test-id={'test2'}>{'TEST2'}</span> },
    ];
    return (
        <MockComboboxWithAsyncFetcher
            aria-label="test"
            data-test-id={SELECT_TEST_ID}
            placeholder={PLACEHOLDER_TEXT}
            asyncItems={items}
            shouldReject
        />
    );
};

export const SelectAnItemWithEmptyStringValue = ({
    onSelectChange,
}: {
    onSelectChange: (selectedValue: string | null) => void;
}) => (
    <Select.Combobox
        onSelect={onSelectChange}
        aria-label="test"
        data-test-id={SELECT_TEST_ID}
        placeholder={PLACEHOLDER_TEXT}
    >
        <Select.Slot name="menu">
            <Select.Item data-test-id={ITEM_TEST_ID1} value="">
                {ITEM_TEXT1}
            </Select.Item>
            <Select.Item data-test-id={ITEM_TEST_ID2} value="test2">
                {ITEM_TEXT2}
            </Select.Item>
        </Select.Slot>
    </Select.Combobox>
);

export const NotDisplayErrorWhenAsyncItemsIsEmpty = () => (
    <MockComboboxWithAsyncFetcher
        aria-label="test"
        data-test-id={SELECT_TEST_ID}
        placeholder={PLACEHOLDER_TEXT}
        asyncItems={[]}
    />
);

export const HandleStateWithDefaultValueSetToFirst = ({
    onSelect,
}: {
    onSelect: (selectedValue: string | null) => void;
}) => (
    <Select.Combobox
        value="test1"
        onSelect={onSelect}
        aria-label="test"
        data-test-id={SELECT_TEST_ID}
        placeholder={PLACEHOLDER_TEXT}
    >
        <Select.Slot name="menu">
            <Select.Item data-test-id={ITEM_TEST_ID1} value="test1">
                {ITEM_TEXT1}
            </Select.Item>
            <Select.Item data-test-id={ITEM_TEST_ID2} value="test2">
                {ITEM_TEXT2}
            </Select.Item>
        </Select.Slot>
    </Select.Combobox>
);

export const LangOnTheComboboxInput = () => (
    <Select.Combobox data-test-id={SELECT_TEST_ID} aria-label="Fruits" lang="fr-CH">
        <Select.Slot name="menu">
            <Select.Item value={ITEM_LABEL1}>{ITEM_TEXT1}</Select.Item>
        </Select.Slot>
    </Select.Combobox>
);
