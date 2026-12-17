/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Button } from '#/components/Button/Button';
import { Dropdown } from '#/components/Dropdown/Dropdown';
import { TextInput } from '#/components/TextInput/TextInput';
import { Tooltip } from '#/components/Tooltip/Tooltip';

import { Dialog } from '../Dialog';

import { DialogWithCustomContainer } from './DialogWithCustomContainer';

const DIALOG_TRIGGER_TEXT = 'Click Me';
const DIALOG_TRIGGER_TEST_ID = 'fondue-dialog-trigger';
const DIALOG_HEADER_TEXT = 'Dialog Header';
const DIALOG_HEADER_TEST_ID = 'fondue-dialog-header';
const DIALOG_BODY_TEXT = 'Dialog Body';
const DIALOG_BODY_TEST_ID = 'fondue-dialog-body';
const DIALOG_FOOTER_TEXT = 'Dialog Footer';
const DIALOG_FOOTER_TEST_ID = 'fondue-dialog-footer';
const DIALOG_CONTENT_TEST_ID = 'fondue-dialog-content';
const DIALOG_SIDE_CONTENT_TEST_ID = 'fondue-dialog-side-content';
const TEXT_INPUT_TEST_ID_1 = 'fondue-text-input-1';
const TEXT_INPUT_TEST_ID_2 = 'fondue-text-input-2';
const TEXT_INPUT_TEST_ID_3 = 'fondue-text-input-3';

export const Default = () => (
    <Dialog.Root>
        <Dialog.Trigger data-test-id={DIALOG_TRIGGER_TEST_ID}>
            <Button>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>
        <Dialog.Content data-test-id={DIALOG_CONTENT_TEST_ID}>
            <Dialog.SideContent data-test-id={DIALOG_SIDE_CONTENT_TEST_ID}>
                <div className="tw-bg-success tw-h-full tw-w-full"></div>
            </Dialog.SideContent>
            <Dialog.Header data-test-id={DIALOG_HEADER_TEST_ID}>{DIALOG_HEADER_TEXT}</Dialog.Header>
            <Dialog.Body data-test-id={DIALOG_BODY_TEST_ID}>{DIALOG_BODY_TEXT}</Dialog.Body>
            <Dialog.Footer data-test-id={DIALOG_FOOTER_TEST_ID}>{DIALOG_FOOTER_TEXT}</Dialog.Footer>
        </Dialog.Content>
    </Dialog.Root>
);

export const NoPadding = () => (
    <Dialog.Root open>
        <Dialog.Trigger data-test-id={DIALOG_TRIGGER_TEST_ID}>
            <Button>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>
        <Dialog.Content data-test-id={DIALOG_CONTENT_TEST_ID}>
            <Dialog.Header padding="none" data-test-id={DIALOG_HEADER_TEST_ID}>
                {DIALOG_HEADER_TEXT}
            </Dialog.Header>
            <Dialog.Body padding="none" data-test-id={DIALOG_BODY_TEST_ID}>
                {DIALOG_BODY_TEXT}
            </Dialog.Body>
            <Dialog.Footer padding="none" data-test-id={DIALOG_FOOTER_TEST_ID}>
                {DIALOG_FOOTER_TEXT}
            </Dialog.Footer>
        </Dialog.Content>
    </Dialog.Root>
);

export const TightPadding = () => (
    <Dialog.Root open>
        <Dialog.Trigger data-test-id={DIALOG_TRIGGER_TEST_ID}>
            <Button>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>
        <Dialog.Content data-test-id={DIALOG_CONTENT_TEST_ID}>
            <Dialog.Header padding="tight" data-test-id={DIALOG_HEADER_TEST_ID}>
                {DIALOG_HEADER_TEXT}
            </Dialog.Header>
            <Dialog.Body padding="tight" data-test-id={DIALOG_BODY_TEST_ID}>
                {DIALOG_BODY_TEXT}
            </Dialog.Body>
            <Dialog.Footer padding="tight" data-test-id={DIALOG_FOOTER_TEST_ID}>
                {DIALOG_FOOTER_TEXT}
            </Dialog.Footer>
        </Dialog.Content>
    </Dialog.Root>
);

