/* (c) Copyright Frontify Ltd., all rights reserved. */

import { useState, type ReactNode } from 'react';

import { Button } from '#/components/Button/Button';

import { Dialog } from '../Dialog';

type DialogMountedOnClickProps = {
    children: ReactNode;
};

export const DialogMountedOnClick = ({ children }: DialogMountedOnClickProps) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <Button onPress={() => setIsOpen(true)}>Open dialog</Button>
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
