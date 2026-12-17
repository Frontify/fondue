/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Button } from '#/components/Button/Button';
import { RadioList } from '#/components/RadioList/RadioList';
import { SegmentedControl } from '#/components/SegmentedControl/SegmentedControl';
import { Switch } from '#/components/Switch/Switch';
import { TextInput } from '#/components/TextInput/TextInput';

import { Flyout } from '../Flyout';

import { FlyoutWithFocusRedirect } from './FlyoutWithFocusRedirect';
import { FlyoutWithOutsideInteractionBlocked } from './FlyoutWithOutsideInteractionBlocked';

const FLYOUT_CONTENT_TEST_ID = 'fondue-flyout-content';
const FLYOUT_TRIGGER_TEXT = 'Flyout Trigger';
const FLYOUT_BODY_TEXT = 'Flyout Body';
const FLYOUT_HEADER_TEXT = 'Flyout Header';
const FLYOUT_FOOTER_TEXT = 'Flyout Footer';
const FLYOUT_ARIA_LABEL = 'Flyout Label';
const BLOCKED_COUNT_TEST_ID = 'blocked-count';
const TEXT_INPUT_TEST_ID_1 = 'fondue-text-input-1';
const TEXT_INPUT_TEST_ID_2 = 'fondue-text-input-2';
const TEXT_INPUT_TEST_ID_3 = 'fondue-text-input-3';
const AFTER_BUTTON_TEST_ID = 'after-flyout';

export const Trigger = () => (
    <Flyout.Root>
        <Flyout.Trigger>
            <Button>{FLYOUT_TRIGGER_TEXT}</Button>
        </Flyout.Trigger>
        <Flyout.Content>
            <Flyout.Header showCloseButton>{FLYOUT_HEADER_TEXT}</Flyout.Header>
            <Flyout.Body>{FLYOUT_BODY_TEXT}</Flyout.Body>
            <Flyout.Footer>
                <Button>{FLYOUT_FOOTER_TEXT}</Button>
            </Flyout.Footer>
        </Flyout.Content>
    </Flyout.Root>
);

export const NotRenderCloseButtonWhenProp = () => (
    <Flyout.Root open>
        <Flyout.Trigger>
            <Button>{FLYOUT_TRIGGER_TEXT}</Button>
        </Flyout.Trigger>
        <Flyout.Content>
            <Flyout.Header>{FLYOUT_HEADER_TEXT}</Flyout.Header>
            <Flyout.Body>{FLYOUT_BODY_TEXT}</Flyout.Body>
            <Flyout.Footer>
                <Button>{FLYOUT_FOOTER_TEXT}</Button>
            </Flyout.Footer>
        </Flyout.Content>
    </Flyout.Root>
);

export const OnlyFlyoutHeader = () => (
    <Flyout.Root open>
        <Flyout.Trigger>
            <Button>{FLYOUT_TRIGGER_TEXT}</Button>
        </Flyout.Trigger>
        <Flyout.Content>
            <Flyout.Header>{FLYOUT_HEADER_TEXT}</Flyout.Header>
        </Flyout.Content>
    </Flyout.Root>
);

export const OnlyFlyoutBody = () => (
    <Flyout.Root open>
        <Flyout.Trigger>
            <Button>{FLYOUT_TRIGGER_TEXT}</Button>
        </Flyout.Trigger>
        <Flyout.Content>
            <Flyout.Body>{FLYOUT_BODY_TEXT}</Flyout.Body>
        </Flyout.Content>
    </Flyout.Root>
);

export const OnlyFlyoutFooter = () => (
    <Flyout.Root open>
        <Flyout.Trigger>
            <Button>{FLYOUT_TRIGGER_TEXT}</Button>
        </Flyout.Trigger>
        <Flyout.Content>
            <Flyout.Footer>
                <Button>{FLYOUT_FOOTER_TEXT}</Button>
            </Flyout.Footer>
        </Flyout.Content>
    </Flyout.Root>
);

