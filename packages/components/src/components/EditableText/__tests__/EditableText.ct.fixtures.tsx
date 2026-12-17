/* (c) Copyright Frontify Ltd., all rights reserved. */

import { EditableText } from '../EditableText';

const EDITABLE_TEXT_TEXT = 'sample editable-text';

export const Default = () => <EditableText>{EDITABLE_TEXT_TEXT}</EditableText>;

export const CustomDataTestId = ({ customTestId }: { customTestId: string }) => (
    <EditableText data-test-id={customTestId}>{EDITABLE_TEXT_TEXT}</EditableText>
);

export const ChildElementWithAsChild = () => (
    <EditableText asChild>
        <h1>{EDITABLE_TEXT_TEXT}</h1>
    </EditableText>
);

export const ApplyAriaLabelWhenEditing = () => (
    <EditableText aria-label="Edit title">{EDITABLE_TEXT_TEXT}</EditableText>
);

export const NotCallOnChangeOnBlurWhenValue = ({ onChange }: { onChange: (value: string) => void }) => (
    <EditableText onChange={onChange}>{EDITABLE_TEXT_TEXT}</EditableText>
);

export const SetDataHugWidthToFalseWhenHug = () => <EditableText hugWidth={false}>{EDITABLE_TEXT_TEXT}</EditableText>;

export const LangOnTheEditableElement = () => <EditableText lang="fr-CH">{EDITABLE_TEXT_TEXT}</EditableText>;
