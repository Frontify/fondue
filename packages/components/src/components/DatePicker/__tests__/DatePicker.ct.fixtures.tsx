/* (c) Copyright Frontify Ltd., all rights reserved. */

import { DatePicker } from '../DatePicker';

const DATE_PICKER_TEST_ID = 'test-date-picker';

export const Default = () => <DatePicker data-test-id={DATE_PICKER_TEST_ID} />;

export const CalendarGrid = () => (
    <DatePicker data-test-id={DATE_PICKER_TEST_ID} selected={{ year: 2025, month: 3, day: 15 }} />
);

export const CallOnChangeWhenADayIsClicked = ({ onChange }: { onChange: (...args: unknown[]) => void }) => (
    <DatePicker data-test-id={DATE_PICKER_TEST_ID} selected={{ year: 2025, month: 3, day: 15 }} onChange={onChange} />
);

export const DisableDatesBeforeAGivenDatePickerDate = () => (
    <DatePicker
        data-test-id={DATE_PICKER_TEST_ID}
        selected={{ year: 2025, month: 3, day: 15 }}
        disabledDates={[{ before: { year: 2025, month: 3, day: 10 } }]}
    />
);

export const DisableDatesAfterAGivenDatePickerDate = () => (
    <DatePicker
        data-test-id={DATE_PICKER_TEST_ID}
        selected={{ year: 2025, month: 3, day: 15 }}
        disabledDates={[{ after: { year: 2025, month: 3, day: 20 } }]}
    />
);