export const CustomContent = () => (
    <Flyout.Root open>
        <Flyout.Trigger>
            <Button>{FLYOUT_TRIGGER_TEXT}</Button>
        </Flyout.Trigger>
        <Flyout.Content>
            <div data-test-id="custom-content" className="tw-bg-[red]">
                {FLYOUT_BODY_TEXT}
            </div>
        </Flyout.Content>
    </Flyout.Root>
);

export const NoPadding = () => (
    <Flyout.Root open>
        <Flyout.Trigger>
            <Button>{FLYOUT_TRIGGER_TEXT}</Button>
        </Flyout.Trigger>
        <Flyout.Content padding="none">
            <Flyout.Header>{FLYOUT_HEADER_TEXT}</Flyout.Header>
            <Flyout.Body>{FLYOUT_BODY_TEXT}</Flyout.Body>
            <Flyout.Footer>
                <Button>{FLYOUT_FOOTER_TEXT}</Button>
            </Flyout.Footer>
        </Flyout.Content>
    </Flyout.Root>
);

export const TightPadding = () => (
    <Flyout.Root open>
        <Flyout.Trigger>
            <Button>{FLYOUT_TRIGGER_TEXT}</Button>
        </Flyout.Trigger>
        <Flyout.Content padding="tight">
            <Flyout.Header>{FLYOUT_HEADER_TEXT}</Flyout.Header>
            <Flyout.Body>{FLYOUT_BODY_TEXT}</Flyout.Body>
            <Flyout.Footer>
                <Button>{FLYOUT_FOOTER_TEXT}</Button>
            </Flyout.Footer>
        </Flyout.Content>
    </Flyout.Root>
);

export const CompactPadding = () => (
    <Flyout.Root open>
        <Flyout.Trigger>
            <Button>{FLYOUT_TRIGGER_TEXT}</Button>
        </Flyout.Trigger>
        <Flyout.Content padding="compact">
            <Flyout.Header>{FLYOUT_HEADER_TEXT}</Flyout.Header>
            <Flyout.Body>{FLYOUT_BODY_TEXT}</Flyout.Body>
            <Flyout.Footer>
                <Button>{FLYOUT_FOOTER_TEXT}</Button>
            </Flyout.Footer>
        </Flyout.Content>
    </Flyout.Root>
);

export const ComfortablePadding = () => (
    <Flyout.Root open>
        <Flyout.Trigger>
            <Button>{FLYOUT_TRIGGER_TEXT}</Button>
        </Flyout.Trigger>
        <Flyout.Content padding="comfortable">
            <Flyout.Header>{FLYOUT_HEADER_TEXT}</Flyout.Header>
            <Flyout.Body>{FLYOUT_BODY_TEXT}</Flyout.Body>
            <Flyout.Footer>
                <Button>{FLYOUT_FOOTER_TEXT}</Button>
            </Flyout.Footer>
        </Flyout.Content>
    </Flyout.Root>
);

export const SpaciousPadding = () => (
    <Flyout.Root open>
        <Flyout.Trigger>
            <Button>{FLYOUT_TRIGGER_TEXT}</Button>
        </Flyout.Trigger>
        <Flyout.Content padding="spacious">
            <Flyout.Header>{FLYOUT_HEADER_TEXT}</Flyout.Header>
            <Flyout.Body>{FLYOUT_BODY_TEXT}</Flyout.Body>
            <Flyout.Footer>
                <Button>{FLYOUT_FOOTER_TEXT}</Button>
            </Flyout.Footer>
        </Flyout.Content>
    </Flyout.Root>
);

export const TriggerCallbackOnOpenAndClose = ({ onOpenChange }: { onOpenChange: (open: boolean) => void }) => (
    <Flyout.Root onOpenChange={onOpenChange}>
        <Flyout.Trigger>
            <Button>{FLYOUT_TRIGGER_TEXT}</Button>
        </Flyout.Trigger>
        <Flyout.Content padding="spacious">
            <Flyout.Header>{FLYOUT_HEADER_TEXT}</Flyout.Header>
            <Flyout.Body>{FLYOUT_BODY_TEXT}</Flyout.Body>
            <Flyout.Footer>
                <Button>{FLYOUT_FOOTER_TEXT}</Button>
            </Flyout.Footer>
        </Flyout.Content>
    </Flyout.Root>
);

