/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconImage } from '@frontify/fondue-icons';

import { Tree } from '../Tree';

export const ExposesRoleTreeitemWithExplicitAriaSelected = () => (
    <Tree.Root>
        <Tree.Item id="1">
            <Tree.Label>Row</Tree.Label>
        </Tree.Item>
    </Tree.Root>
);

export const ReflectsAriaSelectedTrueWhenIsSelected = () => (
    <Tree.Root>
        <Tree.Item id="1" isSelected>
            <Tree.Label>Selected</Tree.Label>
        </Tree.Item>
    </Tree.Root>
);

export const EnterOnTheFocusedRowTriggersAClick = ({ onClick }: { onClick: (...args: unknown[]) => void }) => (
    <Tree.Root>
        <Tree.Item id="1" onClick={onClick}>
            <Tree.Label>Row</Tree.Label>
        </Tree.Item>
    </Tree.Root>
);

export const MarksFolderRowsWithDataFolderTrue = () => (
    <Tree.Root>
        <Tree.Folder id="f">
            <Tree.FolderHeader>
                <Tree.Label>Folder</Tree.Label>
            </Tree.FolderHeader>
            <Tree.Item id="x">
                <Tree.Label>X</Tree.Label>
            </Tree.Item>
        </Tree.Folder>
    </Tree.Root>
);

export const MarksASelectedRowWithDataSelectedTrue = () => (
    <Tree.Root>
        <Tree.Item id="1" isSelected>
            <Tree.Label>Selected</Tree.Label>
        </Tree.Item>
        <Tree.Item id="2">
            <Tree.Label>Other</Tree.Label>
        </Tree.Item>
    </Tree.Root>
);

export const DoesNotSetDataSelectedInMultiSelect = () => (
    <Tree.Root multiSelect>
        <Tree.Item id="1" isSelected>
            <Tree.Label>Checked</Tree.Label>
        </Tree.Item>
    </Tree.Root>
);

export const TreeIconWhenGiven = () => (
    <Tree.Root>
        <Tree.Item id="1">
            <Tree.Icon>
                <IconImage size={16} data-test-id="custom-icon" />
            </Tree.Icon>
            <Tree.Label>Row</Tree.Label>
        </Tree.Item>
    </Tree.Root>
);

export const KeepsTheActionsInsideANarrowRow = () => (
    <div style={{ width: 240 }}>
        <Tree.Root>
            <Tree.Item id="1">
                <Tree.Label>
                    A very long label that keeps going well past the width of its container so it must truncate instead
                    of growing
                </Tree.Label>
                <Tree.Action>
                    <button type="button">Row actions</button>
                </Tree.Action>
            </Tree.Item>
        </Tree.Root>
    </div>
);

export const SwapsTheLabelForAFocusedTextInput = () => (
    <Tree.Root>
        <Tree.Item id="1" isRenaming onRename={() => {}}>
            <Tree.Label>Row</Tree.Label>
        </Tree.Item>
    </Tree.Root>
);

export const DoesNotEnterRenameMode = () => (
    <Tree.Root>
        <Tree.Item id="1" isRenaming>
            <Tree.Label>Row</Tree.Label>
        </Tree.Item>
    </Tree.Root>
);

export const DoesNotStartRenamingViaTheF2Hotkey = () => (
    <Tree.Root>
        <Tree.Item id="1" onRename={() => {}}>
            <Tree.Label>Row</Tree.Label>
        </Tree.Item>
    </Tree.Root>
);
