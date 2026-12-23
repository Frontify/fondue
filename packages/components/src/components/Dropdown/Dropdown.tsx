/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconCaretRight, IconCheckMark } from '@frontify/fondue-icons';
import * as RadixDropdown from '@radix-ui/react-dropdown-menu';
import {
    Children,
    forwardRef,
    useId,
    useMemo,
    useRef,
    type ForwardedRef,
    type ReactElement,
    type ReactNode,
} from 'react';

import { type CommonAriaProps } from '#/helpers/aria';

import { ThemeProvider, useFondueTheme } from '../ThemeProvider/ThemeProvider';

import { useFocusRing } from './hooks/useFocusRing';
import { useProcessedChildren } from './hooks/useProcessedChildren';
import styles from './styles/dropdown.module.scss';

export type DropdownRootProps = {
    children?: ReactNode;
    /**
     * When set to true, interaction with outside elements will be disabled and only menu content will be visible to screen readers.
     * @default false
     */
    modal?: boolean;
    /**
     * Controls the open state of the dropdown.
     */
    open?: boolean;
    /**
     * Callback that is called when the open state of the dropdown changes.
     */
    onOpenChange?: (open: boolean) => void;

    'data-test-id'?: string;
};

export const DropdownRoot = ({
    children,
    open,
    modal = false,
    onOpenChange,
    'data-test-id': dataTestId = 'fondue-dropdown',
}: DropdownRootProps) => {
    return (
        <RadixDropdown.Root open={open} modal={modal} onOpenChange={onOpenChange} data-test-id={dataTestId}>
            {children}
        </RadixDropdown.Root>
    );
};
DropdownRoot.displayName = 'Dropdown.Root';

export type DropdownTriggerProps = {
    /**
     * Change the default rendered element for the one passed as a child, merging their props and behavior.
     * @default true
     */
    asChild?: boolean;
    children?: ReactNode;
    'data-test-id'?: string;
};

export const DropdownTrigger = (
    {
        asChild = true,
        children,
        'data-test-id': dataTestId = 'fondue-dropdown-trigger',
        ...props
    }: DropdownTriggerProps,
    ref: ForwardedRef<HTMLButtonElement>,
) => {
    return (
        <RadixDropdown.Trigger asChild={asChild} data-test-id={dataTestId} ref={ref} {...props}>
            {children}
        </RadixDropdown.Trigger>
    );
};
DropdownTrigger.displayName = 'Dropdown.Trigger';

type DropdownSpacing = 'compact' | 'comfortable' | 'spacious';
type DropdownViewportCollisionPadding = 'compact' | 'spacious';
type DropdownItemAriaProps = Omit<CommonAriaProps, 'role' | 'aria-expanded' | 'aria-haspopup'>;
export type DropdownContentProps = {
    children?: ReactNode;
    'data-test-id'?: string;
    /**
     * Defines the alignment of the dropdown.
     * @default "start"
     */
    align?: 'start' | 'center' | 'end';
    /**
     * Defines the preferred side of the dropdown. It will not be respected if there are collisions with the viewport.
     * @default "bottom"
     */
    side?: 'top' | 'right' | 'bottom' | 'left';
    /**
     * Defines the spacing between the dropdown and its trigger.
     * @default 'compact'
     */
    triggerOffset?: DropdownSpacing;
    /**
     * Prevents the focus from being set on the trigger when the dropdown is closed.
     */
    preventTriggerFocusOnClose?: boolean;
    /**
     * Define the minimum distance between the dropdown and the viewport edge
     * @default 'compact'
     */
    viewportCollisionPadding?: DropdownViewportCollisionPadding;
    /**
     * When true, the content will always be mounted in the DOM. Before enabling, make sure you really need it.
     * @default false
     */
    forceMount?: boolean;
    /**
     * Event handler called when the escape key is pressed.
     */
    onEscapeKeyDown?: (event: KeyboardEvent) => void;
    /**
     * Event handler called when focus is about to be moved back to the trigger after the dropdown closes.
     * Call `event.preventDefault()` to suppress the trigger restore for this particular close — useful
     * when focus needs to be redirected per close path rather than uniformly (for example, restoring on
     * Escape but redirecting elsewhere on item selection). Fires after `preventTriggerFocusOnClose` is
     * applied.
     */
    onCloseAutoFocus?: (event: Event) => void;
};

