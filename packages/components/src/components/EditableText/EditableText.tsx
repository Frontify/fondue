/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Slot } from '@radix-ui/react-slot';
import { type ReactNode, forwardRef, useRef, useState } from 'react';

import { type CommonGlobalProps } from '#/helpers/aria';
import { isCompositionKey } from '#/helpers/keys';

import styles from './styles/editable-text.module.scss';

export type EditableTextProps = CommonGlobalProps & {
    /**
     * Callback fired with the plain text value when editing is confirmed (on blur or Enter).
     * Only fires if the value has actually changed.
     */
    onChange?: (value: string) => void;
    /**
     * When true, renders the child element instead of a default span,
     * merging all editable props onto it.
     */
    asChild?: boolean;
    /**
     * When true, the EditableText only takes the width of the content.
     * @default true
     */
    hugWidth?: boolean;
    /**
     * Accessible label for the editable text field.
     */
    'aria-label'?: string;
    children?: ReactNode;
    'data-test-id'?: string;
};

export const EditableText = forwardRef<HTMLElement, EditableTextProps>(
    (
        {
            onChange,
            asChild,
            hugWidth = true,
            'aria-label': ariaLabel,
            children,
            lang,
            'data-test-id': dataTestId = 'fondue-editable-text',
        },
        forwardedRef,
    ) => {
        const TextElement = asChild ? Slot : 'span';
        const [isEditing, setIsEditing] = useState(false);
        const wasClickedRef = useRef(false);
        const rootRef = useRef<HTMLDivElement>(null);
        const valueOnFocusRef = useRef('');

        const handleMouseDown = () => {
            wasClickedRef.current = true;
        };

        const handleFocus = (event: React.FocusEvent<HTMLElement>) => {
            valueOnFocusRef.current = event.currentTarget.textContent ?? '';
            setIsEditing(true);
            if (rootRef.current) {
                rootRef.current.dataset.showFocusRing = String(!wasClickedRef.current);
            }
            const element = event.currentTarget;
            const range = document.createRange();
            range.selectNodeContents(element);
            range.collapse(false);
            const selection = window.getSelection();
            selection?.removeAllRanges();
            selection?.addRange(range);
        };

        const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
            if (isCompositionKey(event)) {
                return;
            }

            if (event.key === 'Enter') {
                event.preventDefault();
                event.currentTarget.blur();
            }
        };

        const handleBlur = (event: React.FocusEvent<HTMLElement>) => {
            setIsEditing(false);
            if (rootRef.current) {
                rootRef.current.dataset.showFocusRing = 'false';
            }
            wasClickedRef.current = false;
            event.currentTarget.scrollLeft = 0;
            const currentValue = event.currentTarget.textContent ?? '';
            if (currentValue !== valueOnFocusRef.current) {
                onChange?.(currentValue);
            }
        };

        return (
            <div
                ref={rootRef}
                className={styles.root}
                data-editing={isEditing}
                data-hug-width={hugWidth}
                data-show-focus-ring="false"
                data-test-id={dataTestId}
            >
                <TextElement
                    ref={forwardedRef}
                    className={styles.text}
                    lang={lang}
                    contentEditable={isEditing ? 'plaintext-only' : undefined}
                    suppressContentEditableWarning
                    tabIndex={0}
                    role={isEditing ? 'textbox' : undefined}
                    aria-label={isEditing ? ariaLabel : undefined}
                    aria-live="off"
                    onMouseDown={handleMouseDown}
                    onFocus={handleFocus}
                    onKeyDown={handleKeyDown}
                    onBlur={handleBlur}
                >
                    {children}
                </TextElement>
            </div>
        );
    },
);

EditableText.displayName = 'EditableText';
