/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Label } from '../../Label/Label';
import { RadioList } from '../RadioList';

const RADIO_BUTTON_1_TEST_ID = 'radio-option-1';
const RADIO_BUTTON_2_TEST_ID = 'radio-option-2';
const RADIO_BUTTON_3_TEST_ID = 'radio-option-3';

export const AllRadioButtonsVisible = () => (
    <RadioList.Root>
        <RadioList.RadioButton id="option-1" value="1" data-test-id={RADIO_BUTTON_1_TEST_ID} />
        <Label htmlFor="option-1">Option 1</Label>
        <RadioList.RadioButton id="option-2" value="2" data-test-id={RADIO_BUTTON_2_TEST_ID} />
        <Label htmlFor="option-2">Option 2</Label>
        <RadioList.RadioButton id="option-3" value="3" data-test-id={RADIO_BUTTON_3_TEST_ID} />
        <Label htmlFor="option-3">Option 3</Label>
    </RadioList.Root>
);

export const DefaultValueSelected = () => (
    <RadioList.Root value="2">
        <RadioList.RadioButton id="option-1" value="1" data-test-id={RADIO_BUTTON_1_TEST_ID} />
        <Label htmlFor="option-1">Option 1</Label>
        <RadioList.RadioButton id="option-2" value="2" data-test-id={RADIO_BUTTON_2_TEST_ID} />
        <Label htmlFor="option-2">Option 2</Label>
        <RadioList.RadioButton id="option-3" value="3" data-test-id={RADIO_BUTTON_3_TEST_ID} />
        <Label htmlFor="option-3">Option 3</Label>
    </RadioList.Root>
);

export const EmitValueChangeEventOnSelection = ({ onValueChange }: { onValueChange: (value: string) => void }) => (
    <RadioList.Root onValueChange={onValueChange}>
        <RadioList.RadioButton id="option-1" value="1" data-test-id={RADIO_BUTTON_1_TEST_ID} />
        <Label htmlFor="option-1">Option 1</Label>
        <RadioList.RadioButton id="option-2" value="2" data-test-id={RADIO_BUTTON_2_TEST_ID} />
        <Label htmlFor="option-2">Option 2</Label>
        <RadioList.RadioButton id="option-3" value="3" data-test-id={RADIO_BUTTON_3_TEST_ID} />
        <Label htmlFor="option-3">Option 3</Label>
    </RadioList.Root>
);

export const RespectDisabledStateOnEntireGroup = ({ onValueChange }: { onValueChange: (value: string) => void }) => (
    <RadioList.Root disabled onValueChange={onValueChange}>
        <RadioList.RadioButton id="option-1" value="1" data-test-id={RADIO_BUTTON_1_TEST_ID} />
        <Label htmlFor="option-1">Option 1</Label>
        <RadioList.RadioButton id="option-2" value="2" data-test-id={RADIO_BUTTON_2_TEST_ID} />
        <Label htmlFor="option-2">Option 2</Label>
        <RadioList.RadioButton id="option-3" value="3" data-test-id={RADIO_BUTTON_3_TEST_ID} />
        <Label htmlFor="option-3">Option 3</Label>
    </RadioList.Root>
);

export const RespectReadOnlyState = ({ onValueChange }: { onValueChange: (value: string) => void }) => (
    <RadioList.Root readOnly onValueChange={onValueChange}>
        <RadioList.RadioButton id="option-1" value="1" data-test-id={RADIO_BUTTON_1_TEST_ID} />
        <Label htmlFor="option-1">Option 1</Label>
        <RadioList.RadioButton id="option-2" value="2" data-test-id={RADIO_BUTTON_2_TEST_ID} />
        <Label htmlFor="option-2">Option 2</Label>
        <RadioList.RadioButton id="option-3" value="3" data-test-id={RADIO_BUTTON_3_TEST_ID} />
        <Label htmlFor="option-3">Option 3</Label>
    </RadioList.Root>
);