const SPACING_MAP: Record<DropdownSpacing, number> = {
    compact: 8,
    comfortable: 12,
    spacious: 16,
};

const VIEWPORT_COLLISION_PADDING_MAP: Record<DropdownViewportCollisionPadding, number> = {
    compact: 8,
    spacious: 24,
};

export const DropdownContent = (
    {
        side = 'bottom',
        align = 'start',
        triggerOffset = 'compact',
        children,
        preventTriggerFocusOnClose,
        viewportCollisionPadding = 'compact',
        forceMount = false,
        onEscapeKeyDown,
        onCloseAutoFocus,
        'data-test-id': dataTestId = 'fondue-dropdown-content',
    }: DropdownContentProps,
    ref: ForwardedRef<HTMLDivElement>,
) => {
    const localRef = useRef<HTMLDivElement>(null);
    const { dir } = useFondueTheme();
    const actualRef = ref ?? localRef;
    return (
        <RadixDropdown.Portal forceMount={forceMount || undefined}>
            <ThemeProvider>
                <RadixDropdown.Content
                    // @ts-expect-error - dir prop works at runtime but is not in the Radix UI type definition
                    dir={dir}
                    align={align}
                    collisionPadding={VIEWPORT_COLLISION_PADDING_MAP[viewportCollisionPadding]}
                    sideOffset={SPACING_MAP[triggerOffset]}
                    side={side}
                    className={styles.content}
                    data-test-id={dataTestId}
                    ref={actualRef}
                    onEscapeKeyDown={onEscapeKeyDown}
                    onPointerDownOutside={(event) => {
                        if (!forceMount) {
                            return;
                        }

                        if (!(event.target instanceof Element)) {
                            return;
                        }

                        if (!(actualRef instanceof Object) || !('current' in actualRef)) {
                            return;
                        }

                        let element: Element | null = event.target;
                        let controlsId: string | null = null;

                        while (element && element !== document.body) {
                            controlsId = element.getAttribute('aria-controls');

                            if (controlsId) {
                                break;
                            }

                            element = element.parentElement;
                        }

                        if (controlsId === actualRef.current?.id) {
                            event.preventDefault();
                        }
                    }}
                    onCloseAutoFocus={(event) => {
                        if (preventTriggerFocusOnClose) {
                            event.preventDefault();
                        }
                        onCloseAutoFocus?.(event);
                    }}
                    forceMount={forceMount || undefined}
                >
                    {children}
                </RadixDropdown.Content>
            </ThemeProvider>
        </RadixDropdown.Portal>
    );
};
DropdownContent.displayName = 'Dropdown.Content';

export type DropdownGroupProps = { children: ReactNode; heading?: string; 'data-test-id'?: string };

export const DropdownGroup = (
    { children, heading, 'data-test-id': dataTestId = 'fondue-dropdown-group' }: DropdownGroupProps,
    ref: ForwardedRef<HTMLDivElement>,
) => {
    const headingId = useId();
    const hasChildren = useMemo(() => Children.toArray(children).some((child) => child !== null), [children]);

    if (!hasChildren) {
        return null;
    }

    return (
        <RadixDropdown.Group
            className={styles.group}
            data-test-id={dataTestId}
            ref={ref}
            aria-labelledby={heading ? headingId : undefined}
        >
            {heading ? (
                // A group in a menu may only contain menu items, so the heading stays out of the accessibility tree and names the group instead
                <div id={headingId} className={styles.groupHeading} aria-hidden="true">
                    {heading}
                </div>
            ) : null}
            {children}
        </RadixDropdown.Group>
    );
};
DropdownGroup.displayName = 'Dropdown.Group';

