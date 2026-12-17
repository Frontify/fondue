/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconIcon } from '@frontify/fondue-icons';

import { Tag } from '../Tag';

const TAG_TEXT = 'Frontify';

export const BasicTagWithText = () => <Tag>{TAG_TEXT}</Tag>;

export const ButtonWhenClickable = () => <Tag onClick={() => {}}>{TAG_TEXT}</Tag>;

export const DismissButtonWhenDismissable = () => <Tag onDismiss={() => {}}>{TAG_TEXT}</Tag>;

export const ApplyVariantStyles = () => (
    <Tag data-test-id="tag-root" variant="highlight">
        {TAG_TEXT}
    </Tag>
);

export const ApplySizeStyles = () => (
    <Tag data-test-id="tag-root" size="small">
        {TAG_TEXT}
    </Tag>
);

export const ApplyEmphasisStyles = () => (
    <Tag data-test-id="tag-root" emphasis="weak">
        {TAG_TEXT}
    </Tag>
);

export const HandleDisabledState = () => (
    <Tag disabled data-test-id="tag-root">
        {TAG_TEXT}
    </Tag>
);

export const IconWithText = () => (
    <Tag data-test-id="tag-root">
        <IconIcon />
        {TAG_TEXT}
    </Tag>
);

export const TriggerOnDismissWhenCloseClicked = ({ onDismiss }: { onDismiss: (...args: unknown[]) => void }) => (
    <Tag onDismiss={onDismiss}>{TAG_TEXT}</Tag>
);

export const LangOnTheElementHoldingTheContent = () => (
    <Tag data-test-id="tag-root" lang="fr-CH">
        {TAG_TEXT}
    </Tag>
);
