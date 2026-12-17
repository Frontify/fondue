/* (c) Copyright Frontify Ltd., all rights reserved. */

import { LoadingBar } from '../LoadingBar';

export const CorrectValue = () => (
    <LoadingBar value={60} max={120} aria-label="Fondue Loading Bar" data-test-id="loading-bar-root" />
);

export const CorrectComputedLabel = () => (
    <LoadingBar
        value={60}
        max={120}
        aria-label="Fondue Loading Bar"
        getValueLabel={(value, max) => {
            return `${value} of ${max}`;
        }}
        data-test-id="loading-bar-root"
    />
);

export const InIndeterminateState = () => (
    <LoadingBar value={null} aria-label="Fondue Loading Bar" data-test-id="loading-bar-root" />
);

export const Progress0 = () => <LoadingBar value={0} aria-label="Fondue Loading Bar" data-test-id="loading-bar-root" />;

export const Progress42 = () => (
    <LoadingBar value={42} aria-label="Fondue Loading Bar" data-test-id="loading-bar-root" />
);

export const Progress100As100 = () => (
    <LoadingBar value={100} aria-label="Fondue Loading Bar" data-test-id="loading-bar-root" />
);

export const Progress70With140MaxAs50 = () => (
    <LoadingBar value={70} max={140} aria-label="Fondue Loading Bar" data-test-id="loading-bar-root" />
);

export const Progress0With140MaxAs0 = () => (
    <LoadingBar value={0} max={140} aria-label="Fondue Loading Bar" data-test-id="loading-bar-root" />
);

export const Progress140With140MaxAs100 = () => (
    <LoadingBar value={140} max={140} aria-label="Fondue Loading Bar" data-test-id="loading-bar-root" />
);

export const IntermediateStateWithMaxValue = () => (
    <LoadingBar value={null} max={200} aria-label="Fondue Loading Bar" data-test-id="loading-bar-root" />
);

export const CorrectDataAttributeForDefaultVariant = () => (
    <LoadingBar value={50} variant="default" aria-label="Loading" data-test-id="loading-bar" />
);

export const CorrectDataAttributeForPositiveVariant = () => (
    <LoadingBar value={50} variant="positive" aria-label="Loading" data-test-id="loading-bar" />
);

export const CorrectDataAttributeForNegativeVariant = () => (
    <LoadingBar value={50} variant="negative" aria-label="Loading" data-test-id="loading-bar" />
);

export const CorrectDataAttributeForSmallSize = () => (
    <LoadingBar value={50} size="small" aria-label="Loading" data-test-id="loading-bar" />
);

export const CorrectDataAttributeForMediumSize = () => (
    <LoadingBar value={50} size="medium" aria-label="Loading" data-test-id="loading-bar" />
);

export const CorrectDataAttributeForLargeSize = () => (
    <LoadingBar value={50} size="large" aria-label="Loading" data-test-id="loading-bar" />
);

export const CorrectDataAttributeForXLargeSize = () => (
    <LoadingBar value={50} size="x-large" aria-label="Loading" data-test-id="loading-bar" />
);

export const CorrectDataAttributeForRoundedTrue = () => (
    <LoadingBar value={50} rounded aria-label="Loading" data-test-id="loading-bar" />
);

export const CorrectDataAttributeForRoundedFalse = () => (
    <LoadingBar value={50} rounded={false} aria-label="Loading" data-test-id="loading-bar" />
);