export type DropdownSubMenuProps = { children: ReactNode; 'data-test-id'?: string };

export const DropdownSubMenu = ({
    children,
    'data-test-id': dataTestId = 'fondue-dropdown-submenu',
}: DropdownSubMenuProps) => {
    return <RadixDropdown.Sub data-test-id={dataTestId}>{children}</RadixDropdown.Sub>;
};
DropdownSubMenu.displayName = 'Dropdown.SubMenu';

export type DropdownSubTriggerProps = { children: ReactNode; 'data-test-id'?: string };

export const DropdownSubTrigger = (
    { children, 'data-test-id': dataTestId = 'fondue-dropdown-subtrigger' }: DropdownSubTriggerProps,
    ref: ForwardedRef<HTMLDivElement>,
) => {
    const { content } = useProcessedChildren(children);
    const focusRingProps = useFocusRing();
    return (
        <RadixDropdown.SubTrigger className={styles.subTrigger} data-test-id={dataTestId} ref={ref} {...focusRingProps}>
            {content}
            <IconCaretRight className={styles.subMenuIndicator} size={16} />
        </RadixDropdown.SubTrigger>
    );
};
DropdownSubTrigger.displayName = 'Dropdown.SubTrigger';

export type DropdownSubContentProps = {
    children: ReactNode;
    'data-test-id'?: string;
};

export const DropdownSubContent = (
    { children, 'data-test-id': dataTestId = 'fondue-dropdown-subcontent' }: DropdownSubContentProps,
    ref: ForwardedRef<HTMLDivElement>,
) => {
    const { dir } = useFondueTheme();

    return (
        <RadixDropdown.Portal>
            <ThemeProvider>
                <RadixDropdown.SubContent
                    // @ts-expect-error - dir prop works at runtime but is not in the Radix UI type definition
                    dir={dir}
                    className={styles.subContent}
                    data-test-id={dataTestId}
                    ref={ref}
                >
                    {children}
                </RadixDropdown.SubContent>
            </ThemeProvider>
        </RadixDropdown.Portal>
    );
};
DropdownSubContent.displayName = 'Dropdown.SubContent';

export type DropdownItemProps = {
    children: ReactNode;
    /**
     * Disables the item.
     */
    disabled?: boolean;
    /**
     * The text value of the item that is passed to the onSelect callback.
     */
    textValue?: string;
    /**
     * The style of the item.
     * @default "default"
     */
    emphasis?: 'default' | 'danger';
    /**
     * Callback that is called when the item is selected.
     */
    onSelect?: (event: Event) => void;
    /**
     * If true, the item props will be passed to the child element.
     * @default false
     */
    asChild?: boolean;
    'data-test-id'?: string;
} & DropdownItemAriaProps;

export const DropdownItem = (
    {
        children,
        disabled,
        textValue,
        onSelect,
        emphasis = 'default',
        asChild = false,
        'data-test-id': dataTestId = 'fondue-dropdown-subtrigger',
        ...props
    }: DropdownItemProps,
    ref: ForwardedRef<HTMLDivElement>,
) => {
    const { content } = useProcessedChildren(children);
    const focusRingProps = useFocusRing();

    return (
        <RadixDropdown.Item
            onSelect={onSelect}
            className={styles.item}
            textValue={textValue}
            data-test-id={dataTestId}
            data-emphasis={emphasis}
            ref={ref}
            disabled={disabled}
            asChild={asChild}
            {...focusRingProps}
            {...props}
        >
            {content}
        </RadixDropdown.Item>
    );
};
DropdownItem.displayName = 'Dropdown.Item';

