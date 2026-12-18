/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconCheckMark, IconCross, IconExclamationMarkTriangle } from '@frontify/fondue-icons';
import {
    forwardRef,
    useEffect,
    useRef,
    useState,
    type ChangeEventHandler,
    type CSSProperties,
    type FocusEventHandler,
    type ForwardedRef,
    type KeyboardEventHandler,
    type PointerEventHandler,
    type ReactElement,
    type ReactNode,
    type SyntheticEvent,
} from 'react';

import { type CommonGlobalProps } from '#/helpers/aria';
import { isCompositionKey } from '#/helpers/keys';
import { useSyncRefs } from '#/hooks/useSyncRefs';

import styles from './styles/textarea.module.scss';

type Status = 'default' | 'loading' | 'success' | 'error';

type TextareaProps = CommonGlobalProps & {
    /**
     * The id of the textarea
     */
    id?: string;
    /**
     * The place where the textarea slots are placed
     */
    children?: ReactNode;
    /**
     * If `true`, Textarea will have `autoComplete` functionality
     */
    autocomplete?: boolean;
    /**
     * If `true`, component rendered is a auto sizing Textarea
     */
    autosize?: boolean;
    /**
     * Render `clear` button to clear input on click
     */
    clearable?: boolean;
    /**
     * A `ReactElement` that will be rendered at the start of the `Textarea`
     */
    decorator?: ReactElement;
    /**
     * Initial value
     */
    defaultValue?: string;
    disabled?: boolean;
    /**
     * If `true`, Textarea will be focused on mount
     */
    focusOnMount?: boolean;
    /**
     * If autosize is false, this is used as rows property for default textarea
     * @default 1
     */
    minRows?: number;
    /**
     * If `autosize` is `false`, this property is ignored
     */
    maxRows?: number;
    /**
     * Event handler called when the textarea value changes
     */
    onChange?: ChangeEventHandler<HTMLTextAreaElement>;
    /**
     * Event handler called when the text input is blurred
     */
    onBlur?: FocusEventHandler<HTMLTextAreaElement>;
    /**
     * Event handler called when the text input is focused
     */
    onFocus?: FocusEventHandler<HTMLTextAreaElement>;
    /**
     * Event handler called when a key is pressed
     */
    onKeyDown?: KeyboardEventHandler<HTMLTextAreaElement>;
    /**
     * Event handler called when Enter is pressed
     */
    onEnterPressed?: KeyboardEventHandler<HTMLTextAreaElement>;
    /**
     * Event handler called when a key is released
     */
    onKeyUp?: KeyboardEventHandler<HTMLTextAreaElement>;
    /**
     * Event handler called when the text inside of text input is selected
     */
    onSelect?: (event: SyntheticEvent<HTMLTextAreaElement>) => void;
    /**
     * If `true`, Textarea will be required
     */
    required?: boolean;
    /**
     * The test id of the textarea
     */
    'data-test-id'?: string;
    placeholder?: string;
    readOnly?: boolean;
    resizable?: boolean;
    selectable?: boolean;
    /**
     * The current status of the input. It will trigger the corresponding icon to be appended to the Textarea.
     * @default 'default'
     */
    status?: Status;
    value?: string;
};