export const CompactPadding = () => (
    <Dialog.Root open>
        <Dialog.Trigger data-test-id={DIALOG_TRIGGER_TEST_ID}>
            <Button>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>
        <Dialog.Content data-test-id={DIALOG_CONTENT_TEST_ID}>
            <Dialog.Header padding="compact" data-test-id={DIALOG_HEADER_TEST_ID}>
                {DIALOG_HEADER_TEXT}
            </Dialog.Header>
            <Dialog.Body padding="compact" data-test-id={DIALOG_BODY_TEST_ID}>
                {DIALOG_BODY_TEXT}
            </Dialog.Body>
            <Dialog.Footer padding="compact" data-test-id={DIALOG_FOOTER_TEST_ID}>
                {DIALOG_FOOTER_TEXT}
            </Dialog.Footer>
        </Dialog.Content>
    </Dialog.Root>
);

export const ComfortablePadding = () => (
    <Dialog.Root open>
        <Dialog.Trigger data-test-id={DIALOG_TRIGGER_TEST_ID}>
            <Button>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>
        <Dialog.Content data-test-id={DIALOG_CONTENT_TEST_ID}>
            <Dialog.Header padding="comfortable" data-test-id={DIALOG_HEADER_TEST_ID}>
                {DIALOG_HEADER_TEXT}
            </Dialog.Header>
            <Dialog.Body padding="comfortable" data-test-id={DIALOG_BODY_TEST_ID}>
                {DIALOG_BODY_TEXT}
            </Dialog.Body>
            <Dialog.Footer padding="comfortable" data-test-id={DIALOG_FOOTER_TEST_ID}>
                <Button>{DIALOG_FOOTER_TEXT}</Button>
            </Dialog.Footer>
        </Dialog.Content>
    </Dialog.Root>
);

export const SpaciousPadding = () => (
    <Dialog.Root open>
        <Dialog.Trigger data-test-id={DIALOG_TRIGGER_TEST_ID}>
            <Button>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>
        <Dialog.Content data-test-id={DIALOG_CONTENT_TEST_ID}>
            <Dialog.Header padding="spacious" data-test-id={DIALOG_HEADER_TEST_ID}>
                {DIALOG_HEADER_TEXT}
            </Dialog.Header>
            <Dialog.Body padding="spacious" data-test-id={DIALOG_BODY_TEST_ID}>
                {DIALOG_BODY_TEXT}
            </Dialog.Body>
            <Dialog.Footer padding="spacious" data-test-id={DIALOG_FOOTER_TEST_ID}>
                <Button>{DIALOG_FOOTER_TEXT}</Button>
            </Dialog.Footer>
        </Dialog.Content>
    </Dialog.Root>
);

export const TriggerElement = () => (
    <Dialog.Root>
        <Dialog.Trigger data-test-id={DIALOG_TRIGGER_TEST_ID}>
            <Button>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>
        <Dialog.Content data-test-id={DIALOG_CONTENT_TEST_ID}>
            <Dialog.SideContent data-test-id={DIALOG_SIDE_CONTENT_TEST_ID}>
                <div className="tw-bg-success tw-h-full tw-w-full"></div>
            </Dialog.SideContent>
            <Dialog.Header data-test-id={DIALOG_HEADER_TEST_ID}>{DIALOG_HEADER_TEXT}</Dialog.Header>
            <Dialog.Body data-test-id={DIALOG_BODY_TEST_ID}>{DIALOG_BODY_TEXT}</Dialog.Body>
            <Dialog.Footer data-test-id={DIALOG_FOOTER_TEST_ID}>
                <div className="tw-flex tw-h-fit tw-justify-end tw-gap-2">
                    <Button>{DIALOG_FOOTER_TEXT}</Button>
                </div>
            </Dialog.Footer>
        </Dialog.Content>
    </Dialog.Root>
);

