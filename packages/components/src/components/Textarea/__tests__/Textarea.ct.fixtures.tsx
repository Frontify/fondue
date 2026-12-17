/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Textarea } from '../Textarea';

const TEXTAREA_TEXT = 'sample text';
const TEXTAREA_TEST_ID = 'fondue-textarea';

export const DefaultValue = () => <Textarea data-test-id={TEXTAREA_TEST_ID} defaultValue={TEXTAREA_TEXT} />;

export const ControlledValue = () => <Textarea data-test-id={TEXTAREA_TEST_ID} value={TEXTAREA_TEXT} />;

export const Placeholder = () => <Textarea data-test-id={TEXTAREA_TEST_ID} placeholder={TEXTAREA_TEXT} />;

export const DecoratorWhenProvided = () => {
    const decorator = <div data-test-id="decorator">@</div>;
    return <Textarea data-test-id={TEXTAREA_TEST_ID} decorator={decorator} />;
};

export const LoadingStatus = () => <Textarea data-test-id={TEXTAREA_TEST_ID} status="loading" />;

export const SuccessStatus = () => <Textarea data-test-id={TEXTAREA_TEST_ID} status="success" />;

export const ErrorStatus = () => <Textarea data-test-id={TEXTAREA_TEST_ID} status="error" />;

export const ClearButtonWhenClearable = () => (
    <Textarea data-test-id={TEXTAREA_TEST_ID} clearable value={TEXTAREA_TEXT} />
);

export const EmitsChangeEvents = ({ onChange }: { onChange: (...args: unknown[]) => void }) => (
    <Textarea data-test-id={TEXTAREA_TEST_ID} onChange={onChange} />
);

export const EmitsEnterPressEvent = ({ onEnterPressed }: { onEnterPressed: (...args: unknown[]) => void }) => (
    <Textarea data-test-id={TEXTAREA_TEST_ID} onEnterPressed={onEnterPressed} />
);

export const DisabledState = () => <Textarea data-test-id={TEXTAREA_TEST_ID} disabled />;

export const ReadOnlyState = () => <Textarea data-test-id={TEXTAREA_TEST_ID} readOnly />;

export const AutosizeFunctionality = () => <Textarea data-test-id={TEXTAREA_TEST_ID} autosize value={TEXTAREA_TEXT} />;

export const AutosizeDoesNotOverflowItsContainer = ({ longWord }: { longWord: string }) => (
    <div style={{ width: '200px' }}>
        <Textarea data-test-id={`${TEXTAREA_TEST_ID}-long-word`} autosize value={longWord} />
        <Textarea data-test-id={`${TEXTAREA_TEST_ID}-single-line`} autosize value="short" />
    </div>
);

export const ResizeHandleWhenResizable = () => <Textarea data-test-id={TEXTAREA_TEST_ID} resizable />;

export const NoResizeHandleWhenNotResizable = () => <Textarea data-test-id={TEXTAREA_TEST_ID} />;

export const NoResizeHandleWhenDisabled = () => <Textarea data-test-id={TEXTAREA_TEST_ID} resizable disabled />;

export const FocusManagement = ({ onFocus }: { onFocus: (...args: unknown[]) => void }) => (
    <Textarea data-test-id={TEXTAREA_TEST_ID} focusOnMount onFocus={onFocus} />
);

export const LangOnTheTextareaElement = () => <Textarea data-test-id={TEXTAREA_TEST_ID} lang="fr-CH" />;
