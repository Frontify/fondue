/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Divider } from '../Divider';

export const Default = () => <Divider />;

export const DataTestId = () => <Divider data-test-id="test-id" />;

export const CustomClassname = () => <Divider className="tw-h-96" data-test-id="divider-root" />;

export const StyleSolid = () => <Divider variant="solid" data-test-id="divider-root" />;

export const StyleDashed = () => <Divider variant="dashed" data-test-id="divider-root" />;

export const StyleNoline = () => <Divider variant="noline" data-test-id="divider-root" />;

export const ColorWeak = () => <Divider color="weak" data-test-id="divider-root" />;

export const ColorDefault = () => <Divider color="default" data-test-id="divider-root" />;

export const ColorStrong = () => <Divider color="strong" data-test-id="divider-root" />;

export const DirectionVertical = () => <Divider direction="vertical" data-test-id="divider-root" />;

export const PaddingNoneHorizontal = () => <Divider padding="none" data-test-id="divider-root" />;

export const PaddingNoneVertical = () => <Divider direction="vertical" padding="none" data-test-id="divider-root" />;

export const PaddingSmallHorizontal = () => <Divider padding="small" data-test-id="divider-root" />;

export const PaddingSmallVertical = () => <Divider direction="vertical" padding="small" data-test-id="divider-root" />;

export const PaddingMediumHorizontal = () => <Divider padding="medium" data-test-id="divider-root" />;

export const PaddingMediumVertical = () => (
    <Divider direction="vertical" padding="medium" data-test-id="divider-root" />
);

export const PaddingLargeHorizontal = () => <Divider padding="large" data-test-id="divider-root" />;

export const PaddingLargeVertical = () => <Divider direction="vertical" padding="large" data-test-id="divider-root" />;

export const NotSetAriaOrientationOnAHorizontalDivider = () => <Divider data-test-id="divider-root" />;
