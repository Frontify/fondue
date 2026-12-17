/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Tree } from '../Tree';

export const OneCheckboxPerRowInMultiSelectMode = () => (
    <Tree.Root multiSelect>
        <Tree.Item id="1">
            <Tree.Label>One</Tree.Label>
        </Tree.Item>
        <Tree.Item id="2">
            <Tree.Label>Two</Tree.Label>
        </Tree.Item>
    </Tree.Root>
);

export const ClickingTheCheckboxDoesNotBubble = ({ onClick }: { onClick: (...args: unknown[]) => void }) => (
    <Tree.Root multiSelect>
        <Tree.Item id="1" onClick={onClick}>
            <Tree.Label>Row</Tree.Label>
        </Tree.Item>
    </Tree.Root>
);

export const AFolderWhoseDescendantsArePartiallySelectedReports = () => (
    <Tree.Root multiSelect>
        <Tree.Folder id="f" isExpanded>
            <Tree.FolderHeader>
                <Tree.Label>Folder</Tree.Label>
            </Tree.FolderHeader>
            <Tree.Item id="a" isSelected>
                <Tree.Label>A</Tree.Label>
            </Tree.Item>
            <Tree.Item id="b">
                <Tree.Label>B</Tree.Label>
            </Tree.Item>
        </Tree.Folder>
    </Tree.Root>
);

export const AFolderWhoseDescendantsAreAllSelectedReports = () => (
    <Tree.Root multiSelect>
        <Tree.Folder id="f" isExpanded>
            <Tree.FolderHeader>
                <Tree.Label>Folder</Tree.Label>
            </Tree.FolderHeader>
            <Tree.Item id="a" isSelected>
                <Tree.Label>A</Tree.Label>
            </Tree.Item>
            <Tree.Item id="b" isSelected>
                <Tree.Label>B</Tree.Label>
            </Tree.Item>
        </Tree.Folder>
    </Tree.Root>
);

export const CheckingAFolderWithNoLoadedChildrenFires = ({
    onSelectChange,
}: {
    onSelectChange: (isSelected: boolean) => void;
}) => (
    <Tree.Root multiSelect>
        <Tree.Folder id="lazy" onSelectChange={onSelectChange}>
            <Tree.FolderHeader>
                <Tree.Label>Lazy</Tree.Label>
            </Tree.FolderHeader>
            <Tree.Loading />
        </Tree.Folder>
    </Tree.Root>
);

export const ACheckedFolderWithNoLoadedChildrenReports = () => (
    <Tree.Root multiSelect>
        <Tree.Folder id="lazy" isSelected>
            <Tree.FolderHeader>
                <Tree.Label>Lazy</Tree.Label>
            </Tree.FolderHeader>
        </Tree.Folder>
    </Tree.Root>
);

export const ACheckedCollapsedSubfolderCountsTowardItsAncestor = () => (
    <Tree.Root multiSelect>
        <Tree.Folder id="group" isExpanded>
            <Tree.FolderHeader>
                <Tree.Label>Group</Tree.Label>
            </Tree.FolderHeader>
            <Tree.Folder id="doc" isSelected>
                <Tree.FolderHeader>
                    <Tree.Label>Doc</Tree.Label>
                </Tree.FolderHeader>
            </Tree.Folder>
            <Tree.Item id="a">
                <Tree.Label>A</Tree.Label>
            </Tree.Item>
        </Tree.Folder>
    </Tree.Root>
);
