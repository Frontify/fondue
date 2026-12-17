/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Switch } from '../Switch';

const ARIA_LABEL = 'Toggle airplane mode';
const SWITCH_TEST_ID = 'switch';

export const ToggleSwitchState = ({ onChange }: { onChange: (checked: boolean) => void }) => (
    <Switch aria-label={ARIA_LABEL} onChange={onChange} defaultValue={false} data-test-id={SWITCH_TEST_ID} />
);

export const HandleControlledComponentBehavior = ({
    checked,
    onChange,
}: {
    checked: boolean;
    onChange: (checked: boolean) => void;
}) => <Switch aria-label={ARIA_LABEL} value={checked} onChange={onChange} data-test-id={SWITCH_TEST_ID} />;

export const ApplySizeDataAttributes = ({ step = 0 }: { step?: number }) => {
    if (step === 1) {
        return <Switch aria-label={ARIA_LABEL} size="large" data-test-id={SWITCH_TEST_ID} />;
    }
    if (step === 2) {
        return <Switch aria-label={ARIA_LABEL} size="small" data-test-id={SWITCH_TEST_ID} />;
    }

    return <Switch aria-label={ARIA_LABEL} data-test-id={SWITCH_TEST_ID} />;
};

export const UpdateValueWhenUserFocusesAndPressesEnter = ({ onChange }: { onChange: (checked: boolean) => void }) => (
    <Switch aria-label={ARIA_LABEL} onChange={onChange} data-test-id={SWITCH_TEST_ID} />
);

export const RespectTheDisabledState = () => <Switch aria-label={ARIA_LABEL} disabled data-test-id={SWITCH_TEST_ID} />;

export const PreventFormSubmissionIfSwitchIsRequired = ({ onSubmit }: { onSubmit: (...args: unknown[]) => void }) => (
    <form onSubmit={onSubmit}>
        <Switch aria-label={ARIA_LABEL} name="consent" data-test-id="consent-switch" required />
        <br />
        <button data-test-id="submit-button" type="submit">
            Submit
        </button>
    </form>
);
