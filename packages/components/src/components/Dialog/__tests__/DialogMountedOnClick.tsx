/* (c) Copyright Frontify Ltd., all rights reserved. */

import { useState, type ReactNode } from 'react';

import { Button } from '#/components/Button/Button';

import { Dialog } from '../Dialog';

type DialogMountedOnClickProps = {
    children: ReactNode;
    blursWindowOnOpen?: boolean;
};

export const DialogMountedOnClick = ({ children, blursWindowOnOpen = false }: DialogMountedOnClickProps) => {
    const [isOpen, setIsOpen] = useState(false);

    const openDialog = () => {
        if (blursWindowOnOpen) {
            window.dispatchEvent(new FocusEvent('blur'));
        }

        setIsOpen(true);
    };

    return (
        <>
            <Button onPress={openDialog}>Open dialog</Button>
            {isOpen ? (
                <Dialog.Root open>
                    <Dialog.Content>
                        <Dialog.Body>{children}</Dialog.Body>
                    </Dialog.Content>
                </Dialog.Root>
            ) : null}
        </>
    );
};