export type DropdownRadioGroupProps<TValue extends string = string> = DropdownGroupProps & {
    /**
     * The value of the checked Dropdown.RadioItem.
     */
    value: TValue;
    /**
     * Every Dropdown.RadioItem value in the group must be a member of `TValue`, because TypeScript cannot check item values.
     */
    onValueChange: (value: TValue) => void;
};

export const DropdownRadioGroup = <TValue extends string = string>(
    {
        children,
        heading,
        value,
        onValueChange,
        'data-test-id': dataTestId = 'fondue-dropdown-radio-group',
    }: DropdownRadioGroupProps<TValue>,
    ref: ForwardedRef<HTMLDivElement>,
) => {
    const headingId = useId();
    const hasChildren = useMemo(() => Children.toArray(children).some((child) => child !== null), [children]);

    if (!hasChildren) {
        return null;
    }

    return (
        <RadixDropdown.RadioGroup
            className={styles.group}
            data-test-id={dataTestId}
            ref={ref}
            value={value}
            // Radix reports a plain string and RadioItem values stay string, so the group cannot check them against TValue
            onValueChange={onValueChange as (value: string) => void}
            aria-labelledby={heading ? headingId : undefined}
        >
            {heading ? (
                // A group in a menu may only contain menu items, so the heading stays out of the accessibility tree and names the group instead
                <div id={headingId} className={styles.groupHeading} aria-hidden="true">
                    {heading}
                </div>
            ) : null}
            {children}
        </RadixDropdown.RadioGroup>
    );
};
DropdownRadioGroup.displayName = 'Dropdown.RadioGroup';

const DropdownCheckMark = () => (
    <RadixDropdown.ItemIndicator asChild>
        <div data-name="right" className={styles.slot}>
            <IconCheckMark size={16} />
        </div>
    </RadixDropdown.ItemIndicator>
);

export type DropdownCheckboxItemProps = {
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
} & Pick<DropdownItemProps, 'children' | 'disabled' | 'textValue' | 'data-test-id'> &
    DropdownItemAriaProps;

/**
 * Calls `onCheckedChange` with the opposite of `checked` when selected. Selecting the item closes the menu, as every menu item does.
 */
export const DropdownCheckboxItem = (
    {
        children,
        checked,
        onCheckedChange,
        disabled,
        textValue,
        'data-test-id': dataTestId = 'fondue-dropdown-checkbox-item',
        ...props
    }: DropdownCheckboxItemProps,
    ref: ForwardedRef<HTMLDivElement>,
) => {
    const { content } = useProcessedChildren(children);
    const focusRingProps = useFocusRing();

    return (
        <RadixDropdown.CheckboxItem
            className={styles.item}
            checked={checked}
            onCheckedChange={onCheckedChange}
            disabled={disabled}
            textValue={textValue}
            data-test-id={dataTestId}
            ref={ref}
            {...focusRingProps}
            {...props}
        >
            {content}
            <DropdownCheckMark />
        </RadixDropdown.CheckboxItem>
    );
};
DropdownCheckboxItem.displayName = 'Dropdown.CheckboxItem';

export type DropdownRadioItemProps = {
    /**
     * Identifies the item within its group. The item must be used inside Dropdown.RadioGroup.
     */
    value: string;
} & Pick<DropdownItemProps, 'children' | 'disabled' | 'textValue' | 'data-test-id'> &
    DropdownItemAriaProps;

export const DropdownRadioItem = (
    {
        children,
        disabled,
        textValue,
        value,
        'data-test-id': dataTestId = 'fondue-dropdown-radio-item',
        ...props
    }: DropdownRadioItemProps,
    ref: ForwardedRef<HTMLDivElement>,
) => {
    const { content } = useProcessedChildren(children);
    const focusRingProps = useFocusRing();

    return (
        <RadixDropdown.RadioItem
            className={styles.item}
            value={value}
            disabled={disabled}
            textValue={textValue}
            data-test-id={dataTestId}
            ref={ref}
            {...focusRingProps}
            {...props}
        >
            {content}
            <DropdownCheckMark />
        </RadixDropdown.RadioItem>
    );
};
DropdownRadioItem.displayName = 'Dropdown.RadioItem';

