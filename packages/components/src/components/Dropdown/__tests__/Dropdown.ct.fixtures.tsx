/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconCaretDown } from '@frontify/fondue-icons';

import { Button } from '#/components/Button/Button';

import { Dropdown } from '../Dropdown';

const DROPDOWN_TRIGGER_TEST_ID = 'fondue-dropdown-trigger';
const DROPDOWN_CONTENT_TEST_ID = 'fondue-dropdown-content';
const DROPDOWN_GROUP_TEST_ID = 'fondue-dropdown-group';
const DROPDOWN_SUB_TRIGGER_TEST_ID = 'fondue-dropdown-sub-trigger';
const DROPDOWN_SUB_CONTENT_TEST_ID = 'fondue-dropdown-sub-content';
const DROPDOWN_ITEM_TEST_ID = 'fondue-dropdown-item';
const DROPDOWN_ICON_TEST_ID = 'fondue-dropdown-icon';
const DROPDOWN_SHORTCUT_TEST_ID = 'fondue-dropdown-shortcut';

export const Default = () => (
    <Dropdown.Root>
        <Dropdown.Trigger>
            <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
        </Dropdown.Trigger>
        <Dropdown.Content data-test-id={DROPDOWN_CONTENT_TEST_ID}>
            <Dropdown.Item onSelect={() => {}}>Item 1</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 2</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 3</Dropdown.Item>
            <Dropdown.SubMenu>
                <Dropdown.SubTrigger>Item 4</Dropdown.SubTrigger>
                <Dropdown.SubContent>
                    <Dropdown.Item onSelect={() => {}}>Item 4.1</Dropdown.Item>
                    <Dropdown.Item onSelect={() => {}}>Item 4.2</Dropdown.Item>
                    <Dropdown.Item onSelect={() => {}}>Item 4.3</Dropdown.Item>
                </Dropdown.SubContent>
            </Dropdown.SubMenu>
            <Dropdown.Item onSelect={() => {}}>Item 5</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 6</Dropdown.Item>
        </Dropdown.Content>
    </Dropdown.Root>
);

export const ComfortableTriggerDistance = () => (
    <Dropdown.Root>
        <Dropdown.Trigger>
            <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
        </Dropdown.Trigger>
        <Dropdown.Content data-test-id={DROPDOWN_CONTENT_TEST_ID} triggerOffset="comfortable">
            <Dropdown.Item onSelect={() => {}}>Item 1</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 2</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 3</Dropdown.Item>
            <Dropdown.SubMenu>
                <Dropdown.SubTrigger>Item 4</Dropdown.SubTrigger>
                <Dropdown.SubContent>
                    <Dropdown.Item onSelect={() => {}}>Item 4.1</Dropdown.Item>
                    <Dropdown.Item onSelect={() => {}}>Item 4.2</Dropdown.Item>
                    <Dropdown.Item onSelect={() => {}}>Item 4.3</Dropdown.Item>
                </Dropdown.SubContent>
            </Dropdown.SubMenu>
            <Dropdown.Item onSelect={() => {}}>Item 5</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 6</Dropdown.Item>
        </Dropdown.Content>
    </Dropdown.Root>
);

export const SpaciousTriggerDistance = () => (
    <Dropdown.Root>
        <Dropdown.Trigger>
            <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
        </Dropdown.Trigger>
        <Dropdown.Content data-test-id={DROPDOWN_CONTENT_TEST_ID} triggerOffset="spacious">
            <Dropdown.Item onSelect={() => {}}>Item 1</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 2</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 3</Dropdown.Item>
            <Dropdown.SubMenu>
                <Dropdown.SubTrigger>Item 4</Dropdown.SubTrigger>
                <Dropdown.SubContent>
                    <Dropdown.Item onSelect={() => {}}>Item 4.1</Dropdown.Item>
                    <Dropdown.Item onSelect={() => {}}>Item 4.2</Dropdown.Item>
                    <Dropdown.Item onSelect={() => {}}>Item 4.3</Dropdown.Item>
                </Dropdown.SubContent>
            </Dropdown.SubMenu>
            <Dropdown.Item onSelect={() => {}}>Item 5</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 6</Dropdown.Item>
        </Dropdown.Content>
    </Dropdown.Root>
);

