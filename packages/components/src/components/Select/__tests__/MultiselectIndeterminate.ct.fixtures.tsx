/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Select } from '#/components/Select';

import { SelectMultiple } from '../SelectMultiple';

const SELECT_TEST_ID = 'test-multiselect';
const SELECTED_ITEM_TEST_ID = 'test-item-selected';
const PARTIAL_ITEM_TEST_ID = 'test-item-partial';
const PLAIN_ITEM_TEST_ID = 'test-item-plain';

export const DashOnAPartiallyAppliedItem = () => (
    <SelectMultiple
        aria-label="test"
        data-test-id={SELECT_TEST_ID}
        value={['selected']}
        indeterminateValues={['partial']}
    >
        <Select.Slot name="menu">
            <Select.Item data-test-id={SELECTED_ITEM_TEST_ID} value="selected">
                Selected item
            </Select.Item>
            <Select.Item data-test-id={PARTIAL_ITEM_TEST_ID} value="partial">
                Partial item
            </Select.Item>
            <Select.Item data-test-id={PLAIN_ITEM_TEST_ID} value="plain">
                Plain item
            </Select.Item>
        </Select.Slot>
    </SelectMultiple>
);

export const SwapTheDashForACheckmark = ({
    onSelectChange,
}: {
    onSelectChange: (selectedValues: string[] | null) => void;
}) => (
    <SelectMultiple
        onSelect={onSelectChange}
        aria-label="test"
        data-test-id={SELECT_TEST_ID}
        defaultValue={[]}
        indeterminateValues={['partial', 'other-partial']}
    >
        <Select.Slot name="menu">
            <Select.Item data-test-id={PARTIAL_ITEM_TEST_ID} value="partial">
                Partial item
            </Select.Item>
            <Select.Item data-test-id={PLAIN_ITEM_TEST_ID} value="other-partial">
                Other partial item
            </Select.Item>
        </Select.Slot>
    </SelectMultiple>
);

export const MixedCountBadgeNextToTheSelectionBadges = () => (
    <SelectMultiple
        aria-label="test"
        data-test-id={SELECT_TEST_ID}
        value={['selected']}
        indeterminateValues={['partial', 'other-partial']}
    >
        <Select.Slot name="menu">
            <Select.Item value="selected">Selected item</Select.Item>
            <Select.Item value="partial">Partial item</Select.Item>
            <Select.Item value="other-partial">Other partial item</Select.Item>
        </Select.Slot>
    </SelectMultiple>
);

export const KeepTheMixedBadgeInsideTheField = () => (
    <div style={{ width: 300 }}>
        <SelectMultiple
            aria-label="test"
            data-test-id={SELECT_TEST_ID}
            value={['first', 'second', 'third']}
            indeterminateValues={['partial']}
        >
            <Select.Slot name="menu">
                <Select.Item value="first">A long first value</Select.Item>
                <Select.Item value="second">A long second value</Select.Item>
                <Select.Item value="third">A long third value</Select.Item>
                <Select.Item value="partial">Partial item</Select.Item>
            </Select.Slot>
        </SelectMultiple>
    </div>
);

export const ReplaceTheNBadgeWithACount = () => (
    <div style={{ width: 150 }}>
        <SelectMultiple aria-label="test" data-test-id={SELECT_TEST_ID} value={['first', 'second', 'third']}>
            <Select.Slot name="menu">
                <Select.Item value="first">A long first value</Select.Item>
                <Select.Item value="second">A long second value</Select.Item>
                <Select.Item value="third">A long third value</Select.Item>
            </Select.Slot>
        </SelectMultiple>
    </div>
);

export const ShowBothCountsOnceNoSelectionBadgeFits = () => (
    <div style={{ width: 200 }}>
        <SelectMultiple
            aria-label="test"
            data-test-id={SELECT_TEST_ID}
            value={['first', 'second', 'third']}
            indeterminateValues={['partial']}
        >
            <Select.Slot name="menu">
                <Select.Item value="first">A long first value</Select.Item>
                <Select.Item value="second">A long second value</Select.Item>
                <Select.Item value="third">A long third value</Select.Item>
                <Select.Item value="partial">Partial item</Select.Item>
            </Select.Slot>
        </SelectMultiple>
    </div>
);

export const CollapseEverythingIntoASingleMixedBadge = () => (
    <div style={{ width: 110 }}>
        <SelectMultiple
            aria-label="test"
            data-test-id={SELECT_TEST_ID}
            value={['first', 'second', 'third']}
            indeterminateValues={['partial']}
        >
            <Select.Slot name="menu">
                <Select.Item value="first">A long first value</Select.Item>
                <Select.Item value="second">A long second value</Select.Item>
                <Select.Item value="third">A long third value</Select.Item>
                <Select.Item value="partial">Partial item</Select.Item>
            </Select.Slot>
        </SelectMultiple>
    </div>
);
