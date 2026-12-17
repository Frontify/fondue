/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Label } from '../Label';

const LABEL_TEXT = 'sample label';

export const CorrectText = () => <Label htmlFor="random-id">{LABEL_TEXT}</Label>;

export const StrongVariantDataAttribute = () => (
    <Label htmlFor="random-id" variant="strong">
        {LABEL_TEXT}
    </Label>
);

export const RequiredDataAttributeWhenRequired = () => (
    <Label htmlFor="random-id" required>
        {LABEL_TEXT}
    </Label>
);

export const CustomClassName = ({ customClass }: { customClass: string }) => (
    <Label htmlFor="random-id" className={customClass}>
        {LABEL_TEXT}
    </Label>
);

export const FocusTheInputLinkedToTheLabel = () => (
    <div>
        <Label htmlFor="random-id">{LABEL_TEXT}</Label>
        <input id="random-id" data-test-id="input" />
    </div>
);

export const FocusAContenteditableTextboxLinkedToTheLabel = () => (
    <div>
        <Label htmlFor="editable-id">{LABEL_TEXT}</Label>
        {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- the test needs a textbox that is not a native input */}
        <div id="editable-id" role="textbox" contentEditable aria-multiline="true" data-test-id="editable" />
    </div>
);

export const NotFocusANonEditableTextboxLinked = () => (
    <div>
        <Label htmlFor="readonly-id">{LABEL_TEXT}</Label>
        {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- the test needs a textbox that is not a native input */}
        <div id="readonly-id" role="textbox" tabIndex={0} data-test-id="readonly" />
    </div>
);

export const GiveAnInputLabelledByARequiredLabel = () => (
    <div>
        <Label htmlFor="required-id" required>
            Name
        </Label>
        <input id="required-id" data-test-id="input" />
    </div>
);