export const CallOnSelectByKeyboard = ({ onSelect }: { onSelect: (event: Event) => void }) => (
    <Dropdown.Root>
        <Dropdown.Trigger>
            <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
        </Dropdown.Trigger>
        <Dropdown.Content data-test-id={DROPDOWN_CONTENT_TEST_ID}>
            <Dropdown.Item onSelect={onSelect}>Item 1</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 2</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 3</Dropdown.Item>
            <Dropdown.SubMenu>
                <Dropdown.SubTrigger>Item 4</Dropdown.SubTrigger>
                <Dropdown.SubContent>
                    <Dropdown.Item onSelect={() => {}}>Item 4.1</Dropdown.Item>
                    <Dropdown.Item onSelect={() => {}}>Item 4.2</Dropdown.Item>
                    <Dropdown.Item onSelect={() => {}}>Item 4.3</Dropdown.Item>
                </Dropdown.SubContent>
            </Dropdown.SubMenu>
            <Dropdown.Item onSelect={() => {}}>Item 5</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 6</Dropdown.Item>
        </Dropdown.Content>
    </Dropdown.Root>
);

export const CallOnSelectByClick = ({ onSelect }: { onSelect: (event: Event) => void }) => (
    <Dropdown.Root>
        <Dropdown.Trigger>
            <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
        </Dropdown.Trigger>
        <Dropdown.Content data-test-id={DROPDOWN_CONTENT_TEST_ID}>
            <Dropdown.Item data-test-id={DROPDOWN_ITEM_TEST_ID} onSelect={onSelect}>
                Item 1
            </Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 2</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 3</Dropdown.Item>
            <Dropdown.SubMenu>
                <Dropdown.SubTrigger>Item 4</Dropdown.SubTrigger>
                <Dropdown.SubContent>
                    <Dropdown.Item onSelect={() => {}}>Item 4.1</Dropdown.Item>
                    <Dropdown.Item onSelect={() => {}}>Item 4.2</Dropdown.Item>
                    <Dropdown.Item onSelect={() => {}}>Item 4.3</Dropdown.Item>
                </Dropdown.SubContent>
            </Dropdown.SubMenu>
            <Dropdown.Item onSelect={() => {}}>Item 5</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 6</Dropdown.Item>
        </Dropdown.Content>
    </Dropdown.Root>
);

export const CallOpenAndCloseCallbacks = ({ onOpenChange }: { onOpenChange: (open: boolean) => void }) => (
    <Dropdown.Root onOpenChange={onOpenChange}>
        <Dropdown.Trigger>
            <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
        </Dropdown.Trigger>
        <Dropdown.Content data-test-id={DROPDOWN_CONTENT_TEST_ID}>
            <Dropdown.Item onSelect={() => {}}>Item 1</Dropdown.Item>
        </Dropdown.Content>
    </Dropdown.Root>
);

export const OpenSubmenuByKeyboard = ({ onSelect }: { onSelect: (event: Event) => void }) => (
    <Dropdown.Root>
        <Dropdown.Trigger>
            <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
        </Dropdown.Trigger>
        <Dropdown.Content data-test-id={DROPDOWN_CONTENT_TEST_ID}>
            <Dropdown.Item onSelect={() => {}}>Item 1</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 2</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 3</Dropdown.Item>
            <Dropdown.SubMenu>
                <Dropdown.SubTrigger data-test-id={DROPDOWN_SUB_TRIGGER_TEST_ID}>Item 4</Dropdown.SubTrigger>
                <Dropdown.SubContent data-test-id={DROPDOWN_SUB_CONTENT_TEST_ID}>
                    <Dropdown.Item onSelect={() => {}}>Item 4.1</Dropdown.Item>
                    <Dropdown.Item data-test-id={DROPDOWN_ITEM_TEST_ID} onSelect={onSelect}>
                        Item 4.2
                    </Dropdown.Item>
                    <Dropdown.Item onSelect={() => {}}>Item 4.3</Dropdown.Item>
                </Dropdown.SubContent>
            </Dropdown.SubMenu>
            <Dropdown.Item onSelect={() => {}}>Item 5</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 6</Dropdown.Item>
        </Dropdown.Content>
    </Dropdown.Root>
);

export const HaveMaxHeightEqualToAvailableSpace = () => (
    <Dropdown.Root>
        <Dropdown.Trigger>
            <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
        </Dropdown.Trigger>
        <Dropdown.Content data-test-id={DROPDOWN_CONTENT_TEST_ID}>
            <Dropdown.Item onSelect={() => {}}>Item 1</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 2</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 3</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 4</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 5</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 6</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 7</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 8</Dropdown.Item>
        </Dropdown.Content>
    </Dropdown.Root>
);

export const DropdownContentToTheRightSide = () => (
    <Dropdown.Root open>
        <Dropdown.Trigger>
            <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
        </Dropdown.Trigger>
        <Dropdown.Content side="right" data-test-id={DROPDOWN_CONTENT_TEST_ID}>
            <Dropdown.Item onSelect={() => {}}>Item 1</Dropdown.Item>
        </Dropdown.Content>
    </Dropdown.Root>
);

