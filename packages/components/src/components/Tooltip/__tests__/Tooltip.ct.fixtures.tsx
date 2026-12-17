/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Button } from '#/components/Button/Button';

import { Tooltip } from '../Tooltip';

const TOOLTIP_TRIGGER_TEST_ID = 'fondue-tooltip-trigger';
const TOOLTIP_CONTENT_TEST_ID = 'fondue-tooltip-content';
const TOOLTIP_TEXT =
    'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.';
const BUTTON_TEST_ID = 'fondue-button';

export const Default = () => (
    <Tooltip.Root>
        <Tooltip.Trigger data-test-id={TOOLTIP_TRIGGER_TEST_ID}>
            <Button>Hover over me!</Button>
        </Tooltip.Trigger>
        <Tooltip.Content>{TOOLTIP_TEXT}</Tooltip.Content>
    </Tooltip.Root>
);

export const AppearOnHover = () => (
    <Tooltip.Root>
        <Tooltip.Trigger data-test-id={TOOLTIP_TRIGGER_TEST_ID}>
            <Button>Hover over me!</Button>
        </Tooltip.Trigger>
        <Tooltip.Content data-test-id={TOOLTIP_CONTENT_TEST_ID}>{TOOLTIP_TEXT}</Tooltip.Content>
    </Tooltip.Root>
);

export const HaveCorrectPaddingSpacious = () => (
    <Tooltip.Root>
        <Tooltip.Trigger data-test-id={TOOLTIP_TRIGGER_TEST_ID}>
            <Button>Hover over me!</Button>
        </Tooltip.Trigger>
        <Tooltip.Content data-test-id={TOOLTIP_CONTENT_TEST_ID} padding="spacious">
            {TOOLTIP_TEXT}
        </Tooltip.Content>
    </Tooltip.Root>
);

export const HaveCorrectPaddingCompact = () => (
    <Tooltip.Root>
        <Tooltip.Trigger data-test-id={TOOLTIP_TRIGGER_TEST_ID}>
            <Button>Hover over me!</Button>
        </Tooltip.Trigger>
        <Tooltip.Content data-test-id={TOOLTIP_CONTENT_TEST_ID} padding="compact">
            {TOOLTIP_TEXT}
        </Tooltip.Content>
    </Tooltip.Root>
);

export const HaveCustomMaxWidth = () => (
    <Tooltip.Root>
        <Tooltip.Trigger data-test-id={TOOLTIP_TRIGGER_TEST_ID}>
            <Button>Hover over me!</Button>
        </Tooltip.Trigger>
        <Tooltip.Content data-test-id={TOOLTIP_CONTENT_TEST_ID} maxWidth="400px">
            {TOOLTIP_TEXT}
        </Tooltip.Content>
    </Tooltip.Root>
);

export const ShowOnCorrectDefaultSideTop = () => (
    <div style={{ margin: 250 }}>
        <Tooltip.Root enterDelay={0}>
            <Tooltip.Trigger data-test-id={TOOLTIP_TRIGGER_TEST_ID}>
                <Button>Hover over me!</Button>
            </Tooltip.Trigger>
            <Tooltip.Content data-test-id={TOOLTIP_CONTENT_TEST_ID}>{TOOLTIP_TEXT}</Tooltip.Content>
        </Tooltip.Root>
        ,
    </div>
);

export const ShowOnCustomSideTop = () => (
    <div style={{ margin: 250 }}>
        <Tooltip.Root>
            <Tooltip.Trigger data-test-id={TOOLTIP_TRIGGER_TEST_ID}>
                <Button>Hover over me!</Button>
            </Tooltip.Trigger>
            <Tooltip.Content side="top" data-test-id={TOOLTIP_CONTENT_TEST_ID}>
                {TOOLTIP_TEXT}
            </Tooltip.Content>
        </Tooltip.Root>
        ,
    </div>
);

export const ShowOnCustomSideBottom = () => (
    <div style={{ margin: 250 }}>
        <Tooltip.Root>
            <Tooltip.Trigger data-test-id={TOOLTIP_TRIGGER_TEST_ID}>
                <Button>Hover over me!</Button>
            </Tooltip.Trigger>
            <Tooltip.Content side="bottom" data-test-id={TOOLTIP_CONTENT_TEST_ID}>
                {TOOLTIP_TEXT}
            </Tooltip.Content>
        </Tooltip.Root>
        ,
    </div>
);

export const ShowOnCustomSideLeft = () => (
    <div style={{ margin: 250 }}>
        <Tooltip.Root>
            <Tooltip.Trigger data-test-id={TOOLTIP_TRIGGER_TEST_ID}>
                <Button>Hover over me!</Button>
            </Tooltip.Trigger>
            <Tooltip.Content side="left" data-test-id={TOOLTIP_CONTENT_TEST_ID}>
                {TOOLTIP_TEXT}
            </Tooltip.Content>
        </Tooltip.Root>
        ,
    </div>
);

