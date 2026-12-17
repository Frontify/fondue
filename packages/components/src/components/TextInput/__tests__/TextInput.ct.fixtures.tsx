/* (c) Copyright Frontify Ltd., all rights reserved. */

import { TextInput } from '../TextInput';

const TEXT_INPUT_TEXT = 'sample text input';
const TEXT_INPUT_TEST_ID = 'fondue-text-input';

export const CorrectValue = () => <TextInput value={TEXT_INPUT_TEXT} data-test-id={TEXT_INPUT_TEST_ID} />;

export const CorrectPlaceholder = () => <TextInput placeholder={TEXT_INPUT_TEXT} data-test-id={TEXT_INPUT_TEST_ID} />;

export const NeutralStatusByDefault = () => <TextInput data-test-id={TEXT_INPUT_TEST_ID} />;

export const SuccessStatus = () => <TextInput status="success" data-test-id={TEXT_INPUT_TEST_ID} />;

export const LoadingStatus = () => <TextInput status="loading" data-test-id={TEXT_INPUT_TEST_ID} />;

export const ErrorStatus = () => <TextInput status="error" data-test-id={TEXT_INPUT_TEST_ID} />;

export const KeepTheIconAtFullSize = ({ status }: { status: 'error' | 'success' }) => (
    <div style={{ width: 170 }}>
        <TextInput status={status} value={TEXT_INPUT_TEXT} data-test-id={TEXT_INPUT_TEST_ID}>
            <TextInput.Slot name="left">
                <span style={{ width: 16 }} />
            </TextInput.Slot>
            <TextInput.Slot name="right">
                <span style={{ width: 24 }} />
            </TextInput.Slot>
        </TextInput>
    </div>
);

export const EmitsOnChangeEvent = ({ onChange }: { onChange: (...args: unknown[]) => void }) => (
    <TextInput onChange={onChange} data-test-id={TEXT_INPUT_TEST_ID} />
);

export const EmitsTheFocusAndBlurEvents = ({
    onFocus,
    onBlur,
}: {
    onFocus: (...args: unknown[]) => void;
    onBlur: (...args: unknown[]) => void;
}) => <TextInput onFocus={onFocus} onBlur={onBlur} data-test-id={TEXT_INPUT_TEST_ID} />;

export const DisabledState = () => <TextInput disabled data-test-id={TEXT_INPUT_TEST_ID} />;

export const ReadOnlyState = () => <TextInput readOnly data-test-id={TEXT_INPUT_TEST_ID} />;

export const BothSlotsSide = () => (
    <TextInput.Root>
        <TextInput.Slot name="left">
            <button type="button" data-test-id="left-button-slot">
                left
            </button>
        </TextInput.Slot>
        <TextInput.Slot name="right">
            <button type="button" data-test-id="right-button-slot">
                right
            </button>
        </TextInput.Slot>
    </TextInput.Root>
);

export const SlotOnTheRightSideAndApplyCorrect = () => (
    <TextInput.Root>
        <TextInput.Slot name="right">
            <button type="button" data-test-id="right-button-slot">
                Focus
            </button>
        </TextInput.Slot>
    </TextInput.Root>
);

export const LangOnTheInputElement = () => <TextInput data-test-id={TEXT_INPUT_TEST_ID} lang="fr-CH" />;
