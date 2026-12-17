/* (c) Copyright Frontify Ltd., all rights reserved. */

import { LoadingCircle } from '../LoadingCircle';

export const Defaults = () => <LoadingCircle data-test-id="loading-circle-root" />;

export const XSmall = () => <LoadingCircle size="x-small" data-test-id="loading-circle-root" />;

export const Small = () => <LoadingCircle size="small" data-test-id="loading-circle-root" />;

export const Medium = () => <LoadingCircle size="medium" data-test-id="loading-circle-root" />;

export const Large = () => <LoadingCircle size="large" data-test-id="loading-circle-root" />;

export const ProgressVariant = () => <LoadingCircle variant="progress" data-test-id="loading-circle-root" />;

export const SuccessVariant = () => <LoadingCircle variant="success" data-test-id="loading-circle-root" />;

export const DangerVariant = () => <LoadingCircle variant="danger" data-test-id="loading-circle-root" />;