export const TextareaRoot = (
    {
        'data-test-id': dataTestId = 'fondue-textarea',
        autocomplete,
        autosize,
        children,
        clearable,
        decorator,
        defaultValue,
        disabled,
        focusOnMount,
        minRows: rows = 1,
        maxRows,
        onEnterPressed,
        readOnly,
        resizable,
        selectable = true,
        status = 'default',
        value: inputValue,
        ...props
    }: TextareaProps,
    forwardedRef: ForwardedRef<HTMLTextAreaElement>,
) => {
    const ref = useRef<HTMLTextAreaElement>(null);
    const wasClicked = useRef(false);
    const resizeState = useRef<{ startY: number; startHeight: number; minHeight: number; pointerId: number } | null>(
        null,
    );

    useSyncRefs<HTMLTextAreaElement>(ref, forwardedRef);

    const [value, setValue] = useState(inputValue ?? defaultValue ?? '');

    const hasTools = clearable || ['success', 'error'].includes(status);

    const clear = () => {
        setValue('');
    };

    const handleResizeStart: PointerEventHandler<HTMLDivElement> = (event) => {
        const textarea = ref.current;
        if (disabled || !textarea) {
            return;
        }
        event.preventDefault();
        event.currentTarget.setPointerCapture?.(event.pointerId);

        const computed = getComputedStyle(textarea);
        const lineHeight = Number.parseFloat(computed.lineHeight) || 0;
        const paddingY = Number.parseFloat(computed.paddingTop) + Number.parseFloat(computed.paddingBottom);
        const borderY = Number.parseFloat(computed.borderTopWidth) + Number.parseFloat(computed.borderBottomWidth);

        resizeState.current = {
            startY: event.clientY,
            startHeight: textarea.offsetHeight,
            minHeight: lineHeight * rows + paddingY + borderY,
            pointerId: event.pointerId,
        };
    };

    const handleResizeMove: PointerEventHandler<HTMLDivElement> = (event) => {
        const textarea = ref.current;
        const state = resizeState.current;
        if (!textarea || !state) {
            return;
        }

        if (disabled) {
            resizeState.current = null;
            return;
        }

        const newHeight = Math.max(state.minHeight, state.startHeight + event.clientY - state.startY);
        textarea.style.height = `${newHeight}px`;
    };

    const handleResizeEnd: PointerEventHandler<HTMLDivElement> = (event) => {
        if (resizeState.current) {
            event.currentTarget.releasePointerCapture?.(resizeState.current.pointerId);
            resizeState.current = null;
        }
    };

    const handleKeyDown: KeyboardEventHandler<HTMLTextAreaElement> = (event) => {
        if (event.key === 'Enter' && !isCompositionKey(event)) {
            onEnterPressed?.(event);
        }

        props.onKeyDown?.(event);
    };

    useEffect(() => {
        // eslint-disable-next-line @eslint-react/set-state-in-effect
        setValue(inputValue ?? defaultValue ?? '');
    }, [defaultValue, inputValue]);

    useEffect(() => {
        if (focusOnMount) {
            ref.current?.focus();
        }
    }, [focusOnMount]);

    return (
        <div
            className={styles.root}
            data-autosize={autosize}
            data-clearable={clearable}
            data-disabled={disabled || readOnly}
            data-has-decorator={!!decorator}
            data-has-tools={hasTools}
            data-resizable={resizable}
            data-status={status}
            data-max-rows={!!maxRows}
            data-test-id={dataTestId}
            style={{ '--max-rows': `${maxRows}` } as CSSProperties}
        >
            {decorator ? <div className={styles.decorator}>{decorator}</div> : null}
            <div className={styles.textareaWrapper} data-replicated-value={value}>
                <textarea
                    {...props}
                    onMouseDown={(mouseEvent) => {
                        wasClicked.current = true;
                        mouseEvent.currentTarget.dataset.showFocusRing = 'false';
                    }}
                    onFocus={(focusEvent) => {
                        if (!wasClicked.current) {
                            focusEvent.target.dataset.showFocusRing = 'true';
                        }
                        props.onFocus?.(focusEvent);
                    }}
                    onBlur={(blurEvent) => {
                        blurEvent.target.dataset.showFocusRing = 'false';
                        wasClicked.current = false;
                        props.onBlur?.(blurEvent);
                    }}
                    autoComplete={autocomplete ? 'on' : 'off'}
                    className={styles.textarea}
                    disabled={disabled}
                    onKeyDown={handleKeyDown}
                    onInput={(event) => setValue(event.currentTarget.value)}
                    onSelect={(event) => {
                        if (!selectable) {
                            event.currentTarget.selectionStart = event.currentTarget.selectionEnd;
                        }
                    }}
                    readOnly={readOnly}
                    ref={ref}
                    rows={rows}
                    value={value}
                ></textarea>
            </div>
            {status === 'loading' && <div className={styles.loadingStatus} data-test-id={`${dataTestId}-loader`} />}
            {hasTools && (
                <div className={styles.tools}>
                    {status === 'success' && (
                        <div className={styles.success}>
                            <IconCheckMark size={20} />
                        </div>
                    )}
                    {status === 'error' && (
                        <div className={styles[status]}>
                            <IconExclamationMarkTriangle size={20} />
                        </div>
                    )}
                    {clearable && (
                        <button className={styles.toolsButton} onClick={clear} disabled={disabled || readOnly}>
                            <IconCross size={16} fill="currentColor" />
                        </button>
                    )}
                </div>
            )}
            {resizable && (
                <div
                    className={styles.resizeHandle}
                    data-disabled={disabled || undefined}
                    data-test-id={`${dataTestId}-resize-handle`}
                    onPointerDown={handleResizeStart}
                    onPointerMove={handleResizeMove}
                    onPointerUp={handleResizeEnd}
                    aria-hidden="true"
                />
            )}
            {children}
        </div>
    );
};
TextareaRoot.displayName = 'Textarea.Root';

export type TextareaSlotProps = {
    children: ReactNode;
    name?: 'left' | 'right';
    className?: string;
};

export const TextareaSlot = (
    { name, className, ...slotProps }: TextareaSlotProps,
    forwardedRef: ForwardedRef<HTMLDivElement>,
) => {
    return (
        <div
            data-slot
            data-name={name}
            {...slotProps}
            ref={forwardedRef}
            className={[styles.slot, className].filter(Boolean).join(' ')}
        />
    );
};

TextareaSlot.displayName = 'Textarea.Slot';

const ForwardedRefTextareaRoot = forwardRef<HTMLTextAreaElement, TextareaProps>(TextareaRoot);
const ForwardedRefTextareaSlot = forwardRef<HTMLDivElement, TextareaSlotProps>(TextareaSlot);

// @ts-expect-error We support both single component (without slots) and compound components (with slots)
export const Textarea: typeof ForwardedRefTextareaRoot & {
    Root: typeof ForwardedRefTextareaRoot;
    Slot: typeof ForwardedRefTextareaSlot;
} = ForwardedRefTextareaRoot;
Textarea.Root = ForwardedRefTextareaRoot;
Textarea.Slot = ForwardedRefTextareaSlot;
