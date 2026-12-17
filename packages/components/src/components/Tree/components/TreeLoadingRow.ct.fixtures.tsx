/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Tree } from '../Tree';

export const TranslatedLoadingLabel = () => (
    <Tree.Root>
        <Tree.Loading />
    </Tree.Root>
);

export const InsideAnExpandedFolderWhenNested = () => (
    <Tree.Root>
        <Tree.Folder id="f" isExpanded>
            <Tree.FolderHeader>
                <Tree.Label>Folder</Tree.Label>
            </Tree.FolderHeader>
            <Tree.Loading />
        </Tree.Folder>
    </Tree.Root>
);

export const IsOmittedWhenTheSurroundingFolderIsCollapsed = () => (
    <Tree.Root>
        <Tree.Folder id="f">
            <Tree.FolderHeader>
                <Tree.Label>Folder</Tree.Label>
            </Tree.FolderHeader>
            <Tree.Loading />
        </Tree.Folder>
    </Tree.Root>
);

export const LinesItsChevronSlotUpWithAReal = () => (
    <Tree.Root multiSelect reorderable>
        <Tree.Folder id="f" isExpanded>
            <Tree.FolderHeader>
                <Tree.Label>Folder</Tree.Label>
            </Tree.FolderHeader>
            <Tree.Item id="1">
                <Tree.Label>Sibling</Tree.Label>
            </Tree.Item>
            <Tree.Loading />
        </Tree.Folder>
    </Tree.Root>
);