export const OpenShowOpenFromProp = () => (
    <Dialog.Root open>
        <Dialog.Trigger data-test-id={DIALOG_TRIGGER_TEST_ID}>
            <Button>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>
        <Dialog.Content data-test-id={DIALOG_CONTENT_TEST_ID}>
            <Dialog.SideContent data-test-id={DIALOG_SIDE_CONTENT_TEST_ID}>
                <div className="tw-bg-success tw-h-full tw-w-full"></div>
            </Dialog.SideContent>
            <Dialog.Header data-test-id={DIALOG_HEADER_TEST_ID}>{DIALOG_HEADER_TEXT}</Dialog.Header>
            <Dialog.Body data-test-id={DIALOG_BODY_TEST_ID}>{DIALOG_BODY_TEXT}</Dialog.Body>
            <Dialog.Footer data-test-id={DIALOG_FOOTER_TEST_ID}>
                <div className="tw-flex tw-h-fit tw-justify-end tw-gap-2">
                    <Button>{DIALOG_FOOTER_TEXT}</Button>
                </div>
            </Dialog.Footer>
        </Dialog.Content>
    </Dialog.Root>
);

export const CallEventHandlerOnOpenAndClose = ({ onOpenChange }: { onOpenChange: (open: boolean) => void }) => (
    <Dialog.Root onOpenChange={onOpenChange}>
        <Dialog.Trigger data-test-id={DIALOG_TRIGGER_TEST_ID}>
            <Button>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>
        <Dialog.Content data-test-id={DIALOG_CONTENT_TEST_ID}>
            <Dialog.SideContent data-test-id={DIALOG_SIDE_CONTENT_TEST_ID}>
                <div className="tw-bg-success tw-h-full tw-w-full"></div>
            </Dialog.SideContent>
            <Dialog.Header data-test-id={DIALOG_HEADER_TEST_ID}>{DIALOG_HEADER_TEXT}</Dialog.Header>
            <Dialog.Body data-test-id={DIALOG_BODY_TEST_ID}>{DIALOG_BODY_TEXT}</Dialog.Body>
            <Dialog.Footer data-test-id={DIALOG_FOOTER_TEST_ID}>
                <div className="tw-flex tw-h-fit tw-justify-end tw-gap-2">
                    <Button>{DIALOG_FOOTER_TEXT}</Button>
                </div>
            </Dialog.Footer>
        </Dialog.Content>
    </Dialog.Root>
);

export const HeaderCloseButtonAsASingleTabStop = () => (
    <Dialog.Root>
        <Dialog.Trigger>
            <Button data-test-id={DIALOG_TRIGGER_TEST_ID}>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>
        <Dialog.Content data-test-id={DIALOG_CONTENT_TEST_ID}>
            <Dialog.Header data-test-id={DIALOG_HEADER_TEST_ID}>{DIALOG_HEADER_TEXT}</Dialog.Header>
            <Dialog.Body data-test-id={DIALOG_BODY_TEST_ID}>{DIALOG_BODY_TEXT}</Dialog.Body>
        </Dialog.Content>
    </Dialog.Root>
);

export const FocusVisibleInputOnEnterPress = () => (
    <Dialog.Root>
        <Dialog.Trigger>
            <Button>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>
        <Dialog.Content>
            <Dialog.Body>
                <TextInput data-test-id={TEXT_INPUT_TEST_ID_1} />
                <TextInput data-test-id={TEXT_INPUT_TEST_ID_2} />
                <TextInput data-test-id={TEXT_INPUT_TEST_ID_3} />
            </Dialog.Body>
        </Dialog.Content>
    </Dialog.Root>
);

