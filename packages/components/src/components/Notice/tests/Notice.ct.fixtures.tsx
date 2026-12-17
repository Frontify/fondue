/* (c) Copyright Frontify Ltd., all rights reserved. */

import {
    IconArrowRoundAntiClockwise,
    IconCheckMark,
    IconExclamationMarkTriangle,
    IconInfo,
} from '@frontify/fondue-icons';

import { Button } from '../../Button/Button';
import { Notice } from '../Notice';

const NOTICE_TEXT = 'Test notice message';

export const BasicNoticeWithText = () => <Notice>{NOTICE_TEXT}</Notice>;

export const HaveProperAccessibilityAttributes = () => <Notice data-test-id="notice-root">{NOTICE_TEXT}</Notice>;

export const AnnounceAssertivelyWhenRoleIsAlert = () => (
    <Notice data-test-id="notice-root" variant="danger" role="alert">
        {NOTICE_TEXT}
    </Notice>
);

export const ApplyHighlightVariant = () => (
    <Notice data-test-id="notice-root" variant="highlight">
        {NOTICE_TEXT}
    </Notice>
);

export const ApplyPositiveVariant = () => (
    <Notice data-test-id="notice-root" variant="positive">
        {NOTICE_TEXT}
    </Notice>
);

export const ApplyDangerVariant = () => (
    <Notice data-test-id="notice-root" variant="danger">
        {NOTICE_TEXT}
    </Notice>
);

export const ApplyWarningVariant = () => (
    <Notice data-test-id="notice-root" variant="warning">
        {NOTICE_TEXT}
    </Notice>
);

export const ApplyStrongEmphasis = () => (
    <Notice data-test-id="notice-root" emphasis="strong">
        {NOTICE_TEXT}
    </Notice>
);

export const ApplyWeakEmphasis = () => (
    <Notice data-test-id="notice-root" emphasis="weak">
        {NOTICE_TEXT}
    </Notice>
);

export const ApplyLargeSize = () => (
    <Notice data-test-id="notice-root" size="large">
        {NOTICE_TEXT}
    </Notice>
);

export const ApplyTopAlignContent = () => (
    <Notice data-test-id="notice-root" alignContent="top">
        {NOTICE_TEXT}
    </Notice>
);

export const IconWhenProvided = () => (
    <Notice icon={<IconInfo data-testid="test-icon" size="16" />}>{NOTICE_TEXT}</Notice>
);

export const IconWithDifferentVariants = () => (
    <Notice variant="positive" icon={<IconCheckMark size="16" />}>
        {NOTICE_TEXT}
    </Notice>
);

export const ActionButtonWhenProvided = ({ actionText }: { actionText: string }) => (
    <Notice
        action={
            <Button size="small" emphasis="default">
                {actionText}
            </Button>
        }
    >
        {NOTICE_TEXT}
    </Notice>
);

export const DismissButtonWhenOnDismissIsProvided = () => <Notice onDismiss={() => {}}>{NOTICE_TEXT}</Notice>;

export const TriggerOnDismissWhenDismissButtonIsClicked = ({
    onDismiss,
}: {
    onDismiss: (...args: unknown[]) => void;
}) => <Notice onDismiss={onDismiss}>{NOTICE_TEXT}</Notice>;

export const UseCustomAriaLabelForDismissButton = ({ customLabel }: { customLabel: string }) => (
    <Notice onDismiss={() => {}} aria-label={customLabel}>
        {NOTICE_TEXT}
    </Notice>
);

export const DismissIconWithLargeSizeWhenSize = () => (
    <Notice onDismiss={() => {}} size="large">
        {NOTICE_TEXT}
    </Notice>
);

export const ApplyCustomClassName = ({ customClass }: { customClass: string }) => (
    <Notice data-test-id="notice-root" className={customClass}>
        {NOTICE_TEXT}
    </Notice>
);

export const ApplyCustomTestId = ({ customTestId }: { customTestId: string }) => (
    <Notice data-test-id={customTestId}>{NOTICE_TEXT}</Notice>
);

export const IconActionAndDismissButtonTogether = ({ actionText }: { actionText: string }) => (
    <Notice
        icon={<IconInfo size="16" />}
        action={
            <Button size="small" emphasis="default">
                <IconArrowRoundAntiClockwise size={16} />
                {actionText}
            </Button>
        }
        onDismiss={() => {}}
    >
        {NOTICE_TEXT}
    </Notice>
);

export const LongContentCorrectly = ({ longContent }: { longContent: string }) => <Notice>{longContent}</Notice>;

export const MultipleVariantsInAContainer = () => (
    <div>
        <Notice data-test-id="notice-default" variant="default">
            default variant
        </Notice>
        <Notice data-test-id="notice-highlight" variant="highlight">
            highlight variant
        </Notice>
        <Notice data-test-id="notice-positive" variant="positive">
            positive variant
        </Notice>
        <Notice data-test-id="notice-danger" variant="danger">
            danger variant
        </Notice>
        <Notice data-test-id="notice-warning" variant="warning">
            warning variant
        </Notice>
    </div>
);

export const MultipleEmphasisLevelsInAContainer = () => (
    <div>
        <Notice data-test-id="notice-default" emphasis="default">
            default emphasis
        </Notice>
        <Notice data-test-id="notice-strong" emphasis="strong">
            strong emphasis
        </Notice>
        <Notice data-test-id="notice-weak" emphasis="weak">
            weak emphasis
        </Notice>
    </div>
);

export const HandleMultipleNoticesStacked = () => (
    <div>
        <Notice data-test-id="notice-1" variant="default" icon={<IconInfo size="16" />}>
            Default notice
        </Notice>
        <Notice data-test-id="notice-2" variant="positive" icon={<IconCheckMark size="16" />}>
            Positive notice
        </Notice>
        <Notice data-test-id="notice-3" variant="danger" icon={<IconExclamationMarkTriangle size="16" />}>
            Danger notice
        </Notice>
    </div>
);

export const CustomAriaLabelAndVerifyAccessibility = ({ customLabel }: { customLabel: string }) => (
    <Notice data-test-id="notice-root" onDismiss={() => {}} aria-label={customLabel}>
        {NOTICE_TEXT}
    </Notice>
);

export const LangOnTheContentElement = () => <Notice lang="fr-CH">{NOTICE_TEXT}</Notice>;