export const DropdownItem = () => (
    <Dropdown.Root open>
        <Dropdown.Trigger>
            <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
        </Dropdown.Trigger>
        <Dropdown.Content side="right" data-test-id={DROPDOWN_CONTENT_TEST_ID}>
            <Dropdown.Item asChild onSelect={() => {}}>
                <a href="https://frontify.com">Item 1</a>
            </Dropdown.Item>
        </Dropdown.Content>
    </Dropdown.Root>
);

export const NotFocusTriggerOnClose = () => (
    <div>
        <input type="text" id="dummy-input" placeholder="test" />
        <Dropdown.Root>
            <Dropdown.Trigger>
                <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
            </Dropdown.Trigger>
            <Dropdown.Content side="right" data-test-id={DROPDOWN_CONTENT_TEST_ID} preventTriggerFocusOnClose>
                <Dropdown.Item
                    onSelect={() => {
                        document.getElementById('dummy-input')?.focus();
                    }}
                >
                    <a href="https://frontify.com">Item 1</a>
                </Dropdown.Item>
            </Dropdown.Content>
        </Dropdown.Root>
    </div>
);

export const GroupWithHeading = () => (
    <Dropdown.Root>
        <Dropdown.Trigger>
            <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
        </Dropdown.Trigger>
        <Dropdown.Content data-test-id={DROPDOWN_CONTENT_TEST_ID}>
            <Dropdown.Item onSelect={() => {}}>Item 1</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 2</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 3</Dropdown.Item>
            <Dropdown.SubMenu>
                <Dropdown.SubTrigger>Item 4</Dropdown.SubTrigger>
                <Dropdown.SubContent>
                    <Dropdown.Item onSelect={() => {}}>Item 4.1</Dropdown.Item>
                    <Dropdown.Item onSelect={() => {}}>Item 4.2</Dropdown.Item>
                    <Dropdown.Item onSelect={() => {}}>Item 4.3</Dropdown.Item>
                </Dropdown.SubContent>
            </Dropdown.SubMenu>
            <Dropdown.Group data-test-id={DROPDOWN_GROUP_TEST_ID} heading="hello world">
                <Dropdown.Item onSelect={() => {}}>Item 5</Dropdown.Item>
                <Dropdown.Item onSelect={() => {}}>Item 6</Dropdown.Item>
            </Dropdown.Group>
        </Dropdown.Content>
    </Dropdown.Root>
);

export const NotRenderGroupIfItHasNoChildren = () => (
    <Dropdown.Root>
        <Dropdown.Trigger>
            <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
        </Dropdown.Trigger>
        <Dropdown.Content data-test-id={DROPDOWN_CONTENT_TEST_ID}>
            <Dropdown.Item onSelect={() => {}}>Item 1</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 2</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 3</Dropdown.Item>
            <Dropdown.SubMenu>
                <Dropdown.SubTrigger>Item 4</Dropdown.SubTrigger>
                <Dropdown.SubContent>
                    <Dropdown.Item onSelect={() => {}}>Item 4.1</Dropdown.Item>
                    <Dropdown.Item onSelect={() => {}}>Item 4.2</Dropdown.Item>
                    <Dropdown.Item onSelect={() => {}}>Item 4.3</Dropdown.Item>
                </Dropdown.SubContent>
            </Dropdown.SubMenu>
            <Dropdown.Group data-test-id={DROPDOWN_GROUP_TEST_ID} heading="hello world">
                {null}
            </Dropdown.Group>
        </Dropdown.Content>
    </Dropdown.Root>
);

export const CloseWhenClickingOutside = () => (
    <div style={{ padding: '50px' }}>
        <input type="text" id="dummy-input" placeholder="test" />
        <Dropdown.Root>
            <Dropdown.Trigger>
                <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
            </Dropdown.Trigger>
            <Dropdown.Content side="right" data-test-id={DROPDOWN_CONTENT_TEST_ID}>
                <Dropdown.Item onSelect={() => {}}>Item 1</Dropdown.Item>
            </Dropdown.Content>
        </Dropdown.Root>
    </div>
);

export const ChildrenInTheDOMWhenForceMount = () => (
    <Dropdown.Root>
        <Dropdown.Trigger>
            <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
        </Dropdown.Trigger>
        <Dropdown.Content data-test-id={DROPDOWN_CONTENT_TEST_ID} forceMount>
            <Dropdown.Item onSelect={() => {}}>Item 1</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 2</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 3</Dropdown.Item>
        </Dropdown.Content>
    </Dropdown.Root>
);

