/* (c) Copyright Frontify Ltd., all rights reserved. */

import { OrderableList } from '../OrderableList';

export const AllItems = () => (
    <OrderableList.Root order={['1', '2', '3']}>
        <OrderableList.Item id="1">
            <OrderableList.ItemTitle>Item 1</OrderableList.ItemTitle>
        </OrderableList.Item>
        <OrderableList.Item id="2">
            <OrderableList.ItemTitle>Item 2</OrderableList.ItemTitle>
        </OrderableList.Item>
        <OrderableList.Item id="3">
            <OrderableList.ItemTitle>Item 3</OrderableList.ItemTitle>
        </OrderableList.Item>
    </OrderableList.Root>
);

export const ItemsInTheGivenOrder = () => (
    <OrderableList.Root order={['3', '1', '2']}>
        <OrderableList.Item id="1">
            <OrderableList.ItemTitle>Item 1</OrderableList.ItemTitle>
        </OrderableList.Item>
        <OrderableList.Item id="2">
            <OrderableList.ItemTitle>Item 2</OrderableList.ItemTitle>
        </OrderableList.Item>
        <OrderableList.Item id="3">
            <OrderableList.ItemTitle>Item 3</OrderableList.ItemTitle>
        </OrderableList.Item>
    </OrderableList.Root>
);

export const Descriptions = () => (
    <OrderableList.Root order={['1']}>
        <OrderableList.Item id="1">
            <OrderableList.ItemTitle>Item 1</OrderableList.ItemTitle>
            <OrderableList.ItemDescription>Description 1</OrderableList.ItemDescription>
        </OrderableList.Item>
    </OrderableList.Root>
);

export const DragHandles = () => (
    <OrderableList.Root order={['1', '2']}>
        <OrderableList.Item id="1">
            <OrderableList.ItemTitle>Item 1</OrderableList.ItemTitle>
            <OrderableList.DragHandle />
        </OrderableList.Item>
        <OrderableList.Item id="2">
            <OrderableList.ItemTitle>Item 2</OrderableList.ItemTitle>
            <OrderableList.DragHandle />
        </OrderableList.Item>
    </OrderableList.Root>
);

export const DecoratorContent = () => (
    <OrderableList.Root order={['1']}>
        <OrderableList.Item id="1">
            <OrderableList.ItemDecorator>A</OrderableList.ItemDecorator>
            <OrderableList.ItemTitle>Item 1</OrderableList.ItemTitle>
        </OrderableList.Item>
    </OrderableList.Root>
);

export const ActionItems = () => (
    <OrderableList.Root order={['1']}>
        <OrderableList.Item id="1">
            <OrderableList.ItemTitle>Item 1</OrderableList.ItemTitle>
            <OrderableList.ItemAction>
                <button type="button">Delete</button>
            </OrderableList.ItemAction>
            <OrderableList.DragHandle />
        </OrderableList.Item>
    </OrderableList.Root>
);

export const HaveSortableListRoleDescription = () => (
    <OrderableList.Root order={['1']}>
        <OrderableList.Item id="1">
            <OrderableList.ItemTitle>Item 1</OrderableList.ItemTitle>
        </OrderableList.Item>
    </OrderableList.Root>
);

export const HaveSortableItemRoleDescription = () => (
    <OrderableList.Root order={['1', '2']}>
        <OrderableList.Item id="1">
            <OrderableList.ItemTitle>Item 1</OrderableList.ItemTitle>
        </OrderableList.Item>
        <OrderableList.Item id="2">
            <OrderableList.ItemTitle>Item 2</OrderableList.ItemTitle>
        </OrderableList.Item>
    </OrderableList.Root>
);

export const LabelDragHandlesWithItemTitle = () => (
    <OrderableList.Root order={['1']}>
        <OrderableList.Item id="1">
            <OrderableList.ItemTitle>Item 1</OrderableList.ItemTitle>
            <OrderableList.DragHandle />
        </OrderableList.Item>
    </OrderableList.Root>
);

export const ContentAsAButtonWhenSelectable = () => (
    <OrderableList.Root order={['1']}>
        <OrderableList.Item id="1" selected={false} onSelect={() => {}}>
            <OrderableList.ItemTitle>Item 1</OrderableList.ItemTitle>
            <OrderableList.DragHandle />
        </OrderableList.Item>
    </OrderableList.Root>
);

export const CallOnSelectOnClick = ({ onSelect }: { onSelect: (isSelected: boolean) => void }) => (
    <OrderableList.Root order={['1']}>
        <OrderableList.Item id="1" selected={false} onSelect={onSelect}>
            <OrderableList.ItemTitle>Item 1</OrderableList.ItemTitle>
            <OrderableList.DragHandle />
        </OrderableList.Item>
    </OrderableList.Root>
);

