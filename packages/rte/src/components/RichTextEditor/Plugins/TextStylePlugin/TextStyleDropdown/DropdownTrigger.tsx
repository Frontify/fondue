/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconCaretDown } from '@frontify/fondue-icons';
import * as ToolbarPrimitive from '@radix-ui/react-toolbar';
import { type ForwardedRef, forwardRef } from 'react';

import { merge } from '@utilities/merge';

import { type DropdownTriggerProps } from './types';

export const DropdownTriggerComponent = (
    { label, open, onClick, onKeyDown, menuId }: DropdownTriggerProps,
    ref: ForwardedRef<HTMLButtonElement>,
) => (
    <ToolbarPrimitive.Button asChild>
        <button
            ref={ref}
            data-test-id="textstyle-dropdown-trigger"
            type="button"
            className="tw-cursor-pointer tw-h-8 tw-w-full"
            aria-label={`Text style: ${label}`}
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={open ? menuId : undefined}
            onKeyDown={onKeyDown}
            onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                onClick(event);
            }}
        >
            <div
                className={merge([
                    'tw-relative tw-inline-flex tw-flex-row tw-items-center tw-justify-between tw-overflow-hidden tw-text-text tw-rounded tw-gap-1 tw-px-2 hover:tw-text-box-selected-inverse hover:tw-bg-box-selected tw-h-6 tw-w-28',
                    open && 'tw-text-box-selected-inverse tw-bg-box-selected',
                ])}
            >
                <span className="tw-text-xs tw-truncate">{label}</span>
                <div className={merge(['tw-transition-transform', open && 'tw-rotate-180'])}>
                    <IconCaretDown size={12} />
                </div>
            </div>
        </button>
    </ToolbarPrimitive.Button>
);

export const DropdownTrigger = forwardRef(DropdownTriggerComponent);