export const BordersOnFooterAndHeaderByDefault = () => (
    <Dialog.Root open>
        <Dialog.Trigger>
            <Button>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>
        <Dialog.Content>
            <Dialog.Header data-test-id={DIALOG_HEADER_TEST_ID}>{DIALOG_HEADER_TEXT}</Dialog.Header>
            <Dialog.Body data-test-id={DIALOG_BODY_TEST_ID}>{DIALOG_BODY_TEXT}</Dialog.Body>
            <Dialog.Footer data-test-id={DIALOG_FOOTER_TEST_ID}>{DIALOG_FOOTER_TEXT}</Dialog.Footer>
        </Dialog.Content>
    </Dialog.Root>
);

export const NotRenderBordersWhenShowBorderIsFalse = () => (
    <Dialog.Root open>
        <Dialog.Trigger>
            <Button>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>
        <Dialog.Content>
            <Dialog.Header showBorder={false} data-test-id={DIALOG_HEADER_TEST_ID}>
                {DIALOG_HEADER_TEXT}
            </Dialog.Header>
            <Dialog.Body data-test-id={DIALOG_BODY_TEST_ID}>{DIALOG_BODY_TEXT}</Dialog.Body>
            <Dialog.Footer showBorder={false} data-test-id={DIALOG_FOOTER_TEST_ID}>
                {DIALOG_FOOTER_TEXT}
            </Dialog.Footer>
        </Dialog.Content>
    </Dialog.Root>
);

export const HaveItsContentToExpandToMaxWidth = () => (
    <Dialog.Root open>
        <Dialog.Trigger>
            <Button>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>

        <Dialog.Content maxWidth="810px">
            <Dialog.Header showBorder={false} data-test-id={DIALOG_HEADER_TEST_ID}>
                <Dialog.Title>{DIALOG_HEADER_TEXT}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body data-test-id={DIALOG_BODY_TEST_ID}>
                <div style={{ width: '1234px' }}>Content</div>
            </Dialog.Body>
        </Dialog.Content>
    </Dialog.Root>
);

export const FitSizeByDefault = () => (
    <Dialog.Root open>
        <Dialog.Trigger>
            <Button>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>
        <Dialog.Content data-test-id={DIALOG_CONTENT_TEST_ID}>
            <Dialog.Header data-test-id={DIALOG_HEADER_TEST_ID}>{DIALOG_HEADER_TEXT}</Dialog.Header>
            <Dialog.Body data-test-id={DIALOG_BODY_TEST_ID}>{DIALOG_BODY_TEXT}</Dialog.Body>
        </Dialog.Content>
    </Dialog.Root>
);

export const FullscreenSize = () => (
    <Dialog.Root open>
        <Dialog.Trigger>
            <Button>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>
        <Dialog.Content size="fullscreen" data-test-id={DIALOG_CONTENT_TEST_ID}>
            <Dialog.Header data-test-id={DIALOG_HEADER_TEST_ID}>{DIALOG_HEADER_TEXT}</Dialog.Header>
            <Dialog.Body data-test-id={DIALOG_BODY_TEST_ID}>{DIALOG_BODY_TEXT}</Dialog.Body>
        </Dialog.Content>
    </Dialog.Root>
);

export const FocusFirstInputInBodyWhenDialogOpens = () => (
    <Dialog.Root>
        <Dialog.Trigger>
            <Button>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>
        <Dialog.Content>
            <Dialog.Header>{DIALOG_HEADER_TEXT}</Dialog.Header>
            <Dialog.Body>
                <input data-test-id={TEXT_INPUT_TEST_ID_1} />
            </Dialog.Body>
        </Dialog.Content>
    </Dialog.Root>
);

