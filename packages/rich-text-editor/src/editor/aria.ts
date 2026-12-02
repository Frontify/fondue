/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type AriaAttributes, type AriaRole } from 'react';

export type EditorStatus = 'neutral' | 'error';

export type EditorAriaProps = Pick<
    AriaAttributes,
    'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'aria-errormessage'
>;

/** The attributes that make a named editor a group carrying the host's labels where it is not a field. */
export type GroupAttributes = Pick<AriaAttributes, 'aria-label' | 'aria-labelledby' | 'aria-describedby'> & {
    role?: 'group';
};

const GROUP_ROLE = 'group';

const TEXTBOX_ROLE: AriaRole = 'textbox';

/** The names and description the host gave the editor. */
type HostLabels = Omit<GroupAttributes, 'role'>;

type HostLabelsOfOptions = {
    ariaLabel: string | undefined;
    ariaLabelledBy: string | undefined;
    ariaDescribedBy: string | undefined;
};

type HostNaming = {
    hostLabels: HostLabels;
    /** Whether the host gave a name, by `aria-label` or `aria-labelledby`. */
    isNamed: boolean;
};

/** What the host named and described the editor with, and whether it gave a name. */
const hostLabelsOf = ({ ariaLabel, ariaLabelledBy, ariaDescribedBy }: HostLabelsOfOptions): HostNaming => {
    const hostLabels: HostLabels = {};

    if (ariaLabel !== undefined) {
        hostLabels['aria-label'] = ariaLabel;
    }
    if (ariaLabelledBy !== undefined) {
        hostLabels['aria-labelledby'] = ariaLabelledBy;
    }
    if (ariaDescribedBy !== undefined) {
        hostLabels['aria-describedby'] = ariaDescribedBy;
    }

    return { hostLabels, isNamed: ariaLabel !== undefined || ariaLabelledBy !== undefined };
};

type GroupAttributesOfOptions = Pick<EditorAriaProps, 'aria-label' | 'aria-labelledby' | 'aria-describedby'>;

/**
 * What a named editor shows where it is not a field (the readonly view, the
 * crash fallback): a group carrying the host's labels. Nothing when unnamed.
 */
export const groupAttributesOf = (ariaProps: GroupAttributesOfOptions): GroupAttributes => {
    const { hostLabels, isNamed } = hostLabelsOf({
        ariaLabel: ariaProps['aria-label'],
        ariaLabelledBy: ariaProps['aria-labelledby'],
        ariaDescribedBy: ariaProps['aria-describedby'],
    });

    if (!isNamed) {
        return {};
    }

    return { role: GROUP_ROLE, ...hostLabels };
};

type EditableAriaAttributes = Pick<
    AriaAttributes,
    keyof EditorAriaProps | 'aria-multiline' | 'aria-placeholder' | 'aria-required' | 'aria-invalid'
>;

type EditableElementAttributes = { id: string; class: string; role: AriaRole } & {
    [Name in keyof EditableAriaAttributes]?: Extract<EditableAriaAttributes[Name], string>;
};

type EditableElementAttributesOptions = {
    id: string;
    className: string;
    placeholder: string;
    defaultLabel: string;
    required: boolean;
    status: EditorStatus;
    ariaLabel: string | undefined;
    ariaLabelledBy: string | undefined;
    ariaDescribedBy: string | undefined;
    ariaErrorMessage: string | undefined;
};

const isInvalidStatus = (status: EditorStatus): boolean => {
    switch (status) {
        case 'neutral':
            return false;
        case 'error':
            return true;
    }
};

/** The attributes of the editable element: a textbox, named by the host or else by `defaultLabel`. */
export const editableAttributesOf = ({
    id,
    className,
    placeholder,
    defaultLabel,
    required,
    status,
    ariaLabel,
    ariaLabelledBy,
    ariaDescribedBy,
    ariaErrorMessage,
}: EditableElementAttributesOptions): EditableElementAttributes => {
    const { isNamed } = hostLabelsOf({ ariaLabel, ariaLabelledBy, ariaDescribedBy });
    const isInvalid = isInvalidStatus(status);

    return {
        id,
        class: className,
        role: TEXTBOX_ROLE,
        'aria-multiline': 'true',
        'aria-placeholder': placeholder === '' ? undefined : placeholder,
        'aria-required': required ? 'true' : undefined,
        'aria-invalid': isInvalid ? 'true' : undefined,
        'aria-label': isNamed ? ariaLabel : defaultLabel,
        'aria-labelledby': ariaLabelledBy,
        'aria-describedby': ariaDescribedBy,
        'aria-errormessage': isInvalid ? ariaErrorMessage : undefined,
    };
};
