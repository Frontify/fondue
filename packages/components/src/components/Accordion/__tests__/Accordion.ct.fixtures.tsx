/* (c) Copyright Frontify Ltd., all rights reserved. */

import { TextInput } from '#/components/TextInput/TextInput';

import { Accordion } from '../Accordion';

export const Story3Items = () => (
    <Accordion.Root>
        <Accordion.Item value="1">
            <Accordion.Header>1</Accordion.Header>
            <Accordion.Content>1</Accordion.Content>
        </Accordion.Item>

        <Accordion.Item value="2">
            <Accordion.Header>2</Accordion.Header>
            <Accordion.Content>2</Accordion.Content>
        </Accordion.Item>

        <Accordion.Item value="3">
            <Accordion.Header>3</Accordion.Header>
            <Accordion.Content>3</Accordion.Content>
        </Accordion.Item>
    </Accordion.Root>
);

export const CallHeaderAction = ({ onClick }: { onClick: (...args: unknown[]) => void }) => (
    <Accordion.Root>
        <Accordion.Item value="1">
            <Accordion.Header>1</Accordion.Header>
            <Accordion.Content>1</Accordion.Content>
        </Accordion.Item>

        <Accordion.Item value="2">
            <Accordion.Header>2</Accordion.Header>
            <Accordion.Content>2</Accordion.Content>
        </Accordion.Item>

        <Accordion.Item value="3">
            <Accordion.Header onClick={onClick}>3</Accordion.Header>
            <Accordion.Content>3</Accordion.Content>
        </Accordion.Item>
    </Accordion.Root>
);

export const AllowsMultipleSectionsToBeOpenByDefault = () => (
    <Accordion.Root value={['2', '3']}>
        <Accordion.Item value="1">
            <Accordion.Header>1</Accordion.Header>
            <Accordion.Content>1</Accordion.Content>
        </Accordion.Item>

        <Accordion.Item value="2">
            <Accordion.Header>2</Accordion.Header>
            <Accordion.Content>2</Accordion.Content>
        </Accordion.Item>

        <Accordion.Item value="3">
            <Accordion.Header>3</Accordion.Header>
            <Accordion.Content>3</Accordion.Content>
        </Accordion.Item>
    </Accordion.Root>
);

export const ShowsDividersWhenDividerPropIsSet = () => (
    <Accordion.Root value={['1']}>
        <Accordion.Item value="1">
            <Accordion.Header>1</Accordion.Header>
            <Accordion.Content divider>1</Accordion.Content>
        </Accordion.Item>
    </Accordion.Root>
);

export const DoesNotShowDividersBetweenItemsWhenDivider = () => (
    <Accordion.Root value={['1']}>
        <Accordion.Item value="1">
            <Accordion.Header>1</Accordion.Header>
            <Accordion.Content divider={false}>1</Accordion.Content>
        </Accordion.Item>
    </Accordion.Root>
);

export const ShowsBordersWhenBorderPropIsSet = () => (
    <Accordion.Root value={['1']} border data-test-id="accordion-root">
        <Accordion.Item value="1">
            <Accordion.Header>1</Accordion.Header>
            <Accordion.Content>1</Accordion.Content>
        </Accordion.Item>
    </Accordion.Root>
);

export const DoesNotShowBordersWhenBorderProp = () => (
    <Accordion.Root value={['1']} border={false} data-test-id="accordion-root">
        <Accordion.Item value="1">
            <Accordion.Header>1</Accordion.Header>
            <Accordion.Content>1</Accordion.Content>
        </Accordion.Item>
    </Accordion.Root>
);

export const CorrectlyNavigateWithKeyboard = ({
    textInput1,
    textInput2,
    textInput3,
}: {
    textInput1: string;
    textInput2: string;
    textInput3: string;
}) => (
    <Accordion.Root>
        <Accordion.Item value="1">
            <Accordion.Header>1</Accordion.Header>
            <Accordion.Content data-test-id="content-item-1">
                <TextInput data-test-id={textInput1} />
            </Accordion.Content>
        </Accordion.Item>

        <Accordion.Item value="2">
            <Accordion.Header>2</Accordion.Header>
            <Accordion.Content data-test-id="content-item-2">
                <TextInput data-test-id={textInput2} />
            </Accordion.Content>
        </Accordion.Item>

        <Accordion.Item value="3">
            <Accordion.Header>3</Accordion.Header>
            <Accordion.Content data-test-id="content-item-3">
                <TextInput data-test-id={textInput3} />
            </Accordion.Content>
        </Accordion.Item>
    </Accordion.Root>
);

