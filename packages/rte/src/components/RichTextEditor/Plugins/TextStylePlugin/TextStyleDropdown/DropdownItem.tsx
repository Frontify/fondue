/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type PlateEditor, toggleNodeType } from '@udecode/plate-core';
import { ELEMENT_LI } from '@udecode/plate-list';
import { getAboveNode, someNode } from '@udecode/slate';
import { focusEditor } from '@udecode/slate-react';
import { getMark, setMarks } from '@udecode/slate-utils';

import { merge } from '@utilities/merge';

import { ELEMENT_CHECK_ITEM } from '../../CheckboxListPlugin';
import { MARK_TEXT_STYLE } from '../../ListPlugin/ListPlugin';

import { type DropdownItemProps } from './types';

const isInList = (editor: PlateEditor) =>
    getAboveNode(editor, {
        match: { type: ELEMENT_LI },
        mode: 'lowest',
    }) ||
    someNode(editor, {
        match: { type: ELEMENT_CHECK_ITEM },
        mode: 'lowest',
    });

export const DropdownItem = ({ editor, type, children, onSelect }: DropdownItemProps) => {
    const isActive = editor?.selection
        ? getMark(editor, MARK_TEXT_STYLE) === type.id
        : someNode(editor, { match: { type } });

    return (
        <button
            data-test-id="textstyle-option"
            type="button"
            role="menuitemradio"
            aria-checked={!!isActive}
            tabIndex={-1}
            className={merge([
                'tw-block tw-w-full tw-text-left tw-px-3 tw-py-2 tw-outline-none focus-visible:tw-ring-4 focus-visible:tw-ring-inset focus-visible:tw-ring-blue tw-cursor-pointer tw-truncate hover:tw-bg-box-neutral-hover hover:w-text-box-neutral-inverse-hover tw-max-h-20 tw-max-w-[15rem] tw-min-h-[2.25rem]',
                isActive ? 'tw-text-box-neutral-inverse tw-bg-box-neutral' : 'tw-text-text',
            ])}
            onMouseDown={(event) => {
                // Keeps the editor's selection; `onClick` applies the style, so the keyboard can pick one too.
                event.preventDefault();
                event.stopPropagation();
            }}
            onClick={() => {
                if (!editor || !editor.selection) {
                    return;
                }
                setMarks(editor, { [MARK_TEXT_STYLE]: type.id });
                if (!isInList(editor)) {
                    toggleNodeType(editor, {
                        activeType: type.id,
                        inactiveType: type.id,
                    });
                }
                onSelect?.();
                focusEditor(editor);
            }}
        >
            {children}
        </button>
    );
};
