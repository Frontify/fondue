/* (c) Copyright Frontify Ltd., all rights reserved. */

import * as LabelPrimitive from '@radix-ui/react-label';
import { type ForwardedRef, forwardRef, type MouseEventHandler, type ReactNode, useRef, useLayoutEffect } from 'react';

import { type CommonGlobalProps } from '#/helpers/aria';

import styles from './styles/label.module.scss';

type LabelVariant = 'default' | 'strong';

export type LabelProps = CommonGlobalProps & {
    id?: string;
    children: ReactNode;
    /**
     * The id of the input element the label is associated with
     */
    htmlFor: string;
    /**
     * Add an asterisk to the label to indicate it is required
     * @default false
     */
    required?: boolean;
    /**
     * The variant of the label
     * @default "default"
     */
    variant?: LabelVariant;
    className?: string;
    onClick?: MouseEventHandler<HTMLLabelElement>;
    'data-test-id'?: string;
};

const isEditableTextbox = (element: HTMLElement): boolean =>
    element.getAttribute('role') === 'textbox' && element.isContentEditable;

export const LabelComponent = (
    { className, 'data-test-id': dataTestId = 'fondue-label', children, variant = 'default', ...props }: LabelProps,
    ref: ForwardedRef<HTMLLabelElement>,
) => {
    const hiddenTextRef = useRef<HTMLSpanElement>(null);

    useLayoutEffect(() => {
        // prevent duplicated interactive elements within the hidden element
        const interactiveElements = hiddenTextRef.current?.querySelectorAll<HTMLElement | SVGElement>(
            'button,input,a,[tabindex]',
        );
        if (interactiveElements) {
            for (const element of interactiveElements) {
                element.setAttribute('tabindex', '-1');
                element.setAttribute('id', '');
                element.dataset.testId = '';
            }
        }
    }, []);

    return (
        <LabelPrimitive.Root
            ref={ref}
            data-required={props.required}
            data-variant={variant}
            className={[styles.root, className].filter(Boolean).join(' ')}
            data-test-id={dataTestId}
            onClick={(event) => {
                // Add support of Select component, Radix only allows native `select`
                // but we use `div[role=combobox]` because of downshift
                // https://github.com/radix-ui/primitives/blob/6e75e117977c9e6ffa939e6951a707f16ba0f95e/packages/react/label/src/label.tsx#L22
                const targetId = (event.currentTarget as HTMLLabelElement).htmlFor;
                const target = targetId ? document.getElementById(targetId) : null;

                if (!target) {
                    return;
                }

                if (target.getAttribute('role') === 'combobox') {
                    event.preventDefault();
                    event.stopPropagation();
                    target.click();
                    return;
                }

                // Browsers only apply `for` to labelable elements, a contenteditable textbox is not one
                if (isEditableTextbox(target)) {
                    target.focus();
                    return;
                }

                // Same for a slider: `htmlFor` points at the Slider root, focus its first thumb
                const sliderThumb =
                    target.getAttribute('role') === 'slider'
                        ? target
                        : target.querySelector<HTMLElement>('[role="slider"]:not([aria-disabled="true"])');
                sliderThumb?.focus();
            }}
            {...props}
        >
            {/* Hidden version with medium font weight to reserve space */}
            <span
                className={[styles.hiddenText, styles.contentArea].filter(Boolean).join(' ')}
                aria-hidden="true"
                ref={hiddenTextRef}
            >
                {children}
            </span>
            {/* Visible version (inherits all styling from parent) */}
            <span className={[styles.visibleText, styles.contentArea].filter(Boolean).join(' ')}>{children}</span>
        </LabelPrimitive.Root>
    );
};

export const Label = forwardRef<HTMLLabelElement, LabelProps>(LabelComponent);
Label.displayName = 'Label';
