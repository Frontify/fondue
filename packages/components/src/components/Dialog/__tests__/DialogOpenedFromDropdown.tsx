/* (c) Copyright Frontify Ltd., all rights reserved. */

import { useState, type ReactNode } from 'react';

import { Button } from '#/components/Button/Button';
import { Dropdown } from '#/components/Dropdown/Dropdown';

import { Dialog } from '../Dialog';

type DialogOpenedFromDropdownProps = {
    children: ReactNode;
};

export const DialogOpenedFromDropdown = ({ children }: DialogOpenedFromDropdownProps) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <Dropdown.Root>
                <Dropdown.Trigger>
                    <Button>Open menu</Button>
                </Dropdown.Trigger>
                <Dropdown.Content preventTriggerFocusOnClose>
                    <Dropdown.Item onSelect={() => setIsOpen(true)}>Open dialog</Dropdown.Item>
                </Dropdown.Content>
            </Dropdown.Root>
            <Dialog.Root open={isOpen} onOpenChange={setIsOpen} modal>
                <Dialog.Content>
                    <Dialog.Body>{children}</Dialog.Body>
                </Dialog.Content>
            </Dialog.Root>
        </>
    );
};