export type DropdownSlotProps = { children: ReactNode; name?: 'left' | 'right'; 'data-test-id'?: string };

export const DropdownSlot = (
    { children, name, 'data-test-id': dataTestId = 'fondue-dropdown-slot' }: DropdownSlotProps,
    ref: ForwardedRef<HTMLDivElement>,
) => {
    return (
        <div data-name={name} className={styles.slot} data-test-id={dataTestId} ref={ref}>
            {children}
        </div>
    );
};
DropdownSlot.displayName = 'Dropdown.Slot';

export type DropdownShortcutProps = Pick<CommonAriaProps, 'aria-hidden'> & {
    children: ReactNode;
    'data-test-id'?: string;
};

export const DropdownShortcut = (
    {
        children,
        'aria-hidden': ariaHidden = true,
        'data-test-id': dataTestId = 'fondue-dropdown-shortcut',
    }: DropdownShortcutProps,
    ref: ForwardedRef<HTMLElement>,
) => {
    return (
        <kbd aria-hidden={ariaHidden} className={styles.shortcut} data-test-id={dataTestId} ref={ref}>
            {children}
        </kbd>
    );
};
DropdownShortcut.displayName = 'Dropdown.Shortcut';

const ForwardedRefDropdownTrigger = forwardRef<HTMLButtonElement, DropdownTriggerProps>(DropdownTrigger);
const ForwardedRefDropdownContent = forwardRef<HTMLDivElement, DropdownContentProps>(DropdownContent);
const ForwardedRefDropdownGroup = forwardRef<HTMLDivElement, DropdownGroupProps>(DropdownGroup);
type DropdownRadioGroupComponent = {
    <TValue extends string = string>(
        props: DropdownRadioGroupProps<TValue> & { ref?: ForwardedRef<HTMLDivElement> },
    ): ReactElement | null;
    displayName: string;
};

const ForwardedRefDropdownRadioGroup = forwardRef(DropdownRadioGroup) as DropdownRadioGroupComponent;
ForwardedRefDropdownRadioGroup.displayName = 'Dropdown.RadioGroup';
const ForwardedRefDropdownSubTrigger = forwardRef<HTMLDivElement, DropdownSubTriggerProps>(DropdownSubTrigger);
const ForwardedRefDropdownSubContent = forwardRef<HTMLDivElement, DropdownSubContentProps>(DropdownSubContent);
const ForwardedRefDropdownItem = forwardRef<HTMLDivElement, DropdownItemProps>(DropdownItem);
const ForwardedRefDropdownCheckboxItem = forwardRef<HTMLDivElement, DropdownCheckboxItemProps>(DropdownCheckboxItem);
const ForwardedRefDropdownRadioItem = forwardRef<HTMLDivElement, DropdownRadioItemProps>(DropdownRadioItem);
const ForwardedRefDropdownSlot = forwardRef<HTMLDivElement, DropdownSlotProps>(DropdownSlot);
const ForwardedRefDropdownShortcut = forwardRef<HTMLElement, DropdownShortcutProps>(DropdownShortcut);

export const Dropdown = {
    Root: DropdownRoot,
    Trigger: ForwardedRefDropdownTrigger,
    Content: ForwardedRefDropdownContent,
    Group: ForwardedRefDropdownGroup,
    SubMenu: DropdownSubMenu,
    SubTrigger: ForwardedRefDropdownSubTrigger,
    SubContent: ForwardedRefDropdownSubContent,
    Item: ForwardedRefDropdownItem,
    CheckboxItem: ForwardedRefDropdownCheckboxItem,
    RadioGroup: ForwardedRefDropdownRadioGroup,
    RadioItem: ForwardedRefDropdownRadioItem,
    Slot: ForwardedRefDropdownSlot,
    Shortcut: ForwardedRefDropdownShortcut,
};
