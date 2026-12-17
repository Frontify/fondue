/* (c) Copyright Frontify Ltd., all rights reserved. */

import { SegmentedControl } from '../SegmentedControl';

const SEGMENTED_CONTROL_TEST_ID = 'test-segmented-controls';
// Define an enum for testing generic type functionality
const enum TabOptions {
    First = 'first',
    Second = 'second',
    Third = 'third',
}

export const DefaultValue = () => (
    <SegmentedControl.Root data-test-id={SEGMENTED_CONTROL_TEST_ID} defaultValue="second">
        <SegmentedControl.Item value="first">First</SegmentedControl.Item>
        <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
        <SegmentedControl.Item value="third">Third</SegmentedControl.Item>
    </SegmentedControl.Root>
);

export const DefaultsToTheMediumSize = () => (
    <SegmentedControl.Root data-test-id={SEGMENTED_CONTROL_TEST_ID} defaultValue="first" aria-label="Size">
        <SegmentedControl.Item value="first">First</SegmentedControl.Item>
        <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
    </SegmentedControl.Root>
);

export const SmallSizeIs24pxWith12pxText = () => (
    <SegmentedControl.Root data-test-id={SEGMENTED_CONTROL_TEST_ID} defaultValue="first" size="small" aria-label="Size">
        <SegmentedControl.Item value="first">First</SegmentedControl.Item>
        <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
    </SegmentedControl.Root>
);

export const CustomValue = () => (
    <SegmentedControl.Root data-test-id={SEGMENTED_CONTROL_TEST_ID} defaultValue="first" value="second">
        <SegmentedControl.Item value="first">First</SegmentedControl.Item>
        <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
        <SegmentedControl.Item value="third">Third</SegmentedControl.Item>
    </SegmentedControl.Root>
);

export const DisabledState = () => (
    <SegmentedControl.Root data-test-id={SEGMENTED_CONTROL_TEST_ID} defaultValue="first" disabled>
        <SegmentedControl.Item value="first">First</SegmentedControl.Item>
        <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
        <SegmentedControl.Item value="third">Third</SegmentedControl.Item>
    </SegmentedControl.Root>
);

export const CallOnValueChangeCallback = ({ onValueChange }: { onValueChange: (value: string) => void }) => (
    <SegmentedControl.Root data-test-id={SEGMENTED_CONTROL_TEST_ID} defaultValue="first" onValueChange={onValueChange}>
        <SegmentedControl.Item value="first">First</SegmentedControl.Item>
        <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
        <SegmentedControl.Item value="third">Third</SegmentedControl.Item>
    </SegmentedControl.Root>
);

export const NotCallOnValueChangeCallbackWhenDisabled = ({
    onValueChange,
}: {
    onValueChange: (value: string) => void;
}) => (
    <SegmentedControl.Root
        data-test-id={SEGMENTED_CONTROL_TEST_ID}
        defaultValue="first"
        onValueChange={onValueChange}
        disabled
    >
        <SegmentedControl.Item value="first">First</SegmentedControl.Item>
        <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
        <SegmentedControl.Item value="third">Third</SegmentedControl.Item>
    </SegmentedControl.Root>
);

export const NavigateWithKeyboard = () => (
    <SegmentedControl.Root data-test-id={SEGMENTED_CONTROL_TEST_ID} defaultValue="first">
        <SegmentedControl.Item value="first">First</SegmentedControl.Item>
        <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
        <SegmentedControl.Item value="third">Third</SegmentedControl.Item>
    </SegmentedControl.Root>
);

export const FullWidth = () => (
    <div style={{ width: '550px' }}>
        <SegmentedControl.Root data-test-id={SEGMENTED_CONTROL_TEST_ID} defaultValue="second" hugWidth={false}>
            <SegmentedControl.Item value="first">First</SegmentedControl.Item>
            <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
            <SegmentedControl.Item value="third">Third</SegmentedControl.Item>
        </SegmentedControl.Root>
    </div>
);

export const NameTheGroupWithAriaLabel = () => (
    <SegmentedControl.Root data-test-id={SEGMENTED_CONTROL_TEST_ID} defaultValue="first" aria-label="Text alignment">
        <SegmentedControl.Item value="first">First</SegmentedControl.Item>
        <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
    </SegmentedControl.Root>
);

export const NameTheGroupWithAriaLabelledby = () => (
    <div>
        <span id="alignment-label">Text alignment</span>

        <SegmentedControl.Root
            data-test-id={SEGMENTED_CONTROL_TEST_ID}
            defaultValue="first"
            aria-labelledby="alignment-label"
        >
            <SegmentedControl.Item value="first">First</SegmentedControl.Item>
            <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
        </SegmentedControl.Root>
    </div>
);

export const DescribeTheGroupWithAriaDescribedby = () => (
    <div>
        <SegmentedControl.Root
            data-test-id={SEGMENTED_CONTROL_TEST_ID}
            defaultValue="first"
            aria-label="Text alignment"
            aria-describedby="alignment-hint"
        >
            <SegmentedControl.Item value="first">First</SegmentedControl.Item>
            <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
        </SegmentedControl.Root>

        <span id="alignment-hint">Applies to the whole paragraph</span>
    </div>
);

export const ForwardIdToTheGroup = () => (
    <SegmentedControl.Root
        data-test-id={SEGMENTED_CONTROL_TEST_ID}
        defaultValue="first"
        id="alignment-control"
        aria-label="Text alignment"
    >
        <SegmentedControl.Item value="first">First</SegmentedControl.Item>
        <SegmentedControl.Item value="second">Second</SegmentedControl.Item>
    </SegmentedControl.Root>
);

export const WorkWithEnumValues = ({ onValueChange }: { onValueChange: (value: TabOptions) => void }) => (
    <SegmentedControl.Root<TabOptions>
        data-test-id={SEGMENTED_CONTROL_TEST_ID}
        defaultValue={TabOptions.First}
        onValueChange={onValueChange}
    >
        <SegmentedControl.Item value={TabOptions.First}>First</SegmentedControl.Item>
        <SegmentedControl.Item value={TabOptions.Second}>Second</SegmentedControl.Item>
        <SegmentedControl.Item value={TabOptions.Third}>Third</SegmentedControl.Item>
    </SegmentedControl.Root>
);