export const FocusVisibleInputOnEnterPress = () => (
    <Flyout.Root>
        <Flyout.Trigger>
            <Button>Open flyout</Button>
        </Flyout.Trigger>
        <Flyout.Content>
            <Flyout.Body>
                <TextInput data-test-id={TEXT_INPUT_TEST_ID_1} />
                <TextInput data-test-id={TEXT_INPUT_TEST_ID_2} />
                <TextInput data-test-id={TEXT_INPUT_TEST_ID_3} />
            </Flyout.Body>
        </Flyout.Content>
    </Flyout.Root>
);

export const SpaciousTriggerOffset = () => (
    <Flyout.Root open>
        <Flyout.Trigger>
            <Button>{FLYOUT_TRIGGER_TEXT}</Button>
        </Flyout.Trigger>
        <Flyout.Content triggerOffset="spacious">
            <Flyout.Header showCloseButton>{FLYOUT_HEADER_TEXT}</Flyout.Header>
            <Flyout.Body>{FLYOUT_BODY_TEXT}</Flyout.Body>
            <Flyout.Footer>
                <Button>{FLYOUT_FOOTER_TEXT}</Button>
            </Flyout.Footer>
        </Flyout.Content>
    </Flyout.Root>
);

export const CallOnEscapeKeyDownWhenEscape = ({
    onEscapeKeyDown,
}: {
    onEscapeKeyDown: (event: KeyboardEvent) => void;
}) => (
    <Flyout.Root open>
        <Flyout.Trigger>
            <Button>{FLYOUT_TRIGGER_TEXT}</Button>
        </Flyout.Trigger>
        <Flyout.Content data-test-id={FLYOUT_CONTENT_TEST_ID} onEscapeKeyDown={onEscapeKeyDown}>
            <Flyout.Header>{FLYOUT_HEADER_TEXT}</Flyout.Header>
            <Flyout.Body>{FLYOUT_BODY_TEXT}</Flyout.Body>
        </Flyout.Content>
    </Flyout.Root>
);

export const PreventFlyoutCloseWhenOnEscapeKeyDown = ({
    onEscapeKeyDown,
}: {
    onEscapeKeyDown: (...args: unknown[]) => void;
}) => (
    <Flyout.Root open>
        <Flyout.Trigger>
            <Button>{FLYOUT_TRIGGER_TEXT}</Button>
        </Flyout.Trigger>
        <Flyout.Content
            data-test-id={FLYOUT_CONTENT_TEST_ID}
            onEscapeKeyDown={(event) => {
                event.preventDefault();
                onEscapeKeyDown(event);
            }}
        >
            <Flyout.Header>{FLYOUT_HEADER_TEXT}</Flyout.Header>
            <Flyout.Body>{FLYOUT_BODY_TEXT}</Flyout.Body>
        </Flyout.Content>
    </Flyout.Root>
);

export const CallOnCloseAutoFocusWhenTheFlyout = ({
    onCloseAutoFocus,
}: {
    onCloseAutoFocus: (event: Event) => void;
}) => (
    <Flyout.Root>
        <Flyout.Trigger>
            <Button>{FLYOUT_TRIGGER_TEXT}</Button>
        </Flyout.Trigger>
        <Flyout.Content onCloseAutoFocus={onCloseAutoFocus}>
            <Flyout.Body>{FLYOUT_BODY_TEXT}</Flyout.Body>
        </Flyout.Content>
    </Flyout.Root>
);

export const AllowRedirectingFocusWhenOnCloseAutoFocus = () => (
    <FlyoutWithFocusRedirect focusTargetTestId="focus-target" />
);

export const CallOnInteractOutsideAndCloseWhenClicking = ({
    onInteractOutside,
}: {
    onInteractOutside: (event: Event) => void;
}) => (
    <Flyout.Root>
        <Flyout.Trigger>
            <Button>{FLYOUT_TRIGGER_TEXT}</Button>
        </Flyout.Trigger>
        <Flyout.Content onInteractOutside={onInteractOutside}>
            <Flyout.Body>{FLYOUT_BODY_TEXT}</Flyout.Body>
        </Flyout.Content>
    </Flyout.Root>
);

