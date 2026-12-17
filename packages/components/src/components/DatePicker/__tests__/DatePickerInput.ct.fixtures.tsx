/* (c) Copyright Frontify Ltd., all rights reserved. */

import { DatePicker } from '../DatePicker';

const INPUT_TEST_ID = 'test-date-picker-input';
const ARIA_LABEL = 'Select date';

export const Default = () => <DatePicker.Input data-test-id={INPUT_TEST_ID} aria-label={ARIA_LABEL} />;

export const DisplayASingleDateAsFormattedText = () => (
    <DatePicker.Input
        data-test-id={INPUT_TEST_ID}
        aria-label={ARIA_LABEL}
        selected={{ year: 2025, month: 3, day: 15 }}
    />
);

export const DisplayADateRangeInTheSameMonth = () => (
    <DatePicker.Input
        data-test-id={INPUT_TEST_ID}
        aria-label={ARIA_LABEL}
        selected={{
            from: { year: 2025, month: 1, day: 10 },
            to: { year: 2025, month: 1, day: 20 },
        }}
    />
);

export const DisplayADateRangeSpanningDifferentMonths = () => (
    <DatePicker.Input
        data-test-id={INPUT_TEST_ID}
        aria-label={ARIA_LABEL}
        selected={{
            from: { year: 2025, month: 1, day: 10 },
            to: { year: 2025, month: 6, day: 15 },
        }}
    />
);

export const DisplayADateRangeSpanningDifferentYears = () => (
    <DatePicker.Input
        data-test-id={INPUT_TEST_ID}
        aria-label={ARIA_LABEL}
        selected={{
            from: { year: 2024, month: 12, day: 20 },
            to: { year: 2025, month: 1, day: 5 },
        }}
    />
);

export const CallOnClickWhenTheButtonIsClicked = ({ onClick }: { onClick: () => void }) => (
    <DatePicker.Input
        data-test-id={INPUT_TEST_ID}
        aria-label={ARIA_LABEL}
        selected={{ year: 2025, month: 1, day: 1 }}
        onClick={onClick}
    />
);

export const NotTriggerOnClickWhenTheInput = ({ onClick }: { onClick: () => void }) => (
    <DatePicker.Input
        data-test-id={INPUT_TEST_ID}
        aria-label={ARIA_LABEL}
        selected={{ year: 2025, month: 1, day: 1 }}
        onClick={onClick}
        disabled
    />
);

export const ClearButtonWhenOnClearIsProvided = () => (
    <DatePicker.Input
        data-test-id={INPUT_TEST_ID}
        aria-label={ARIA_LABEL}
        selected={{ year: 2025, month: 1, day: 1 }}
        onClear={() => {}}
    />
);

export const NotRenderTheClearButtonWhenOnClear = () => (
    <DatePicker.Input
        data-test-id={INPUT_TEST_ID}
        aria-label={ARIA_LABEL}
        selected={{ year: 2025, month: 1, day: 1 }}
    />
);

export const CallOnClearWhenTheClearButton = ({ onClear }: { onClear: () => void }) => (
    <DatePicker.Input
        data-test-id={INPUT_TEST_ID}
        aria-label={ARIA_LABEL}
        selected={{ year: 2025, month: 1, day: 1 }}
        onClear={onClear}
    />
);

export const ShowTheCaretInOpenState = () => (
    <DatePicker.Input data-test-id={INPUT_TEST_ID} aria-label={ARIA_LABEL} isOpen />
);

export const ShowTheCaretInClosedState = () => (
    <DatePicker.Input data-test-id={INPUT_TEST_ID} aria-label={ARIA_LABEL} isOpen={false} />
);

export const ShowACustomPlaceholderWhenNoDate = () => (
    <DatePicker.Input data-test-id={INPUT_TEST_ID} aria-label={ARIA_LABEL} placeholder="Select start date" />
);

export const ShowTheSelectedDateInsteadOfThePlaceholder = () => (
    <DatePicker.Input
        data-test-id={INPUT_TEST_ID}
        aria-label={ARIA_LABEL}
        placeholder="Select start date"
        selected={{ year: 2025, month: 3, day: 15 }}
    />
);
