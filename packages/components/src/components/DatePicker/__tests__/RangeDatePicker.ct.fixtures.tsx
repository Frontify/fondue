/* (c) Copyright Frontify Ltd., all rights reserved. */

import { DatePicker } from '../DatePicker';

const RANGE_TEST_ID = 'test-range-date-picker';
const RANGE_SELECTION = {
    from: { year: 2025, month: 3, day: 5 },
    to: { year: 2025, month: 3, day: 15 },
};

export const Default = () => <DatePicker.Range data-test-id={RANGE_TEST_ID} />;

export const CalendarGrid = () => <DatePicker.Range data-test-id={RANGE_TEST_ID} selected={RANGE_SELECTION} />;

export const CallOnChangeOnEachClickWhenEditing = ({ onChange }: { onChange: (...args: unknown[]) => void }) => (
    <DatePicker.Range data-test-id={RANGE_TEST_ID} selected={RANGE_SELECTION} onChange={onChange} />
);

export const DisableTheNextMonthButtonAtMaxMonth = () => (
    <DatePicker.Range
        data-test-id={RANGE_TEST_ID}
        selected={RANGE_SELECTION}
        maxMonth={{ year: 2025, month: 3, day: 15 }}
    />
);

export const KeepTheNextMonthButtonEnabledBeforeMax = () => (
    <DatePicker.Range
        data-test-id={RANGE_TEST_ID}
        selected={RANGE_SELECTION}
        maxMonth={{ year: 2025, month: 4, day: 15 }}
    />
);

export const DisableThePreviousMonthButtonAtMinMonth = () => (
    <DatePicker.Range
        data-test-id={RANGE_TEST_ID}
        selected={RANGE_SELECTION}
        minMonth={{ year: 2025, month: 3, day: 1 }}
    />
);
