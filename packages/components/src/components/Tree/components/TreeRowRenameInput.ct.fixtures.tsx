/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Tree } from '../Tree';

import { RenameMenuHarness } from './testutils/RenameMenuHarness';

export const IsFocusedWithTheFullLabelPreSelected = () => (
    <Tree.Root>
        <Tree.Item id="1" isRenaming onRename={() => {}}>
            <Tree.Label>Document</Tree.Label>
        </Tree.Item>
    </Tree.Root>
);

export const ClickingIntoTheInputDoesNotSelect = ({ onClick }: { onClick: (...args: unknown[]) => void }) => (
    <Tree.Root>
        <Tree.Item id="1" isRenaming onRename={() => {}} onClick={onClick}>
            <Tree.Label>Document</Tree.Label>
        </Tree.Item>
    </Tree.Root>
);

export const OpeningAnotherRowsActionMenuCommitsWithoutClosing = ({
    onRename,
}: {
    onRename: (newName: string) => void;
}) => <RenameMenuHarness onRename={onRename} />;

export const TabFromTheInputLeavesFocus = () => (
    <Tree.Root>
        <Tree.Item id="1" isRenaming onRename={() => {}}>
            <Tree.Label>Document</Tree.Label>
            <Tree.Action>
                <button type="button">Document actions</button>
            </Tree.Action>
        </Tree.Item>
    </Tree.Root>
);

export const TheRowIsNotDraggableWhileRenaming = () => (
    <Tree.Root reorderable>
        <Tree.Item id="1" isRenaming onRename={() => {}}>
            <Tree.Label>Document</Tree.Label>
        </Tree.Item>
        <Tree.Item id="2">
            <Tree.Label>Other</Tree.Label>
        </Tree.Item>
    </Tree.Root>
);
