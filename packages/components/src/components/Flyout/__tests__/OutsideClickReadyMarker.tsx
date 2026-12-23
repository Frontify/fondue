/* (c) Copyright Frontify Ltd., all rights reserved. */

import { useEffect, useState } from 'react';

type OutsideClickReadyMarkerProps = {
    'data-test-id': string;
};

export const OutsideClickReadyMarker = ({ 'data-test-id': dataTestId }: OutsideClickReadyMarkerProps) => {
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        // Radix queues its listener timer after this child effect, so only a nested timer is sure to run later.
        let timeoutId = window.setTimeout(() => {
            timeoutId = window.setTimeout(() => setIsReady(true), 0);
        }, 0);

        return () => window.clearTimeout(timeoutId);
    }, []);

    if (!isReady) {
        return null;
    }

    return <span data-test-id={dataTestId} />;
};
