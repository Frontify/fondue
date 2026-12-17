/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconIcon } from '@frontify/fondue-icons';

import { Badge } from '../Badge';

const BADGE_TEXT = 'Frontify';

export const BasicBadgeWithText = () => <Badge>{BADGE_TEXT}</Badge>;

export const ButtonWhenClickable = () => (
    <Badge data-test-id="badge-root" onClick={() => {}}>
        {BADGE_TEXT}
    </Badge>
);

export const StatusIndicatorWhenProvided = () => (
    <Badge data-test-id="badge-root" status="positive">
        {BADGE_TEXT}
    </Badge>
);

export const DismissButtonWhenDismissable = () => (
    <Badge data-test-id="badge-root" onDismiss={() => {}}>
        {BADGE_TEXT}
    </Badge>
);

export const ApplyVariantStyles = () => (
    <Badge data-test-id="badge-root" variant="warning">
        {BADGE_TEXT}
    </Badge>
);

export const ApplySizeStyles = () => (
    <Badge data-test-id="badge-root" size="small">
        {BADGE_TEXT}
    </Badge>
);

export const ApplyEmphasisStyles = () => (
    <Badge data-test-id="badge-root" emphasis="weak">
        {BADGE_TEXT}
    </Badge>
);

export const HandleDisabledState = () => (
    <Badge data-test-id="badge-root" disabled>
        {BADGE_TEXT}
    </Badge>
);

export const IconWithText = () => (
    <Badge>
        <IconIcon />
        {BADGE_TEXT}
    </Badge>
);

export const TriggerOnDismissWhenCloseClicked = ({ onDismiss }: { onDismiss: (...args: unknown[]) => void }) => (
    <Badge onDismiss={onDismiss}>{BADGE_TEXT}</Badge>
);

export const CorrectCrossIconSize = () => <Badge onDismiss={() => {}}>{BADGE_TEXT}</Badge>;

export const KeepRegularFontWeightWhenWrapped = () => (
    <div style={{ fontWeight: 'bold' }}>
        <Badge data-test-id="badge-root">{BADGE_TEXT}</Badge>
    </div>
);

export const LangOnTheBadgeElement = () => (
    <Badge data-test-id="badge-root" lang="fr-CH">
        {BADGE_TEXT}
    </Badge>
);
