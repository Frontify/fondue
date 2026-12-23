/* (c) Copyright Frontify Ltd., all rights reserved. */

import { omit } from 'lodash-es';
import { type KeyboardEvent, useEffect, useId, useRef } from 'react';

import { zIndexLayers } from '@components/RichTextEditor/helpers/zIndexLayers';

import { DEFAULT_TEXT_STYLE_VALUE } from '../types';

import { DropdownItem } from './DropdownItem';
import { DropdownTrigger } from './DropdownTrigger';
import { type TextStyleDropdownProps } from './types';
import { useTextStyleDropdown } from './useTextStyleDropdown';

const MENU_ITEM = '[role=menuitemradio]';

export const TextStyleDropdown = ({ editorId, textStyles = [] }: TextStyleDropdownProps) => {
    const {
        state: { editor, toggle, close, isOpen },
        dropdownProps,
        triggerRef,
        dropdownRef,
        triggerElement,
        dropdownElement,
        key,
    } = useTextStyleDropdown<HTMLButtonElement, HTMLDivElement>(editorId);
    const menuId = useId();
    // A pointer leaves focus in the editor. The keyboard has to enter the menu to reach its items.
    const menuFocusRef = useRef<'checked' | 'last' | null>(null);

    useEffect(() => {
        const menuFocus = menuFocusRef.current;
        if (!isOpen || !dropdownElement || !menuFocus) {
            return;
        }
        menuFocusRef.current = null;
        const items = Array.from(dropdownElement.querySelectorAll<HTMLElement>(MENU_ITEM));
        const item =
            menuFocus === 'last'
                ? items.at(-1)
                : (items.find((element) => element.getAttribute('aria-checked') === 'true') ?? items[0]);
        item?.focus({ preventScroll: true });
    }, [isOpen, dropdownElement]);

    let activeLabel = DEFAULT_TEXT_STYLE_VALUE;
    const textStyle = textStyles.find((style) => style.id === key && style.props?.label);
    if (textStyle) {
        activeLabel = textStyle.props?.label || DEFAULT_TEXT_STYLE_VALUE;
    }

    const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(MENU_ITEM));
        const index = items.indexOf(document.activeElement as HTMLElement);
        const targets: Record<string, HTMLElement | undefined> = {
            ArrowDown: items[(index + 1) % items.length],
            ArrowUp: index === -1 ? items.at(-1) : items[(index - 1 + items.length) % items.length],
            Home: items[0],
            End: items.at(-1),
        };

        if (event.key === 'Escape') {
            event.stopPropagation();
            triggerElement?.focus();
            close();
        } else if (event.key === 'Tab') {
            // Tab then moves on from the trigger, not from an item that is about to unmount.
            triggerElement?.focus();
            close();
        } else if (targets[event.key]) {
            event.preventDefault();
            event.stopPropagation();
            targets[event.key]?.focus();
        }
    };

    return (
        <>
            <DropdownTrigger
                label={activeLabel}
                open={isOpen}
                menuId={menuId}
                onClick={(event) => {
                    if (isOpen) {
                        menuFocusRef.current = null;
                    } else if (event.detail === 0) {
                        menuFocusRef.current ??= 'checked';
                    }
                    toggle();
                }}
                onKeyDown={(event) => {
                    if (isOpen) {
                        return;
                    }
                    if (event.key === 'Enter' || event.key === ' ') {
                        menuFocusRef.current = 'checked';
                    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                        event.preventDefault();
                        menuFocusRef.current = event.key === 'ArrowUp' ? 'last' : 'checked';
                        toggle();
                    }
                }}
                ref={triggerRef}
            />
            {isOpen && (
                <div
                    id={menuId}
                    role="menu"
                    tabIndex={-1}
                    aria-label="Text style"
                    style={{ zIndex: zIndexLayers.textStyleDropdown }}
                    className="tw-divide-y tw-divide-line tw-bg-base tw-shadow-md tw-border tw-border-line tw-overflow-auto tw-min-h-[40px]"
                    ref={dropdownRef}
                    onKeyDown={onMenuKeyDown}
                    {...dropdownProps}
                >
                    {textStyles.map((stylePlugin) => (
                        <DropdownItem editor={editor} type={stylePlugin} key={stylePlugin.id} onSelect={toggle}>
                            <span
                                style={omit(stylePlugin.styles ?? {}, [
                                    'color',
                                    'lineHeight',
                                    'marginTop',
                                    'marginBottom',
                                ])}
                            >
                                {stylePlugin.props?.label}
                            </span>
                        </DropdownItem>
                    ))}
                </div>
            )}
        </>
    );
};
