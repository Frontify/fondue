/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Tree } from '../Tree';

export const ALeafRendersNoChevronGlyphSvg = () => (
    <Tree.Root>
        <Tree.Item id="1">
            <Tree.Label>Leaf</Tree.Label>
        </Tree.Item>
    </Tree.Root>
);

export const ACollapsedFolderRendersTheRightCaret = () => (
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

export const AnExpandedFolderRendersTheDownCaret = () => (
    <Tree.Root>
        <Tree.Folder id="f" isExpanded>
            <Tree.FolderHeader>
                <Tree.Label>Folder</Tree.Label>
            </Tree.FolderHeader>
            <Tree.Item id="x">
                <Tree.Label>X</Tree.Label>
            </Tree.Item>
        </Tree.Folder>
    </Tree.Root>
);
