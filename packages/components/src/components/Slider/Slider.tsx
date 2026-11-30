/* (c) Copyright Frontify Ltd., all rights reserved. */

import * as RadixSlider from '@radix-ui/react-slider';
import { type ForwardedRef, forwardRef, useRef } from 'react';

import { useTranslation } from '#/hooks/useTranslation';
import { type CommonAriaAttrs } from '#/utilities/types';

import styles from './styles/slider.module.scss';

export type SliderProps = {
    id?: string;
    name?: string;
    /**
     * The default value of the slider
     * Used for uncontrolled components
     * @default [0]
     */
    defaultValue?: number[];
    /**
     * The controlled value of the slider
     * @default [0]
     */
    value?: number[];
    /**
     * Minimum value of the slider
     * @default 0
     */
    min?: number;
    /**
     * Maximum value of the slider
     * @default 100
     */
    max?: number;
    /**
     * The granularity with which the slider can step through values
     * @default 1
     */
    step?: number;
    /**
     * The minimum steps between thumbs in a range slider
     * @default 0
     */
    minStepsBetweenThumbs?: number;
    /**
     * Disable the slider
     * @default false
     */
    disabled?: boolean;
    onChange?: (value: number[]) => void;
    onCommit?: (value: number[]) => void;
    'data-test-id'?: string;
} & CommonAriaAttrs;

const SliderComponent = (
    {
        value,
        defaultValue = [0],
        onChange,
        onCommit,
        'data-test-id': dataTestId = 'fondue-slider',
        'aria-label': ariaLabel,
        'aria-labelledby': ariaLabelledBy,
        'aria-describedby': ariaDescribedBy,
        disabled,
        ...props
    }: SliderProps,
    ref: ForwardedRef<HTMLButtonElement>,
) => {
    const { t } = useTranslation();
    const sliderThumbRef = useRef<HTMLSpanElement | null>(null);
    const thumbValues = value || defaultValue;
    // Only the thumbs have role="slider", so the name belongs there.
    // A range takes the shared name as a group, and each thumb gets its own name.
    const isRange = thumbValues.length > 1;
    const getRangeThumbName = (index: number) => {
        if (thumbValues.length === 2) {
            return index === 0 ? t('Slider_minimum') : t('Slider_maximum');
        }
        return t('Slider_valueOfCount', { index: String(index + 1), count: String(thumbValues.length) });
    };

    return (
        <RadixSlider.Root
            ref={ref}
            className={styles.root}
            value={value}
            defaultValue={defaultValue}
            onValueChange={onChange}
            onValueCommit={onCommit}
            data-test-id={dataTestId}
            disabled={disabled}
            role={isRange ? 'group' : undefined}
            aria-label={isRange ? ariaLabel : undefined}
            aria-labelledby={isRange ? ariaLabelledBy : undefined}
            aria-describedby={isRange ? ariaDescribedBy : undefined}
            {...props}
        >
            <RadixSlider.Track
                onPointerDown={() => {
                    if (sliderThumbRef.current) {
                        sliderThumbRef.current.dataset.showFocusRing = 'false';
                    }
                }}
                className={styles.track}
            >
                <RadixSlider.Range className={styles.range} />
            </RadixSlider.Track>
            {thumbValues.map((_, index) => (
                <RadixSlider.Thumb
                    key={index}
                    aria-label={isRange ? getRangeThumbName(index) : ariaLabel}
                    aria-labelledby={isRange ? undefined : ariaLabelledBy}
                    aria-describedby={isRange ? undefined : ariaDescribedBy}
                    // Radix only removes a disabled thumb from the tab order, so screen readers need the state
                    aria-disabled={disabled || undefined}
                    ref={sliderThumbRef}
                    className={styles.thumb}
                    onPointerDown={(event) => {
                        event.currentTarget.dataset.showFocusRing = 'false';
                    }}
                    onBlur={(event) => {
                        event.currentTarget.dataset.showFocusRing = 'true';
                    }}
                />
            ))}
        </RadixSlider.Root>
    );
};

export const Slider = forwardRef<HTMLButtonElement, SliderProps>(SliderComponent);
Slider.displayName = 'Slider';
