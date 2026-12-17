/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconPlus } from '@frontify/fondue-icons';

import { Button } from '../../Button/Button';
import { SplitButton } from '../SplitButton';

const SPLIT_BUTTON_TEXT = 'Primary Action';
const ACTION_BUTTON_TEXT = 'Action';
const SPLIT_BUTTON_TEST_ID = 'split-button';

export const BasicSplitButtonWithContentAndAction = () => (
    <SplitButton.Root>
        <SplitButton.Content>{SPLIT_BUTTON_TEXT}</SplitButton.Content>
        <SplitButton.Action>
            <button type="button">{ACTION_BUTTON_TEXT}</button>
        </SplitButton.Action>
    </SplitButton.Root>
);

export const HaveRoleGroup = () => (
    <SplitButton.Root data-test-id={SPLIT_BUTTON_TEST_ID}>
        <SplitButton.Content>{SPLIT_BUTTON_TEXT}</SplitButton.Content>
        <SplitButton.Action>
            <button type="button">{ACTION_BUTTON_TEXT}</button>
        </SplitButton.Action>
    </SplitButton.Root>
);

export const ApplySizeStyles = () => (
    <SplitButton.Root size="large" data-test-id={SPLIT_BUTTON_TEST_ID}>
        <SplitButton.Content>{SPLIT_BUTTON_TEXT}</SplitButton.Content>
        <SplitButton.Action>
            <button type="button">{ACTION_BUTTON_TEXT}</button>
        </SplitButton.Action>
    </SplitButton.Root>
);

export const ApplyEmphasisStyles = () => (
    <SplitButton.Root emphasis="weak" data-test-id={SPLIT_BUTTON_TEST_ID}>
        <SplitButton.Content>{SPLIT_BUTTON_TEXT}</SplitButton.Content>
        <SplitButton.Action>
            <button type="button">{ACTION_BUTTON_TEXT}</button>
        </SplitButton.Action>
    </SplitButton.Root>
);

export const HandleDisabledState = () => (
    <SplitButton.Root disabled data-test-id={SPLIT_BUTTON_TEST_ID}>
        <SplitButton.Content>{SPLIT_BUTTON_TEXT}</SplitButton.Content>
        <SplitButton.Action>
            <button type="button">{ACTION_BUTTON_TEXT}</button>
        </SplitButton.Action>
    </SplitButton.Root>
);

export const ActionSlotWithChildElement = () => (
    <SplitButton.Root data-test-id={SPLIT_BUTTON_TEST_ID}>
        <SplitButton.Content>{SPLIT_BUTTON_TEXT}</SplitButton.Content>
        <SplitButton.Action>
            <Button aspect="square">
                <span>{ACTION_BUTTON_TEXT}</span>
            </Button>
        </SplitButton.Action>
    </SplitButton.Root>
);

export const IconWithTextInContent = () => (
    <SplitButton.Root data-test-id={SPLIT_BUTTON_TEST_ID}>
        <SplitButton.Content>
            <IconPlus size={16} />
            {SPLIT_BUTTON_TEXT}
        </SplitButton.Content>
        <SplitButton.Action>
            <button type="button">{ACTION_BUTTON_TEXT}</button>
        </SplitButton.Action>
    </SplitButton.Root>
);

export const TriggerOnPressWhenContentClicked = ({ onPress }: { onPress: (...args: unknown[]) => void }) => (
    <SplitButton.Root data-test-id={SPLIT_BUTTON_TEST_ID}>
        <SplitButton.Content onPress={onPress}>{SPLIT_BUTTON_TEXT}</SplitButton.Content>
        <SplitButton.Action>
            <button type="button">{ACTION_BUTTON_TEXT}</button>
        </SplitButton.Action>
    </SplitButton.Root>
);

export const CustomAriaLabel = ({ ariaLabel }: { ariaLabel: string }) => (
    <SplitButton.Root aria-label={ariaLabel} data-test-id={SPLIT_BUTTON_TEST_ID}>
        <SplitButton.Content>{SPLIT_BUTTON_TEXT}</SplitButton.Content>
        <SplitButton.Action>
            <button type="button">{ACTION_BUTTON_TEXT}</button>
        </SplitButton.Action>
    </SplitButton.Root>
);

export const AllSizeOptions = ({ size }: { size: 'small' | 'medium' | 'large' }) => (
    <SplitButton.Root size={size} data-test-id={SPLIT_BUTTON_TEST_ID}>
        <SplitButton.Content>{SPLIT_BUTTON_TEXT}</SplitButton.Content>
        <SplitButton.Action>
            <button type="button">{ACTION_BUTTON_TEXT}</button>
        </SplitButton.Action>
    </SplitButton.Root>
);

export const AllEmphasisOptions = ({ emphasis }: { emphasis: 'default' | 'strong' | 'weak' }) => (
    <SplitButton.Root emphasis={emphasis} data-test-id={SPLIT_BUTTON_TEST_ID}>
        <SplitButton.Content>{SPLIT_BUTTON_TEXT}</SplitButton.Content>
        <SplitButton.Action>
            <button type="button">{ACTION_BUTTON_TEXT}</button>
        </SplitButton.Action>
    </SplitButton.Root>
);