export const KeepTheFlyoutOpenWhenOnInteractOutside = () => (
    <FlyoutWithOutsideInteractionBlocked blockedCountTestId={BLOCKED_COUNT_TEST_ID} />
);

export const SetAriaLabelOnTheFlyoutContent = () => (
    <Flyout.Root>
        <Flyout.Trigger>
            <Button>{FLYOUT_TRIGGER_TEXT}</Button>
        </Flyout.Trigger>
        <Flyout.Content aria-label={FLYOUT_ARIA_LABEL}>
            <Flyout.Body>{FLYOUT_BODY_TEXT}</Flyout.Body>
        </Flyout.Content>
    </Flyout.Root>
);

export const WrapShiftTabFromASegmentedControlItem = () => (
    <div>
        <Flyout.Root>
            <Flyout.Trigger>
                <Button>{FLYOUT_TRIGGER_TEXT}</Button>
            </Flyout.Trigger>
            <Flyout.Content>
                <Flyout.Body>
                    <SegmentedControl.Root defaultValue="M" aria-label="Size">
                        <SegmentedControl.Item value="S">S</SegmentedControl.Item>
                        <SegmentedControl.Item value="M">M</SegmentedControl.Item>
                        <SegmentedControl.Item value="L">L</SegmentedControl.Item>
                    </SegmentedControl.Root>
                    <Switch aria-label="Labels" data-test-id="flyout-switch" />
                </Flyout.Body>
            </Flyout.Content>
        </Flyout.Root>
        <button type="button" data-test-id={AFTER_BUTTON_TEST_ID}>
            After
        </button>
    </div>
);

export const WrapShiftTabFromARadioListRadio = () => (
    <div>
        <Flyout.Root>
            <Flyout.Trigger>
                <Button>{FLYOUT_TRIGGER_TEXT}</Button>
            </Flyout.Trigger>
            <Flyout.Content>
                <Flyout.Body>
                    <RadioList.Root value="a" aria-label="Options">
                        <RadioList.RadioButton id="radio-a" value="a" aria-label="Option A" />
                        <RadioList.RadioButton id="radio-b" value="b" aria-label="Option B" />
                    </RadioList.Root>
                    <Button data-test-id="flyout-last-button">Last</Button>
                </Flyout.Body>
            </Flyout.Content>
        </Flyout.Root>
        <button type="button" data-test-id={AFTER_BUTTON_TEST_ID}>
            After
        </button>
    </div>
);

export const KeepShiftTabAndTabWrappingBetweenPlain = () => (
    <div>
        <Flyout.Root>
            <Flyout.Trigger>
                <Button>{FLYOUT_TRIGGER_TEXT}</Button>
            </Flyout.Trigger>
            <Flyout.Content>
                <Flyout.Body>
                    <Button data-test-id="flyout-button-a">A</Button>
                    <Button data-test-id="flyout-button-b">B</Button>
                </Flyout.Body>
            </Flyout.Content>
        </Flyout.Root>
        <button type="button" data-test-id={AFTER_BUTTON_TEST_ID}>
            After
        </button>
    </div>
);

export const KeepFocusOnTheSelectedItem = () => (
    <div>
        <Flyout.Root>
            <Flyout.Trigger>
                <Button>{FLYOUT_TRIGGER_TEXT}</Button>
            </Flyout.Trigger>
            <Flyout.Content>
                <Flyout.Body>
                    <SegmentedControl.Root defaultValue="M" aria-label="Size">
                        <SegmentedControl.Item value="S">S</SegmentedControl.Item>
                        <SegmentedControl.Item value="M">M</SegmentedControl.Item>
                        <SegmentedControl.Item value="L">L</SegmentedControl.Item>
                    </SegmentedControl.Root>
                </Flyout.Body>
            </Flyout.Content>
        </Flyout.Root>
        <button type="button" data-test-id={AFTER_BUTTON_TEST_ID}>
            After
        </button>
    </div>
);