export const NotFocusTheTooltipTriggerWhenDialogOpens = () => (
    <Dialog.Root>
        <Dialog.Trigger>
            <Button>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>
        <Dialog.Content>
            <Dialog.Header>{DIALOG_HEADER_TEXT}</Dialog.Header>
            <Dialog.Body>
                <Tooltip.Root>
                    <Tooltip.Trigger data-test-id="tooltip-trigger">Tooltip Trigger</Tooltip.Trigger>
                    <Tooltip.Content side="right" padding="compact">
                        Tooltip Content
                    </Tooltip.Content>
                </Tooltip.Root>
                <input data-test-id={TEXT_INPUT_TEST_ID_1} />
            </Dialog.Body>
        </Dialog.Content>
    </Dialog.Root>
);

export const FocusFirstButtonInFooterWhenBody = () => (
    <Dialog.Root>
        <Dialog.Trigger>
            <Button>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>
        <Dialog.Content>
            <Dialog.Header>{DIALOG_HEADER_TEXT}</Dialog.Header>
            <Dialog.Body>
                <p>Just some text, no focusable elements</p>
            </Dialog.Body>
            <Dialog.Footer>
                <Button data-test-id="footer-button-1">Cancel</Button>
                <Button data-test-id="footer-button-2">Submit</Button>
            </Dialog.Footer>
        </Dialog.Content>
    </Dialog.Root>
);

export const CallOnEscapeKeyDownWhenEscape = ({
    onEscapeKeyDown,
}: {
    onEscapeKeyDown: (event: KeyboardEvent) => void;
}) => (
    <Dialog.Root open>
        <Dialog.Trigger>
            <Button>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>
        <Dialog.Content data-test-id={DIALOG_CONTENT_TEST_ID} onEscapeKeyDown={onEscapeKeyDown}>
            <Dialog.Header>{DIALOG_HEADER_TEXT}</Dialog.Header>
            <Dialog.Body>{DIALOG_BODY_TEXT}</Dialog.Body>
        </Dialog.Content>
    </Dialog.Root>
);

export const PreventDialogCloseWhenOnEscapeKeyDown = ({
    onEscapeKeyDown,
}: {
    onEscapeKeyDown: (...args: unknown[]) => void;
}) => (
    <Dialog.Root open>
        <Dialog.Trigger>
            <Button>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>
        <Dialog.Content
            data-test-id={DIALOG_CONTENT_TEST_ID}
            onEscapeKeyDown={(event) => {
                event.preventDefault();
                onEscapeKeyDown(event);
            }}
        >
            <Dialog.Header>{DIALOG_HEADER_TEXT}</Dialog.Header>
            <Dialog.Body>{DIALOG_BODY_TEXT}</Dialog.Body>
        </Dialog.Content>
    </Dialog.Root>
);

export const CloseNestedDropdownBeforeDialogWhenEscape = () => (
    <Dialog.Root>
        <Dialog.Trigger data-test-id="dialog-trigger">
            <Button>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>
        <Dialog.Content data-test-id={DIALOG_CONTENT_TEST_ID}>
            <Dialog.Header>{DIALOG_HEADER_TEXT}</Dialog.Header>
            <Dialog.Body>
                <Dropdown.Root>
                    <Dropdown.Trigger>
                        <Button data-test-id="nested-dropdown-trigger">Open Dropdown</Button>
                    </Dropdown.Trigger>
                    <Dropdown.Content data-test-id="nested-dropdown-content">
                        <Dropdown.Item onSelect={() => {}}>Item 1</Dropdown.Item>
                        <Dropdown.Item onSelect={() => {}}>Item 2</Dropdown.Item>
                    </Dropdown.Content>
                </Dropdown.Root>
            </Dialog.Body>
        </Dialog.Content>
    </Dialog.Root>
);

export const NotCloseOnEscapeWhenDismissableIsFalse = () => (
    <Dialog.Root open dismissable={false}>
        <Dialog.Trigger>
            <Button>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>
        <Dialog.Content data-test-id={DIALOG_CONTENT_TEST_ID}>
            <Dialog.Header>{DIALOG_HEADER_TEXT}</Dialog.Header>
            <Dialog.Body>{DIALOG_BODY_TEXT}</Dialog.Body>
        </Dialog.Content>
    </Dialog.Root>
);

