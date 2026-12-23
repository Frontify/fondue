/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type PlateEditor } from '@udecode/plate-core';
import { type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';

import { type Plugin } from '../../Plugin';
import { type PluginButtonProps } from '../../types';

export type TextStyleDropdownProps = {
    editorId?: string;
    textStyles?: Plugin[];
};

export type DropdownTriggerProps = {
    label: string;
    open: boolean;
    onClick: (event: MouseEvent<HTMLButtonElement>) => void;
    onKeyDown?: (event: KeyboardEvent<HTMLButtonElement>) => void;
    menuId?: string;
};

export type DropdownItemProps = {
    editor: PlateEditor;
    type: Plugin;
    children: ReactNode;
    onSelect?: () => void;
};

export type TextStyleButtonProps = PluginButtonProps & {
    textStyles?: Plugin[];
};
