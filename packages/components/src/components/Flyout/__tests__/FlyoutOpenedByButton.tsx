/* (c) Copyright Frontify Ltd., all rights reserved. */

import { useState, type ReactNode } from 'react';

import { Button } from '#/components/Button/Button';

import { Flyout } from '../Flyout';

type FlyoutOpenedByButtonProps = {
    children: ReactNode;
};

export const FlyoutOpenedByButton = ({ children }: FlyoutOpenedByButtonProps) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <Button onPress={() => setIsOpen(true)}>Open flyout</Button>
            <Flyout.Root open={isOpen} onOpenChange={setIsOpen}>
                <Flyout.Content>
                    <Flyout.Body>{children}</Flyout.Body>
                </Flyout.Content>
            </Flyout.Root>
        </>
    );
};
