/* (c) Copyright Frontify Ltd., all rights reserved. */

import { useState } from 'react';

import { Button } from '#/components/Button/Button';

import { Flyout } from '../Flyout';

import { OutsideClickReadyMarker } from './OutsideClickReadyMarker';

type FlyoutWithOutsideInteractionBlockedProps = {
    blockedCountTestId: string;
    readyTestId: string;
};

export const FlyoutWithOutsideInteractionBlocked = ({
    blockedCountTestId,
    readyTestId,
}: FlyoutWithOutsideInteractionBlockedProps) => {
    const [blockedCount, setBlockedCount] = useState(0);

    return (
        <>
            <span data-test-id={blockedCountTestId}>{blockedCount}</span>
            <Flyout.Root>
                <Flyout.Trigger>
                    <Button>Flyout Trigger</Button>
                </Flyout.Trigger>
                <Flyout.Content
                    onInteractOutside={(event) => {
                        event.preventDefault();
                        setBlockedCount((count) => count + 1);
                    }}
                >
                    <Flyout.Body>
                        Flyout Body
                        <OutsideClickReadyMarker data-test-id={readyTestId} />
                    </Flyout.Body>
                </Flyout.Content>
            </Flyout.Root>
        </>
    );
};
