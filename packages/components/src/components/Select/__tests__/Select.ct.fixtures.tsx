/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconIcon } from '@frontify/fondue-icons';

import { Button } from '#/components/Button/Button';
import { Select } from '#/components/Select';

const SELECT_TEST_ID = 'test-select';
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
const BUTTON_TEST_ID = 'test-button';
const FRUIT_ITEMS = (
    <Select.Slot name="menu">
        <Select.Item value="apple">Apple</Select.Item>
        <Select.Item value="banana">Banana</Select.Item>
        <Select.Item value="cherry">Cherry</Select.Item>
    </Select.Slot>
);

export const Placeholder = () => (
    <Select aria-label="test" data-test-id={SELECT_TEST_ID} placeholder={PLACEHOLDER_TEXT}>
        <Select.Slot name="menu">
            <Select.Item value="test1">{ITEM_TEXT1}</Select.Item>
        </Select.Slot>
    </Select>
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
    <Select aria-label="test" data-test-id={SELECT_TEST_ID} placeholder={PLACEHOLDER_TEXT}>
        <Select.Slot name="menu">
            <Select.Item data-test-id={ITEM_TEST_ID1} value="test1">
                {ITEM_TEXT1}
            </Select.Item>
            <Select.Item data-test-id={ITEM_TEST_ID2} value="test2">
                {ITEM_TEXT2}
            </Select.Item>
        </Select.Slot>
    </Select>
);

export const SelectItemInList = ({ onSelectChange }: { onSelectChange: (selectedValue: string | null) => void }) => (
    <Select onSelect={onSelectChange} aria-label="test" data-test-id={SELECT_TEST_ID} placeholder={PLACEHOLDER_TEXT}>
        <Select.Slot name="menu">
            <Select.Item data-test-id={ITEM_TEST_ID1} value="test1">
                {ITEM_TEXT1}
            </Select.Item>
            <Select.Item data-test-id={ITEM_TEST_ID2} value="test2">
                {ITEM_TEXT2}
            </Select.Item>
        </Select.Slot>
    </Select>
);

export const SelectItemInGroupInList = ({
    onSelectChange,
}: {
    onSelectChange: (selectedValue: string | null) => void;
}) => (
    <Select onSelect={onSelectChange} aria-label="test" data-test-id={SELECT_TEST_ID} placeholder={PLACEHOLDER_TEXT}>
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
    </Select>
);

export const NameAGroupAfterItsHeading = () => (
    <Select aria-label="test" data-test-id={SELECT_TEST_ID} placeholder={PLACEHOLDER_TEXT}>
        <Select.Slot name="menu">
            <Select.Group groupId="group1" heading="Africa">
                <Select.Item value="test1">{ITEM_TEXT1}</Select.Item>
            </Select.Group>
            <Select.Group groupId="group2" heading="Europe">
                <Select.Item value="test2">{ITEM_TEXT2}</Select.Item>
            </Select.Group>
        </Select.Slot>
    </Select>
);

export const KeepAGroupWithoutHeadingUnnamed = () => (
    <Select aria-label="test" data-test-id={SELECT_TEST_ID} placeholder={PLACEHOLDER_TEXT}>
        <Select.Slot name="menu">
            <Select.Group data-test-id={GROUP_TEST_ID} groupId="group1">
                <Select.Item value="test1">{ITEM_TEXT1}</Select.Item>
            </Select.Group>
        </Select.Slot>
    </Select>
);

export const SelectCustomItemInList = ({
    onSelectChange,
}: {
    onSelectChange: (selectedValue: string | null) => void;
}) => (
    <Select onSelect={onSelectChange} aria-label="test" data-test-id={SELECT_TEST_ID} placeholder={PLACEHOLDER_TEXT}>
        <Select.Slot name="menu">
            <Select.Item data-test-id={ITEM_TEST_ID1} label={ITEM_LABEL1} value="test1">
                <IconIcon />
            </Select.Item>
            <Select.Item data-test-id={ITEM_TEST_ID2} label={ITEM_LABEL2} value="test2">
                <IconIcon />
            </Select.Item>
        </Select.Slot>
    </Select>
);

export const NotOpenMenuWhenDisabled = () => (
    <Select disabled aria-label="test" data-test-id={SELECT_TEST_ID} placeholder={PLACEHOLDER_TEXT}>
        <Select.Slot name="menu">
            <Select.Item data-test-id={ITEM_TEST_ID1} value="test1">
                {ITEM_TEXT1}
            </Select.Item>
            <Select.Item data-test-id={ITEM_TEST_ID2} value="test2">
                {ITEM_TEXT2}
            </Select.Item>
        </Select.Slot>
    </Select>
);

export const AllowToClear = ({ onSelectChange }: { onSelectChange: (selectedValue: string | null) => void }) => (
    <Select onSelect={onSelectChange} data-test-id={SELECT_TEST_ID} aria-label="test" placeholder={PLACEHOLDER_TEXT}>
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
    </Select>
);