export const NotCloseOnUnderlayClickWhenDismissable = () => (
    <Dialog.Root open dismissable={false} modal>
        <Dialog.Trigger>
            <Button>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>
        <Dialog.Content data-test-id={DIALOG_CONTENT_TEST_ID} showUnderlay>
            <Dialog.Header>{DIALOG_HEADER_TEXT}</Dialog.Header>
            <Dialog.Body>{DIALOG_BODY_TEXT}</Dialog.Body>
        </Dialog.Content>
    </Dialog.Root>
);

export const StillCloseViaDialogCloseWhenDismissable = () => (
    <Dialog.Root dismissable={false}>
        <Dialog.Trigger data-test-id={DIALOG_TRIGGER_TEST_ID}>
            <Button>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>
        <Dialog.Content data-test-id={DIALOG_CONTENT_TEST_ID}>
            <Dialog.Header data-test-id={DIALOG_HEADER_TEST_ID}>{DIALOG_HEADER_TEXT}</Dialog.Header>
            <Dialog.Body>{DIALOG_BODY_TEXT}</Dialog.Body>
        </Dialog.Content>
    </Dialog.Root>
);

export const ForwardOnEscapeKeyDownWhenDismissable = ({
    onEscapeKeyDown,
}: {
    onEscapeKeyDown: (event: KeyboardEvent) => void;
}) => (
    <Dialog.Root open dismissable={false}>
        <Dialog.Trigger>
            <Button>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>
        <Dialog.Content data-test-id={DIALOG_CONTENT_TEST_ID} onEscapeKeyDown={onEscapeKeyDown}>
            <Dialog.Header>{DIALOG_HEADER_TEXT}</Dialog.Header>
            <Dialog.Body>{DIALOG_BODY_TEXT}</Dialog.Body>
        </Dialog.Content>
    </Dialog.Root>
);

export const CloseInnerDialogBeforeOuterDialogWhenEscape = ({
    outerOnEscapeKeyDown,
    innerOnEscapeKeyDown,
}: {
    outerOnEscapeKeyDown: (event: KeyboardEvent) => void;
    innerOnEscapeKeyDown: (event: KeyboardEvent) => void;
}) => (
    <Dialog.Root>
        <Dialog.Trigger data-test-id="outer-dialog-trigger">
            <Button>{DIALOG_TRIGGER_TEXT}</Button>
        </Dialog.Trigger>
        <Dialog.Content data-test-id="outer-dialog-content" onEscapeKeyDown={outerOnEscapeKeyDown}>
            <Dialog.Header>Outer Dialog</Dialog.Header>
            <Dialog.Body>
                <Dialog.Root>
                    <Dialog.Trigger data-test-id="inner-dialog-trigger">
                        <Button>Open Inner Dialog</Button>
                    </Dialog.Trigger>
                    <Dialog.Content data-test-id="inner-dialog-content" onEscapeKeyDown={innerOnEscapeKeyDown}>
                        <Dialog.Header>Inner Dialog</Dialog.Header>
                        <Dialog.Body>Inner dialog content</Dialog.Body>
                    </Dialog.Content>
                </Dialog.Root>
            </Dialog.Body>
        </Dialog.Content>
    </Dialog.Root>
);

export const PortalIntoDocumentBodyByDefault = () => (
    <Dialog.Root open>
        <Dialog.Content data-test-id={DIALOG_CONTENT_TEST_ID}>
            <Dialog.Body>{DIALOG_BODY_TEXT}</Dialog.Body>
        </Dialog.Content>
    </Dialog.Root>
);

export const InsideTheGivenContainer = () => (
    <DialogWithCustomContainer containerTestId="custom-container" contentTestId={DIALOG_CONTENT_TEST_ID} />
);