export const CustomDataTestIds = () => (
    <div>
        <Accordion.Root data-test-id="accordion-custom-test-id">
            <Accordion.Item value="1" data-test-id="accordion-item-custom-test-id-1">
                <Accordion.Header>1</Accordion.Header>
                <Accordion.Content data-test-id="content-item-1">1</Accordion.Content>
            </Accordion.Item>

            <Accordion.Item value="2" data-test-id="accordion-item-custom-test-id-2">
                <Accordion.Header>2</Accordion.Header>
                <Accordion.Content data-test-id="content-item-2">2</Accordion.Content>
            </Accordion.Item>

            <Accordion.Item value="3" data-test-id="accordion-item-custom-test-id-3">
                <Accordion.Header>3</Accordion.Header>
                <Accordion.Content data-test-id="content-item-3">3</Accordion.Content>
            </Accordion.Item>
        </Accordion.Root>
    </div>
);

export const AccordionSlotButtonOnTheRightSide = () => (
    <Accordion.Root>
        <Accordion.Item value="1">
            <Accordion.Header>
                Header Content
                <Accordion.Slot name="action">
                    <button type="button" data-test-id="slot-button">
                        Action
                    </button>
                </Accordion.Slot>
            </Accordion.Header>
            <Accordion.Content>Content</Accordion.Content>
        </Accordion.Item>
    </Accordion.Root>
);

export const NotTriggerAccordionWhenClickingButtonInSlot = ({
    onSlotClick,
}: {
    onSlotClick: (...args: unknown[]) => void;
}) => (
    <Accordion.Root>
        <Accordion.Item value="1">
            <Accordion.Header>
                Header Content
                <Accordion.Slot>
                    <button type="button" data-test-id="slot-button" onClick={onSlotClick}>
                        Action
                    </button>
                </Accordion.Slot>
            </Accordion.Header>
            <Accordion.Content>Content</Accordion.Content>
        </Accordion.Item>
    </Accordion.Root>
);

export const AdjustHeaderPaddingBasedOnRootPaddingSmall = () => (
    <Accordion.Root padding="small">
        <Accordion.Item value="1">
            <Accordion.Header>Header Content</Accordion.Header>
            <Accordion.Content>Content</Accordion.Content>
        </Accordion.Item>
    </Accordion.Root>
);

export const AdjustHeaderPaddingBasedOnRootPaddingMedium = () => (
    <Accordion.Root padding="medium">
        <Accordion.Item value="1">
            <Accordion.Header>Header Content</Accordion.Header>
            <Accordion.Content>Content</Accordion.Content>
        </Accordion.Item>
    </Accordion.Root>
);

export const AdjustHeaderPaddingBasedOnRootPaddingLarge = () => (
    <Accordion.Root padding="large">
        <Accordion.Item value="1">
            <Accordion.Header>Header Content</Accordion.Header>
            <Accordion.Content>Content</Accordion.Content>
        </Accordion.Item>
    </Accordion.Root>
);

export const AdjustHeaderPaddingBasedOnRootPaddingNone = () => (
    <Accordion.Root padding="none">
        <Accordion.Item value="1">
            <Accordion.Header>Header Content</Accordion.Header>
            <Accordion.Content>Content</Accordion.Content>
        </Accordion.Item>
    </Accordion.Root>
);

export const KeepsThePillVariantHeaderBackground = () => (
    <Accordion.Root variant="pill" sticky>
        <Accordion.Item value="1">
            <Accordion.Header>Header Content</Accordion.Header>
            <Accordion.Content>Content</Accordion.Content>
        </Accordion.Item>
    </Accordion.Root>
);