export const CloseTheFirstDropdownWhenOpeningTheSecond = () => (
    <div style={{ display: 'flex', gap: 10 }}>
        <Dropdown.Root>
            <Dropdown.Trigger>
                <Button data-test-id="dropdown-trigger-1">Trigger 1</Button>
            </Dropdown.Trigger>
            <Dropdown.Content data-test-id="dropdown-content-1" forceMount>
                <Dropdown.Item onSelect={() => ({})}>Item 1</Dropdown.Item>
            </Dropdown.Content>
        </Dropdown.Root>
        <Dropdown.Root>
            <Dropdown.Trigger>
                <Button data-test-id="dropdown-trigger-2">Trigger 2</Button>
            </Dropdown.Trigger>
            <Dropdown.Content data-test-id="dropdown-content-2" forceMount>
                <Dropdown.Item onSelect={() => ({})}>Item 1</Dropdown.Item>
            </Dropdown.Content>
        </Dropdown.Root>
    </div>
);

export const OpenDropdownWhenClickingOnIconInsideTrigger = () => (
    <Dropdown.Root>
        <Dropdown.Trigger>
            <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>
                Trigger
                <IconCaretDown data-test-id={DROPDOWN_ICON_TEST_ID} />
            </Button>
        </Dropdown.Trigger>
        <Dropdown.Content data-test-id={DROPDOWN_CONTENT_TEST_ID} forceMount>
            <Dropdown.Item onSelect={() => ({})}>Item 1</Dropdown.Item>
        </Dropdown.Content>
    </Dropdown.Root>
);

export const CallOnCloseAutoFocusWhenTheDropdown = ({
    onCloseAutoFocus,
}: {
    onCloseAutoFocus: (event: Event) => void;
}) => (
    <Dropdown.Root>
        <Dropdown.Trigger>
            <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
        </Dropdown.Trigger>
        <Dropdown.Content data-test-id={DROPDOWN_CONTENT_TEST_ID} onCloseAutoFocus={onCloseAutoFocus}>
            <Dropdown.Item onSelect={() => {}}>Item 1</Dropdown.Item>
        </Dropdown.Content>
    </Dropdown.Root>
);

export const CallOnEscapeKeyDownWhenEscape = ({
    onEscapeKeyDown,
}: {
    onEscapeKeyDown: (event: KeyboardEvent) => void;
}) => (
    <Dropdown.Root>
        <Dropdown.Trigger>
            <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
        </Dropdown.Trigger>
        <Dropdown.Content data-test-id={DROPDOWN_CONTENT_TEST_ID} onEscapeKeyDown={onEscapeKeyDown}>
            <Dropdown.Item onSelect={() => {}}>Item 1</Dropdown.Item>
            <Dropdown.Item onSelect={() => {}}>Item 2</Dropdown.Item>
        </Dropdown.Content>
    </Dropdown.Root>
);

export const DropdownShortcutAsAKbdElementInside = () => (
    <Dropdown.Root>
        <Dropdown.Trigger>
            <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
        </Dropdown.Trigger>
        <Dropdown.Content data-test-id={DROPDOWN_CONTENT_TEST_ID}>
            <Dropdown.Item data-test-id={DROPDOWN_ITEM_TEST_ID} onSelect={() => {}}>
                Edit
                <Dropdown.Shortcut data-test-id={DROPDOWN_SHORTCUT_TEST_ID}>K + E</Dropdown.Shortcut>
            </Dropdown.Item>
        </Dropdown.Content>
    </Dropdown.Root>
);

export const ForwardAriaKeyshortcutsToTheUnderlyingMenuitem = () => (
    <Dropdown.Root>
        <Dropdown.Trigger>
            <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
        </Dropdown.Trigger>
        <Dropdown.Content data-test-id={DROPDOWN_CONTENT_TEST_ID}>
            <Dropdown.Item data-test-id={DROPDOWN_ITEM_TEST_ID} aria-keyshortcuts="Meta+E" onSelect={() => {}}>
                Edit
                <Dropdown.Shortcut>⌘ + E</Dropdown.Shortcut>
            </Dropdown.Item>
        </Dropdown.Content>
    </Dropdown.Root>
);

export const KeepTheShortcutAdjacentToARightSlot = () => (
    <Dropdown.Root>
        <Dropdown.Trigger>
            <Button data-test-id={DROPDOWN_TRIGGER_TEST_ID}>Trigger</Button>
        </Dropdown.Trigger>
        <Dropdown.Content data-test-id={DROPDOWN_CONTENT_TEST_ID}>
            <Dropdown.Item onSelect={() => {}}>
                Share
                <Dropdown.Slot name="right" data-test-id="dropdown-right-slot">
                    <IconCaretDown size={16} />
                </Dropdown.Slot>
                <Dropdown.Shortcut data-test-id={DROPDOWN_SHORTCUT_TEST_ID}>S</Dropdown.Shortcut>
            </Dropdown.Item>
        </Dropdown.Content>
    </Dropdown.Root>
);