export const LeftSlot = () => (
    <Select aria-label="test" data-test-id={SELECT_TEST_ID} placeholder={PLACEHOLDER_TEXT}>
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
    </Select>
);

export const RightSlot = () => (
    <Select aria-label="test" data-test-id={SELECT_TEST_ID} placeholder={PLACEHOLDER_TEXT}>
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
    </Select>
);

export const CustomClearSlot = () => (
    <Select aria-label="test" data-test-id={SELECT_TEST_ID} placeholder={PLACEHOLDER_TEXT} defaultValue="test1">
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
    </Select>
);

export const HaveMaxHeightEqualToAvailableSpace = () => (
    <Select aria-label="test" data-test-id={SELECT_TEST_ID} placeholder={PLACEHOLDER_TEXT}>
        <Select.Slot name="menu">
            <Select.Item value="test1">{ITEM_TEXT1}</Select.Item>
            <Select.Item value="test2">{ITEM_TEXT2}</Select.Item>
            <Select.Item value="test1">{ITEM_TEXT1}</Select.Item>
            <Select.Item value="test2">{ITEM_TEXT2}</Select.Item>
            <Select.Item value="test1">{ITEM_TEXT1}</Select.Item>
            <Select.Item value="test2">{ITEM_TEXT2}</Select.Item>
            <Select.Item value="test1">{ITEM_TEXT1}</Select.Item>
            <Select.Item value="test2">{ITEM_TEXT2}</Select.Item>
            <Select.Item value="test1">{ITEM_TEXT1}</Select.Item>
            <Select.Item value="test2">{ITEM_TEXT2}</Select.Item>
        </Select.Slot>
    </Select>
);

export const SelectAnItemWithEmptyStringValue = ({
    onSelectChange,
}: {
    onSelectChange: (selectedValue: string | null) => void;
}) => (
    <Select onSelect={onSelectChange} aria-label="test" data-test-id={SELECT_TEST_ID} placeholder={PLACEHOLDER_TEXT}>
        <Select.Slot name="menu">
            <Select.Item data-test-id={ITEM_TEST_ID1} value="">
                {ITEM_TEXT1}
            </Select.Item>
            <Select.Item data-test-id={ITEM_TEST_ID2} value="test2">
                {ITEM_TEXT2}
            </Select.Item>
        </Select.Slot>
    </Select>
);

export const HandleStateWithDefaultValueSetToFirst = ({
    onSelect,
}: {
    onSelect: (selectedValue: string | null) => void;
}) => (
    <Select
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
    </Select>
);

export const HighlightTheSelectedItemOnKeyboardOpen = () => (
    <Select aria-label="Fruit" data-test-id={SELECT_TEST_ID} value="banana">
        {FRUIT_ITEMS}
    </Select>
);

export const NameTheListboxFromAriaLabel = () => (
    <Select aria-label="Fruit" data-test-id={SELECT_TEST_ID}>
        {FRUIT_ITEMS}
    </Select>
);

export const NameTheListboxFromAriaLabelledby = () => (
    <>
        <span id="fruit-label">Fruit label</span>
        <Select aria-labelledby="fruit-label" data-test-id={SELECT_TEST_ID}>
            {FRUIT_ITEMS}
        </Select>
    </>
);

export const CallOnSelectWhenTheSelectedItem = ({
    onSelectChange,
}: {
    onSelectChange: (selectedValue: string | null) => void;
}) => (
    <Select aria-label="Fruit" data-test-id={SELECT_TEST_ID} value="banana" onSelect={onSelectChange}>
        {FRUIT_ITEMS}
    </Select>
);

export const NotPickThePreviousItemAgainAfterChoosing = ({
    onSelectChange,
}: {
    onSelectChange: (selectedValue: string | null) => void;
}) => (
    <Select aria-label="Fruit" data-test-id={SELECT_TEST_ID} defaultValue="apple" onSelect={onSelectChange}>
        {FRUIT_ITEMS}
    </Select>
);

export const SmallSelectMatchesTheSmallButtonHeight = () => (
    <>
        <Select size="small" aria-label="Small select" data-test-id={SELECT_TEST_ID}>
            {FRUIT_ITEMS}
        </Select>
        <Button size="small" data-test-id={BUTTON_TEST_ID}>
            Small button
        </Button>
    </>
);

export const MediumSelectMatchesTheMediumButtonHeight = () => (
    <>
        <Select aria-label="Medium select" data-test-id={SELECT_TEST_ID}>
            {FRUIT_ITEMS}
        </Select>
        <Button size="medium" data-test-id={BUTTON_TEST_ID}>
            Medium button
        </Button>
    </>
);

export const SmallComboboxMatchesTheSmallButtonHeight = () => (
    <>
        <Select.Combobox size="small" aria-label="Small combobox" data-test-id={SELECT_TEST_ID}>
            <Select.Item value="apple">Apple</Select.Item>
        </Select.Combobox>
        <Button size="small" data-test-id={BUTTON_TEST_ID}>
            Small button
        </Button>
    </>
);