export const RespectIndividualRadioButtonDisabledState = ({
    onValueChange,
}: {
    onValueChange: (value: string) => void;
}) => (
    <RadioList.Root onValueChange={onValueChange}>
        <RadioList.RadioButton id="option-1" value="1" disabled data-test-id={RADIO_BUTTON_1_TEST_ID} />
        <Label htmlFor="option-1">Option 1</Label>
        <RadioList.RadioButton id="option-2" value="2" data-test-id={RADIO_BUTTON_2_TEST_ID} />
        <Label htmlFor="option-2">Option 2</Label>
    </RadioList.Root>
);

export const RespectIndividualRadioButtonReadOnlyState = ({
    onValueChange,
}: {
    onValueChange: (value: string) => void;
}) => (
    <RadioList.Root onValueChange={onValueChange}>
        <RadioList.RadioButton id="option-1" value="1" readOnly data-test-id={RADIO_BUTTON_1_TEST_ID} />
        <Label htmlFor="option-1">Option 1</Label>
        <RadioList.RadioButton id="option-2" value="2" data-test-id={RADIO_BUTTON_2_TEST_ID} />
        <Label htmlFor="option-2">Option 2</Label>
    </RadioList.Root>
);

export const HandleVerticalOrientation = () => (
    <RadioList.Root orientation="vertical" value="1">
        <RadioList.RadioButton id="option-1" value="1" data-test-id={RADIO_BUTTON_1_TEST_ID} />
        <Label htmlFor="option-1">Option 1</Label>
        <RadioList.RadioButton id="option-2" value="2" data-test-id={RADIO_BUTTON_2_TEST_ID} />
        <Label htmlFor="option-2">Option 2</Label>
    </RadioList.Root>
);

export const HandleHorizontalOrientation = () => (
    <RadioList.Root orientation="horizontal" value="1">
        <RadioList.RadioButton id="option-1" value="1" data-test-id={RADIO_BUTTON_1_TEST_ID} />
        <Label htmlFor="option-1">Option 1</Label>
        <RadioList.RadioButton id="option-2" value="2" data-test-id={RADIO_BUTTON_2_TEST_ID} />
        <Label htmlFor="option-2">Option 2</Label>
    </RadioList.Root>
);

export const EmphasisStyling = () => (
    <RadioList.Root emphasis="highlight">
        <RadioList.RadioButton id="option-1" value="1" data-test-id={RADIO_BUTTON_1_TEST_ID} />
        <Label htmlFor="option-1">Option 1</Label>
    </RadioList.Root>
);

export const RequiredAttribute = () => (
    <RadioList.Root required>
        <RadioList.RadioButton id="option-1" value="1" data-test-id={RADIO_BUTTON_1_TEST_ID} />
        <Label htmlFor="option-1">Option 1</Label>
    </RadioList.Root>
);

export const NotCauseLayoutShiftOnHover = () => (
    <RadioList.Root>
        <RadioList.RadioButton id="option-1" value="1" data-test-id={RADIO_BUTTON_1_TEST_ID} />
        <Label htmlFor="option-1">Option 1</Label>
        <RadioList.RadioButton id="option-2" value="2" data-test-id={RADIO_BUTTON_2_TEST_ID} />
        <Label htmlFor="option-2">Option 2</Label>
    </RadioList.Root>
);

export const NotCauseLayoutShiftWhenHoveringSelectedItem = () => (
    <RadioList.Root value="1">
        <RadioList.RadioButton id="option-1" value="1" data-test-id={RADIO_BUTTON_1_TEST_ID} />
        <Label htmlFor="option-1">Option 1</Label>
        <RadioList.RadioButton id="option-2" value="2" data-test-id={RADIO_BUTTON_2_TEST_ID} />
        <Label htmlFor="option-2">Option 2</Label>
    </RadioList.Root>
);