export const ShowOnCustomSideRight = () => (
    <div style={{ margin: 250 }}>
        <Tooltip.Root>
            <Tooltip.Trigger data-test-id={TOOLTIP_TRIGGER_TEST_ID}>
                <Button>Hover over me!</Button>
            </Tooltip.Trigger>
            <Tooltip.Content side="right" data-test-id={TOOLTIP_CONTENT_TEST_ID}>
                {TOOLTIP_TEXT}
            </Tooltip.Content>
        </Tooltip.Root>
        ,
    </div>
);

export const DetectLeftCollisionAndShowOnTheRight = () => (
    <Tooltip.Root>
        <Tooltip.Trigger data-test-id={TOOLTIP_TRIGGER_TEST_ID}>
            <Button>Hover over me!</Button>
        </Tooltip.Trigger>
        <Tooltip.Content side="left" data-test-id={TOOLTIP_CONTENT_TEST_ID}>
            {TOOLTIP_TEXT}
        </Tooltip.Content>
    </Tooltip.Root>
);

export const DetectTopCollisionAndShowOnTheBottom = () => (
    <Tooltip.Root>
        <Tooltip.Trigger data-test-id={TOOLTIP_TRIGGER_TEST_ID}>
            <Button>Hover over me!</Button>
        </Tooltip.Trigger>
        <Tooltip.Content side="top" data-test-id={TOOLTIP_CONTENT_TEST_ID}>
            {TOOLTIP_TEXT}
        </Tooltip.Content>
    </Tooltip.Root>
);

export const AllowForExternalControlOfOpenState = () => (
    <Tooltip.Root open>
        <Tooltip.Trigger data-test-id={TOOLTIP_TRIGGER_TEST_ID}>
            <Button>Hover over me!</Button>
        </Tooltip.Trigger>
        <Tooltip.Content side="top" data-test-id={TOOLTIP_CONTENT_TEST_ID}>
            {TOOLTIP_TEXT}
        </Tooltip.Content>
    </Tooltip.Root>
);

export const TriggerCallbackOnOpenStateChange = ({ onOpenChange }: { onOpenChange: (open: boolean) => void }) => (
    <Tooltip.Root onOpenChange={onOpenChange} enterDelay={0}>
        <Tooltip.Trigger data-test-id={TOOLTIP_TRIGGER_TEST_ID}>
            <Button>Hover over me!</Button>
        </Tooltip.Trigger>
        <Tooltip.Content side="top" data-test-id={TOOLTIP_CONTENT_TEST_ID}>
            {TOOLTIP_TEXT}
        </Tooltip.Content>
    </Tooltip.Root>
);

export const NotSubmitFormWhenClickingTooltipTrigger = ({ onSubmit }: { onSubmit: (...args: unknown[]) => void }) => (
    <form onSubmit={onSubmit}>
        <Tooltip.Root>
            <Tooltip.Trigger data-test-id={TOOLTIP_TRIGGER_TEST_ID}>Click me in form</Tooltip.Trigger>
            <Tooltip.Content data-test-id={TOOLTIP_CONTENT_TEST_ID}>{TOOLTIP_TEXT}</Tooltip.Content>
        </Tooltip.Root>
    </form>
);

export const SubmitFormWhenClickingTooltipTrigger = ({ onSubmit }: { onSubmit: (...args: unknown[]) => void }) => (
    <form onSubmit={onSubmit}>
        <Tooltip.Root>
            <Tooltip.Trigger asChild>
                <Button data-test-id={BUTTON_TEST_ID} type="submit">
                    Click me in form
                </Button>
            </Tooltip.Trigger>
            <Tooltip.Content data-test-id={TOOLTIP_CONTENT_TEST_ID}>{TOOLTIP_TEXT}</Tooltip.Content>
        </Tooltip.Root>
    </form>
);

export const CloseWhenThePointerEntersAnIframe = () => (
    <Tooltip.Root enterDelay={0}>
        <Tooltip.Trigger data-test-id={TOOLTIP_TRIGGER_TEST_ID}>
            <Button>Hover over me!</Button>
        </Tooltip.Trigger>
        <Tooltip.Content data-test-id={TOOLTIP_CONTENT_TEST_ID}>{TOOLTIP_TEXT}</Tooltip.Content>
    </Tooltip.Root>
);

export const LangOnTheTooltipContent = () => (
    <Tooltip.Root>
        <Tooltip.Trigger data-test-id={TOOLTIP_TRIGGER_TEST_ID}>
            <Button>Hover over me!</Button>
        </Tooltip.Trigger>
        <Tooltip.Content data-test-id={TOOLTIP_CONTENT_TEST_ID} lang="fr-CH">
            {TOOLTIP_TEXT}
        </Tooltip.Content>
    </Tooltip.Root>
);