export const ShowSelectedState = () => (
    <OrderableList.Root order={['1']}>
        <OrderableList.Item id="1" selected onSelect={() => {}}>
            <OrderableList.ItemTitle>Item 1</OrderableList.ItemTitle>
        </OrderableList.Item>
    </OrderableList.Root>
);

export const DisabledState = () => (
    <OrderableList.Root order={['1']}>
        <OrderableList.Item id="1" disabled>
            <OrderableList.ItemTitle>Item 1</OrderableList.ItemTitle>
            <OrderableList.DragHandle />
        </OrderableList.Item>
    </OrderableList.Root>
);

export const NotBeDraggableFromContentAreaWhenDisabled = ({
    onOrderChange,
}: {
    onOrderChange: (order: string[]) => void;
}) => (
    <OrderableList.Root order={['1', '2', '3']} onOrderChange={onOrderChange}>
        <OrderableList.Item id="1" disabled>
            <OrderableList.ItemTitle>Item 1</OrderableList.ItemTitle>
            <OrderableList.DragHandle />
        </OrderableList.Item>
        <OrderableList.Item id="2">
            <OrderableList.ItemTitle>Item 2</OrderableList.ItemTitle>
            <OrderableList.DragHandle />
        </OrderableList.Item>
        <OrderableList.Item id="3">
            <OrderableList.ItemTitle>Item 3</OrderableList.ItemTitle>
            <OrderableList.DragHandle />
        </OrderableList.Item>
    </OrderableList.Root>
);

export const NotLeaveStaleAccessibilityAttributesOnTheItem = ({ disabled }: { disabled: boolean }) => (
    <OrderableList.Root order={['1']}>
        <OrderableList.Item id="1" disabled={disabled}>
            <OrderableList.ItemTitle>Item 1</OrderableList.ItemTitle>
            <OrderableList.DragHandle />
        </OrderableList.Item>
    </OrderableList.Root>
);

export const SetTightSpacing = () => (
    <OrderableList.Root order={['1']} spacing="tight">
        <OrderableList.Item id="1">
            <OrderableList.ItemTitle>Item 1</OrderableList.ItemTitle>
        </OrderableList.Item>
    </OrderableList.Root>
);

export const SetCompactSpacing = () => (
    <OrderableList.Root order={['1']} spacing="compact">
        <OrderableList.Item id="1">
            <OrderableList.ItemTitle>Item 1</OrderableList.ItemTitle>
        </OrderableList.Item>
    </OrderableList.Root>
);

export const SetComfortableSpacing = () => (
    <OrderableList.Root order={['1']} spacing="comfortable">
        <OrderableList.Item id="1">
            <OrderableList.ItemTitle>Item 1</OrderableList.ItemTitle>
        </OrderableList.Item>
    </OrderableList.Root>
);

export const SupportHorizontalDirection = () => (
    <OrderableList.Root order={['1']} direction="horizontal">
        <OrderableList.Item id="1">
            <OrderableList.ItemTitle>Item 1</OrderableList.ItemTitle>
        </OrderableList.Item>
    </OrderableList.Root>
);

export const CustomHandleContent = () => (
    <OrderableList.Root order={['1']}>
        <OrderableList.Item id="1">
            <OrderableList.ItemTitle>Item 1</OrderableList.ItemTitle>
            <OrderableList.CustomHandle>
                <span>Drag here</span>
            </OrderableList.CustomHandle>
        </OrderableList.Item>
    </OrderableList.Root>
);

export const CustomHandleWithAsChild = () => (
    <OrderableList.Root order={['1']}>
        <OrderableList.Item id="1">
            <OrderableList.ItemTitle>Item 1</OrderableList.ItemTitle>
            <OrderableList.CustomHandle asChild>
                <button type="button">Custom drag</button>
            </OrderableList.CustomHandle>
        </OrderableList.Item>
    </OrderableList.Root>
);

export const SupportCustomAriaLabel = () => (
    <OrderableList.Root order={['1']} aria-label="Reorder layers">
        <OrderableList.Item id="1">
            <OrderableList.ItemTitle>Item 1</OrderableList.ItemTitle>
        </OrderableList.Item>
    </OrderableList.Root>
);

export const ToggleSelectionOnClickWhenAlreadySelected = ({
    onSelect,
}: {
    onSelect: (isSelected: boolean) => void;
}) => (
    <OrderableList.Root order={['1']}>
        <OrderableList.Item id="1" selected onSelect={onSelect}>
            <OrderableList.ItemTitle>Item 1</OrderableList.ItemTitle>
            <OrderableList.DragHandle />
        </OrderableList.Item>
    </OrderableList.Root>
);
