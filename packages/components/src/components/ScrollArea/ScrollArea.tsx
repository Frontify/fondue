/* (c) Copyright Frontify Ltd., all rights reserved. */

import * as RadixScrollArea from '@radix-ui/react-scroll-area';
import { type ForwardedRef, forwardRef, type ReactElement, type ReactNode, useImperativeHandle, useRef } from 'react';

import { useFondueTheme } from '../ThemeProvider/ThemeProvider';

import { ScrollAreaFade } from './ScrollAreaFade';
import styles from './styles/scrollArea.module.scss';

export type ScrollAreaProps = {
    /**
     * "auto" visible when content is overflowing on the corresponding orientation.
     * "always" always visible regardless of whether the content is overflowing. Sets the scrollbar gutter to stable.
     * "scroll" visible when the user is scrolling along its corresponding orientation.
     * "hover" when the user is hovering over the scroll area.
     * @default 'hover'
     */
    type?: 'auto' | 'always' | 'scroll' | 'hover';
    /**
     * Determines if the scrollbar should take up space in the content area
     * @default 'auto'
     */
    scrollbarGutter?: 'auto' | 'stable' | 'stable-horizontal' | 'stable-vertical';
    /**
     * Maximum height of the scroll area
     * @default '100%'
     */
    maxHeight?: string | number;
    /**
     * Minimum width of the scroll area
     * @default '100%'
     */
    maxWidth?: string | number;
    /**
     * Define the padding of the scroll area
     * @default "compact"
     */
    padding?: 'none' | 'tight' | 'compact' | 'comfortable' | 'spacious';
    /**
     * Determines if an inset shadow should be shown at the bottom edge of the component
     * @default false
     */
    showShadow?: boolean;
    /**
     * Replaces the inset shadow with a fade into this color. Use the color of the background behind the scroll area.
     * The fade covers the content and disappears when the end of the content is reached.
     * Only applies when `showShadow` is set. Without it, the default inset shadow is shown.
     */
    shadowColor?: 'surface-default' | 'surface-dim' | 'container-subtle' | 'container-secondary';
    'data-test-id'?: string;
    children: ReactNode;
};

const ScrollAreaComponent = (
    {
        type = 'hover',
        maxHeight = '100%',
        maxWidth = '100%',
        showShadow = false,
        shadowColor,
        scrollbarGutter = 'auto',
        padding,
        children,
        'data-test-id': dataTestId = 'fondue-scroll-area',
    }: ScrollAreaProps,
    ref: ForwardedRef<HTMLDivElement>,
): ReactElement => {
    const { dir } = useFondueTheme();
    const viewportRef = useRef<HTMLDivElement>(null);
    const hasFade = showShadow && shadowColor !== undefined;

    useImperativeHandle(ref, () => viewportRef.current as HTMLDivElement, []);

    return (
        <RadixScrollArea.Root
            type={type}
            dir={dir}
            className={styles.root}
            style={{ maxWidth }}
            data-component="scroll-area"
            data-test-id={dataTestId}
        >
            <RadixScrollArea.Viewport
                ref={viewportRef}
                className={styles.viewport}
                style={{ maxHeight }}
                data-scroll-padding={padding}
                data-show-shadow={showShadow && !hasFade}
                data-has-fade={hasFade}
                data-scrollbar-type={type}
                data-scrollbar-gutter={scrollbarGutter}
                data-test-id={`${dataTestId}-viewport`}
            >
                {children}
            </RadixScrollArea.Viewport>
            {hasFade && (
                <ScrollAreaFade
                    viewportRef={viewportRef}
                    color={shadowColor}
                    maxHeight={maxHeight}
                    data-test-id={`${dataTestId}-fade`}
                />
            )}
            <RadixScrollArea.Scrollbar
                className={styles.scrollbar}
                orientation="vertical"
                data-test-id={`${dataTestId}-vertical-scrollbar`}
            >
                <RadixScrollArea.Thumb
                    className={styles.thumb}
                    data-test-id={`${dataTestId}-vertical-scrollbar-thumb`}
                />
            </RadixScrollArea.Scrollbar>
            <RadixScrollArea.Scrollbar
                className={styles.scrollbar}
                orientation="horizontal"
                data-test-id={`${dataTestId}-horizontal-scrollbar`}
            >
                <RadixScrollArea.Thumb
                    className={styles.thumb}
                    data-test-id={`${dataTestId}-horizontal-scrollbar-thumb`}
                />
            </RadixScrollArea.Scrollbar>
            <RadixScrollArea.Corner className={styles.corner} data-test-id={`${dataTestId}-corner`} />
        </RadixScrollArea.Root>
    );
};

export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(ScrollAreaComponent);
ScrollArea.displayName = 'ScrollArea';
