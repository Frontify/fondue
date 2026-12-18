/* (c) Copyright Frontify Ltd., all rights reserved. */

import * as ToggleGroupPrimitive from '@radix-ui/react-toggle-group';
import { forwardRef, type ForwardedRef, type ReactElement, type ReactNode } from 'react';

import { useControllableState } from '#/hooks/useControllableState';
import { type OptionalCommonAriaAttrs } from '#/utilities/types';

import styles from './styles/segmentedControl.module.scss';

export type SegmentedControlRootProps<TValue extends string = string> = {
    id?: string;
    children: ReactNode;
    /**
     * The default value of the segmented control
     * Used for uncontrolled components
     */
    defaultValue?: TValue;
    /**
     * The controlled value of the segmented control
     */
    value?: TValue;
    /**
     * Event handler called when the value changes
     */
    onValueChange?: (value: TValue) => void;
    /**
     * Disable the segmented control
     * @default false
     */
    disabled?: boolean;
    /**
     * Specify if the segmented control should only take the width of its content
     * @default true
     */
    hugWidth?: boolean;
    /**
     * The size of the segmented control.
     * @default 'medium'
     */
    size?: 'small' | 'medium';
    'data-test-id'?: string;
} & OptionalCommonAriaAttrs;

export const SegmentedControlRoot = <TValue extends string = string>(
    {
        children,
        value: propsValue,
        defaultValue,
        onValueChange,
        hugWidth = true,
        size = 'medium',
        ...rootProps
    }: SegmentedControlRootProps<TValue>,
    ref: ForwardedRef<HTMLDivElement>,
) => {
    const [value, setValue] = useControllableState({
        prop: propsValue,
        defaultProp: defaultValue,
        onChange: onValueChange,
    });

    return (
        <ToggleGroupPrimitive.Root
            ref={ref}
            {...rootProps}
            className={styles.root}
            onValueChange={(value) => {
                if (value) {
                    setValue(value as TValue);
                }
            }}
            value={value}
            type="single"
            asChild={false}
            data-hug-width={hugWidth}
            data-size={size}
            aria-disabled={rootProps.disabled}
        >
            {children}
            {/* Active indicator */}
            <div className={styles.activeIndicator} />
        </ToggleGroupPrimitive.Root>
    );
};
SegmentedControlRoot.displayName = 'SegmentedControl.Root';

type SegmentedControlItemProps = {
    children: ReactNode;
    value: string;
    /**
     * Render the item as a square, sized to match the control's height. Intended for
     * icon-only content. For the active-indicator animation to look correct, apply this
     * prop consistently to every item in the control.
     * @default false
     */
    iconOnly?: boolean;
};

export const SegmentedControlItem = (
    { children, iconOnly, ...itemProps }: SegmentedControlItemProps,
    ref: ForwardedRef<HTMLButtonElement>,
) => (
    <ToggleGroupPrimitive.Item
        ref={ref}
        {...itemProps}
        className={styles.item}
        asChild={false}
        data-icon-only={iconOnly}
    >
        <span className={styles.separator} />
        <span className={styles.itemLabel}>
            <span className={styles.itemLabelActive}>{children}</span>
            <span className={styles.itemLabelInactive} aria-hidden="true">
                {children}
            </span>
        </span>
    </ToggleGroupPrimitive.Item>
);
SegmentedControlItem.displayName = 'SegmentedControl.Item';

export const SegmentedControl = {
    Root: forwardRef(SegmentedControlRoot) as <TValue extends string = string>(
        props: SegmentedControlRootProps<TValue> & { ref?: ForwardedRef<HTMLDivElement> },
    ) => ReactElement,
    Item: forwardRef(SegmentedControlItem),
};
