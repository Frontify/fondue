/* (c) Copyright Frontify Ltd., all rights reserved. */

import { Dropdown } from '#/index';

import { Flyout } from '../../Flyout/Flyout';
import { Tree, type TreeChangeState } from '../Tree';

import { ControlledExpansionHarness } from './testutils/ControlledExpansionHarness';
import { RowDialogHarness } from './testutils/RowDialogHarness';
import { TestHarness } from './testutils/TestHarness';

export const EachItemAndFolderAsATreeitem = () => (
    <Tree.Root>
        <Tree.Item id="1">
            <Tree.Label>Alpha</Tree.Label>
        </Tree.Item>
        <Tree.Folder id="f">
            <Tree.FolderHeader>
                <Tree.Label>Folder</Tree.Label>
            </Tree.FolderHeader>
            <Tree.Item id="2">
                <Tree.Label>Beta</Tree.Label>
            </Tree.Item>
        </Tree.Folder>
    </Tree.Root>
);

export const HidesChildrenOfACollapsedFolder = () => (
    <Tree.Root>
        <Tree.Folder id="f">
            <Tree.FolderHeader>
                <Tree.Label>Folder</Tree.Label>
            </Tree.FolderHeader>
            <Tree.Item id="hidden">
                <Tree.Label>HiddenChild</Tree.Label>
            </Tree.Item>
        </Tree.Folder>
    </Tree.Root>
);

export const ShowsChildrenOfAnExpandedFolder = () => (
    <Tree.Root>
        <Tree.Folder id="f" isExpanded>
            <Tree.FolderHeader>
                <Tree.Label>Folder</Tree.Label>
            </Tree.FolderHeader>
            <Tree.Item id="visible">
                <Tree.Label>VisibleChild</Tree.Label>
            </Tree.Item>
        </Tree.Folder>
    </Tree.Root>
);

export const MovesTheSelectedHighlightToTheClickedRow = () => (
    <TestHarness
        initial={[
            { id: '1', name: 'First', isFolder: false, isSelected: true },
            { id: '2', name: 'Second', isFolder: false },
        ]}
    />
);

export const MovesDOMFocusAndTheTabStop = ({ isUpdated = false }: { isUpdated?: boolean }) => {
    if (isUpdated) {
        return (
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>First</Tree.Label>
                </Tree.Item>
                <Tree.Item id="3">
                    <Tree.Label>Third</Tree.Label>
                </Tree.Item>
            </Tree.Root>
        );
    }

    return (
        <Tree.Root>
            <Tree.Item id="1">
                <Tree.Label>First</Tree.Label>
            </Tree.Item>
            <Tree.Item id="2">
                <Tree.Label>Second</Tree.Label>
            </Tree.Item>
            <Tree.Item id="3">
                <Tree.Label>Third</Tree.Label>
            </Tree.Item>
        </Tree.Root>
    );
};

export const RemovingTheLastFocusedRowLeavesThePage = ({ isUpdated = false }: { isUpdated?: boolean }) => {
    if (isUpdated) {
        return <Tree.Root>{[]}</Tree.Root>;
    }

    return (
        <Tree.Root>
            <Tree.Item id="1">
                <Tree.Label>Only</Tree.Label>
            </Tree.Item>
        </Tree.Root>
    );
};

export const MovesDOMFocusToThePreviousRow = ({ isUpdated = false }: { isUpdated?: boolean }) => {
    if (isUpdated) {
        return (
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>First</Tree.Label>
                </Tree.Item>
            </Tree.Root>
        );
    }

    return (
        <Tree.Root>
            <Tree.Item id="1">
                <Tree.Label>First</Tree.Label>
            </Tree.Item>
            <Tree.Item id="2">
                <Tree.Label>Second</Tree.Label>
            </Tree.Item>
        </Tree.Root>
    );
};

export const KeepsDOMFocusOnTheFocusedRow = ({ isUpdated = false }: { isUpdated?: boolean }) => {
    if (isUpdated) {
        return (
            <Tree.Root>
                <Tree.Item id="2">
                    <Tree.Label>Second</Tree.Label>
                </Tree.Item>
                <Tree.Item id="3">
                    <Tree.Label>Third</Tree.Label>
                </Tree.Item>
            </Tree.Root>
        );
    }

    return (
        <Tree.Root>
            <Tree.Item id="1">
                <Tree.Label>First</Tree.Label>
            </Tree.Item>
            <Tree.Item id="2">
                <Tree.Label>Second</Tree.Label>
            </Tree.Item>
            <Tree.Item id="3">
                <Tree.Label>Third</Tree.Label>
            </Tree.Item>
        </Tree.Root>
    );
};

export const MovesDOMFocusToTheCollapsedFolder = ({ isUpdated = false }: { isUpdated?: boolean }) => {
    if (isUpdated) {
        return (
            <Tree.Root>
                <Tree.Folder id="f" isExpanded={false}>
                    <Tree.FolderHeader>
                        <Tree.Label>Folder</Tree.Label>
                    </Tree.FolderHeader>
                    <Tree.Item id="child">
                        <Tree.Label>Child</Tree.Label>
                    </Tree.Item>
                </Tree.Folder>
            </Tree.Root>
        );
    }

    return (
        <Tree.Root>
            <Tree.Folder id="f" isExpanded>
                <Tree.FolderHeader>
                    <Tree.Label>Folder</Tree.Label>
                </Tree.FolderHeader>
                <Tree.Item id="child">
                    <Tree.Label>Child</Tree.Label>
                </Tree.Item>
            </Tree.Folder>
        </Tree.Root>
    );
};

export const RowRemovedAfterMenuDismissed = ({ withActionsRow }: { withActionsRow: boolean }) => (
    <Tree.Root>
        <Tree.Item id="1">
            <Tree.Label>Row1</Tree.Label>
        </Tree.Item>
        {withActionsRow && (
            <Tree.Item id="2">
                <Tree.Label>Row2</Tree.Label>
                <Tree.Action>
                    <Dropdown.Root>
                        <Dropdown.Trigger>
                            <button type="button">Row2 actions</button>
                        </Dropdown.Trigger>
                        <Dropdown.Content>
                            <Dropdown.Item onSelect={() => {}}>Do thing</Dropdown.Item>
                        </Dropdown.Content>
                    </Dropdown.Root>
                </Tree.Action>
            </Tree.Item>
        )}
    </Tree.Root>
);

export const RowRemovedAfterFocusMovedOutside = ({ withActionsRow }: { withActionsRow: boolean }) => (
    <div>
        <button type="button">Outside</button>
        <Tree.Root>
            <Tree.Item id="1">
                <Tree.Label>Row1</Tree.Label>
            </Tree.Item>
            {withActionsRow && (
                <Tree.Item id="2">
                    <Tree.Label>Row2</Tree.Label>
                    <Tree.Action>
                        <Dropdown.Root>
                            <Dropdown.Trigger>
                                <button type="button">Row2 actions</button>
                            </Dropdown.Trigger>
                            <Dropdown.Content>
                                <Dropdown.Item onSelect={() => {}}>Do thing</Dropdown.Item>
                            </Dropdown.Content>
                        </Dropdown.Root>
                    </Tree.Action>
                </Tree.Item>
            )}
            <Tree.Item id="3">
                <Tree.Label>Row3</Tree.Label>
            </Tree.Item>
        </Tree.Root>
    </div>
);

export const RowRemovedAfterActionVanished = ({
    withActionsRow,
    withAction,
}: {
    withActionsRow: boolean;
    withAction: boolean;
}) => (
    <div>
        <button type="button">Outside</button>
        <Tree.Root>
            <Tree.Item id="1">
                <Tree.Label>Row1</Tree.Label>
            </Tree.Item>
            {withActionsRow && (
                <Tree.Item id="2">
                    <Tree.Label>Row2</Tree.Label>
                    {withAction && (
                        <Tree.Action>
                            <button type="button">Row2 action</button>
                        </Tree.Action>
                    )}
                </Tree.Item>
            )}
            <Tree.Item id="3">
                <Tree.Label>Row3</Tree.Label>
            </Tree.Item>
        </Tree.Root>
    </div>
);

export const RowRemovedWhileItsActionHasFocus = ({ isUpdated = false }: { isUpdated?: boolean }) => {
    if (isUpdated) {
        return (
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>First</Tree.Label>
                </Tree.Item>
                <Tree.Item id="3">
                    <Tree.Label>Third</Tree.Label>
                </Tree.Item>
            </Tree.Root>
        );
    }

    return (
        <Tree.Root>
            <Tree.Item id="1">
                <Tree.Label>First</Tree.Label>
            </Tree.Item>
            <Tree.Item id="2">
                <Tree.Label>Second</Tree.Label>
                <Tree.Action>
                    <button type="button">Delete Second</button>
                </Tree.Action>
            </Tree.Item>
            <Tree.Item id="3">
                <Tree.Label>Third</Tree.Label>
            </Tree.Item>
        </Tree.Root>
    );
};

export const TabStopRowRemoved = ({ isUpdated = false }: { isUpdated?: boolean }) => {
    if (isUpdated) {
        return (
            <div>
                <button type="button">Outside</button>
                <Tree.Root>
                    <Tree.Item id="2">
                        <Tree.Label>Second</Tree.Label>
                    </Tree.Item>
                </Tree.Root>
            </div>
        );
    }

    return (
        <div>
            <button type="button">Outside</button>
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>First</Tree.Label>
                </Tree.Item>
                <Tree.Item id="2">
                    <Tree.Label>Second</Tree.Label>
                </Tree.Item>
            </Tree.Root>
        </div>
    );
};

export const TabLandsOnTheSelectedRowThenArrows = () => (
    <div>
        <button type="button">Outside</button>
        <Tree.Root>
            <Tree.Item id="1">
                <Tree.Label>First</Tree.Label>
            </Tree.Item>
            <Tree.Item id="2">
                <Tree.Label>Second</Tree.Label>
            </Tree.Item>
            <Tree.Item id="3" isSelected>
                <Tree.Label>Third</Tree.Label>
            </Tree.Item>
            <Tree.Item id="4">
                <Tree.Label>Fourth</Tree.Label>
            </Tree.Item>
            <Tree.Item id="5">
                <Tree.Label>Fifth</Tree.Label>
            </Tree.Item>
        </Tree.Root>
    </div>
);

export const SelectionChangedWhileFocusOutside = ({ isUpdated = false }: { isUpdated?: boolean }) => {
    if (isUpdated) {
        return (
            <div>
                <button type="button">Outside</button>
                <Tree.Root>
                    <Tree.Item id="1">
                        <Tree.Label>First</Tree.Label>
                    </Tree.Item>
                    <Tree.Item id="2">
                        <Tree.Label>Second</Tree.Label>
                    </Tree.Item>
                    <Tree.Item id="3">
                        <Tree.Label>Third</Tree.Label>
                    </Tree.Item>
                    <Tree.Item id="4" isSelected>
                        <Tree.Label>Fourth</Tree.Label>
                    </Tree.Item>
                </Tree.Root>
            </div>
        );
    }

    return (
        <div>
            <button type="button">Outside</button>
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>First</Tree.Label>
                </Tree.Item>
                <Tree.Item id="2">
                    <Tree.Label>Second</Tree.Label>
                </Tree.Item>
                <Tree.Item id="3">
                    <Tree.Label>Third</Tree.Label>
                </Tree.Item>
                <Tree.Item id="4">
                    <Tree.Label>Fourth</Tree.Label>
                </Tree.Item>
            </Tree.Root>
        </div>
    );
};

export const SelectionChangedWhileFocusInside = ({ isUpdated = false }: { isUpdated?: boolean }) => {
    if (isUpdated) {
        return (
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>First</Tree.Label>
                </Tree.Item>
                <Tree.Item id="2">
                    <Tree.Label>Second</Tree.Label>
                </Tree.Item>
                <Tree.Item id="3">
                    <Tree.Label>Third</Tree.Label>
                </Tree.Item>
                <Tree.Item id="4" isSelected>
                    <Tree.Label>Fourth</Tree.Label>
                </Tree.Item>
            </Tree.Root>
        );
    }

    return (
        <Tree.Root>
            <Tree.Item id="1">
                <Tree.Label>First</Tree.Label>
            </Tree.Item>
            <Tree.Item id="2" isSelected>
                <Tree.Label>Second</Tree.Label>
            </Tree.Item>
            <Tree.Item id="3">
                <Tree.Label>Third</Tree.Label>
            </Tree.Item>
            <Tree.Item id="4">
                <Tree.Label>Fourth</Tree.Label>
            </Tree.Item>
        </Tree.Root>
    );
};

export const ASelectedRowHiddenInACollapsedFolder = () => (
    <div>
        <button type="button">Outside</button>
        <Tree.Root>
            <Tree.Item id="1">
                <Tree.Label>First</Tree.Label>
            </Tree.Item>
            <Tree.Folder id="f">
                <Tree.FolderHeader>
                    <Tree.Label>Folder</Tree.Label>
                </Tree.FolderHeader>
                <Tree.Item id="hidden" isSelected>
                    <Tree.Label>HiddenChild</Tree.Label>
                </Tree.Item>
            </Tree.Folder>
        </Tree.Root>
    </div>
);

export const TabbingBackInAfterTheFocusedRow = ({ isUpdated = false }: { isUpdated?: boolean }) => {
    if (isUpdated) {
        return (
            <div>
                <button type="button">Outside</button>
                <Tree.Root>
                    <Tree.Item id="1" isSelected>
                        <Tree.Label>First</Tree.Label>
                    </Tree.Item>
                    <Tree.Item id="2">
                        <Tree.Label>Second</Tree.Label>
                    </Tree.Item>
                </Tree.Root>
                <button type="button">After</button>
            </div>
        );
    }

    return (
        <div>
            <button type="button">Outside</button>
            <Tree.Root>
                <Tree.Item id="1" isSelected>
                    <Tree.Label>First</Tree.Label>
                </Tree.Item>
                <Tree.Item id="2">
                    <Tree.Label>Second</Tree.Label>
                </Tree.Item>
                <Tree.Item id="3">
                    <Tree.Label>Third</Tree.Label>
                </Tree.Item>
            </Tree.Root>
            <button type="button">After</button>
        </div>
    );
};

export const TabbingBackInAfterLeavingTheTreeReturns = () => (
    <div>
        <Tree.Root>
            <Tree.Item id="a">
                <Tree.Label>A</Tree.Label>
            </Tree.Item>
            <Tree.Item id="b" isSelected>
                <Tree.Label>B</Tree.Label>
            </Tree.Item>
            <Tree.Item id="c">
                <Tree.Label>C</Tree.Label>
            </Tree.Item>
        </Tree.Root>
        <button type="button">After</button>
    </div>
);

export const ClickingEmptyPageSpaceAfterFocusingARow = () => (
    <div>
        <div data-testid="pad" style={{ height: 40 }} />
        <Tree.Root>
            <Tree.Item id="a">
                <Tree.Label>A</Tree.Label>
            </Tree.Item>
            <Tree.Item id="b" isSelected>
                <Tree.Label>B</Tree.Label>
            </Tree.Item>
            <Tree.Item id="c">
                <Tree.Label>C</Tree.Label>
            </Tree.Item>
        </Tree.Root>
    </div>
);

export const ASameRowDOMBlurFocusRoundTrip = () => (
    <Tree.Root>
        <Tree.Item id="0" isSelected>
            <Tree.Label>Row0</Tree.Label>
        </Tree.Item>
        <Tree.Item id="1">
            <Tree.Label>Row1</Tree.Label>
        </Tree.Item>
        <Tree.Item id="2">
            <Tree.Label>Row2</Tree.Label>
        </Tree.Item>
        <Tree.Item id="3">
            <Tree.Label>Row3</Tree.Label>
        </Tree.Item>
    </Tree.Root>
);

export const EscapeClosingAPortalledDropdownDoesNotDesync = () => (
    <Tree.Root>
        <Tree.Item id="1" isSelected>
            <Tree.Label>Row1</Tree.Label>
        </Tree.Item>
        <Tree.Item id="2">
            <Tree.Label>Row2</Tree.Label>
        </Tree.Item>
        <Tree.Item id="3">
            <Tree.Label>Row3</Tree.Label>
            <Tree.Action>
                <Dropdown.Root>
                    <Dropdown.Trigger>
                        <button type="button">Row3 actions</button>
                    </Dropdown.Trigger>
                    <Dropdown.Content>
                        <Dropdown.Item onSelect={() => {}}>Do thing</Dropdown.Item>
                    </Dropdown.Content>
                </Dropdown.Root>
            </Tree.Action>
        </Tree.Item>
        <Tree.Item id="4">
            <Tree.Label>Row4</Tree.Label>
        </Tree.Item>
        <Tree.Item id="5">
            <Tree.Label>Row5</Tree.Label>
        </Tree.Item>
    </Tree.Root>
);

export const TabLandsOnTheSelectedRow = ({ step = 0 }: { step?: number }) => {
    if (step === 1) {
        return (
            <div>
                <button type="button">Outside</button>
                <Tree.Root>{[]}</Tree.Root>
            </div>
        );
    }
    if (step === 2) {
        return (
            <div>
                <button type="button">Outside</button>
                <Tree.Root>
                    <Tree.Item id="a">
                        <Tree.Label>First</Tree.Label>
                    </Tree.Item>
                    <Tree.Item id="b" isSelected>
                        <Tree.Label>Second</Tree.Label>
                    </Tree.Item>
                </Tree.Root>
            </div>
        );
    }

    return (
        <div>
            <button type="button">Outside</button>
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>Only</Tree.Label>
                </Tree.Item>
            </Tree.Root>
        </div>
    );
};

export const ClickingAwayFromAnOpenPortalledDropdown = () => {
    return (
        <Tree.Root>
            <Tree.Item id="1" isSelected>
                <Tree.Label>Row1</Tree.Label>
            </Tree.Item>
            <Tree.Item id="2">
                <Tree.Label>Row2</Tree.Label>
            </Tree.Item>
            <Tree.Item id="3">
                <Tree.Label>Row3</Tree.Label>
                <Tree.Action>
                    <Dropdown.Root>
                        <Dropdown.Trigger>
                            <button type="button">Row3 actions</button>
                        </Dropdown.Trigger>
                        <Dropdown.Content>
                            <Dropdown.Item onSelect={() => {}}>Do thing</Dropdown.Item>
                        </Dropdown.Content>
                    </Dropdown.Root>
                </Tree.Action>
            </Tree.Item>
            <Tree.Item id="4">
                <Tree.Label>Row4</Tree.Label>
            </Tree.Item>
            <Tree.Item id="5">
                <Tree.Label>Row5</Tree.Label>
            </Tree.Item>
        </Tree.Root>
    );
};

export const MovesDOMFocusToTheNextRow = ({ isUpdated = false }: { isUpdated?: boolean }) => {
    if (isUpdated) {
        return (
            <Tree.Root>
                <Tree.Item id="1">
                    <Tree.Label>First</Tree.Label>
                </Tree.Item>
                <Tree.Item id="3">
                    <Tree.Label>Third</Tree.Label>
                </Tree.Item>
            </Tree.Root>
        );
    }

    return (
        <Tree.Root>
            <Tree.Item id="1">
                <Tree.Label>First</Tree.Label>
            </Tree.Item>
            <Tree.Item id="2">
                <Tree.Label>Second</Tree.Label>
                <Tree.Action>
                    <Dropdown.Root>
                        <Dropdown.Trigger>
                            <button type="button">Second actions</button>
                        </Dropdown.Trigger>
                        <Dropdown.Content>
                            <Dropdown.Item onSelect={() => {}}>Delete</Dropdown.Item>
                        </Dropdown.Content>
                    </Dropdown.Root>
                </Tree.Action>
            </Tree.Item>
            <Tree.Item id="3">
                <Tree.Label>Third</Tree.Label>
            </Tree.Item>
        </Tree.Root>
    );
};

export const RowDialog = ({ modal }: { modal: boolean }) => <RowDialogHarness modal={modal} />;

export const FiresPerItemOnClickWhenTheRow = ({ onClick }: { onClick: (...args: unknown[]) => void }) => (
    <Tree.Root>
        <Tree.Item id="1" onClick={onClick}>
            <Tree.Label>Row</Tree.Label>
        </Tree.Item>
    </Tree.Root>
);

export const ADoubleClickFiresOnDoubleClick = ({
    onClick,
    onDoubleClick,
    onClick2,
}: {
    onClick: (...args: unknown[]) => void;
    onDoubleClick: (...args: unknown[]) => void;
    onClick2: (...args: unknown[]) => void;
}) => (
    <Tree.Root>
        <Tree.Item id="1" onClick={onClick} onDoubleClick={onDoubleClick}>
            <Tree.Label>Row</Tree.Label>
        </Tree.Item>
        <Tree.Item id="2" onClick={onClick2}>
            <Tree.Label>Other</Tree.Label>
        </Tree.Item>
    </Tree.Root>
);

export const ADoubleClickOnAnUnselectedFolder = ({ onDoubleClick }: { onDoubleClick: (id: string) => void }) => (
    <TestHarness
        initial={[
            {
                id: 'f',
                name: 'Folder',
                isFolder: true,
                isExpanded: false,
                children: [{ id: 'c', name: 'Child', isFolder: false }],
            },
        ]}
        onDoubleClick={onDoubleClick}
    />
);

export const ADisabledRowDoesNotFireOnDouble = ({
    onDoubleClick,
    onDoubleClick2,
}: {
    onDoubleClick: (...args: unknown[]) => void;
    onDoubleClick2: (...args: unknown[]) => void;
}) => (
    <Tree.Root>
        <Tree.Item id="off" isDisabled onDoubleClick={onDoubleClick}>
            <Tree.Label>Off</Tree.Label>
        </Tree.Item>
        <Tree.Item id="on" onDoubleClick={onDoubleClick2}>
            <Tree.Label>On</Tree.Label>
        </Tree.Item>
    </Tree.Root>
);

export const CheckboxPerRowOnlyWhenMultiSelect = () => (
    <Tree.Root>
        <Tree.Item id="1">
            <Tree.Label>One</Tree.Label>
        </Tree.Item>
        <Tree.Item id="2">
            <Tree.Label>Two</Tree.Label>
        </Tree.Item>
    </Tree.Root>
);

export const CheckboxPerRowOnlyWhenMultiSelectIs = () => (
    <Tree.Root multiSelect>
        <Tree.Item id="1">
            <Tree.Label>One</Tree.Label>
        </Tree.Item>
        <Tree.Item id="2">
            <Tree.Label>Two</Tree.Label>
        </Tree.Item>
    </Tree.Root>
);

export const SelectsAClickedRowWhenMultiSelect = ({
    onChange,
    isUpdated = false,
}: {
    onChange: (state: TreeChangeState) => void;
    isUpdated?: boolean;
}) => {
    const rows = (
        <Tree.Item id="1">
            <Tree.Label>One</Tree.Label>
        </Tree.Item>
    );
    if (isUpdated) {
        return <Tree.Root onChange={onChange}>{rows}</Tree.Root>;
    }

    return (
        <Tree.Root multiSelect onChange={onChange}>
            {rows}
        </Tree.Root>
    );
};

export const TogglesAriaCheckedWhenACheckboxIsClicked = () => (
    <TestHarness
        multiSelect
        initial={[
            { id: '1', name: 'One', isFolder: false },
            { id: '2', name: 'Two', isFolder: false },
        ]}
    />
);

export const EmitsOnChangeWithToggledIsSelected = ({ onChange }: { onChange: (state: TreeChangeState) => void }) => (
    <TestHarness
        multiSelect
        initial={[
            { id: '1', name: 'One', isFolder: false },
            { id: '2', name: 'Two', isFolder: false },
        ]}
        onChange={onChange}
    />
);

export const EmitsOnChangeWithIndeterminateOnAPartially = ({
    onChange,
}: {
    onChange: (state: TreeChangeState) => void;
}) => (
    <TestHarness
        multiSelect
        initial={[
            {
                id: 'f',
                name: 'Folder',
                isFolder: true,
                isExpanded: true,
                children: [
                    { id: 'a', name: 'A', isFolder: false },
                    { id: 'b', name: 'B', isFolder: false },
                ],
            },
        ]}
        onChange={onChange}
    />
);

export const FolderCheckboxCascadesToDescendants = () => (
    <TestHarness
        multiSelect
        initial={[
            {
                id: 'f',
                name: 'Folder',
                isFolder: true,
                isExpanded: true,
                children: [
                    { id: 'a', name: 'A', isFolder: false },
                    { id: 'b', name: 'B', isFolder: false },
                ],
            },
        ]}
    />
);

export const ClickingAnUnselectedFolderSelectsItWithoutToggling = ({
    onExpandChange,
    onSelectChange,
}: {
    onExpandChange: (isExpanded: boolean) => void;
    onSelectChange: (isSelected: boolean) => void;
}) => (
    <Tree.Root>
        <Tree.Folder id="f" onExpandChange={onExpandChange} onSelectChange={onSelectChange}>
            <Tree.FolderHeader>
                <Tree.Label>Folder</Tree.Label>
            </Tree.FolderHeader>
            <Tree.Item id="child">
                <Tree.Label>Child</Tree.Label>
            </Tree.Item>
        </Tree.Folder>
    </Tree.Root>
);

export const ClickingTheSelectedFolderTogglesItOpen = ({
    onExpandChange,
}: {
    onExpandChange: (isExpanded: boolean) => void;
}) => (
    <Tree.Root>
        <Tree.Folder id="f" isSelected onExpandChange={onExpandChange}>
            <Tree.FolderHeader>
                <Tree.Label>Folder</Tree.Label>
            </Tree.FolderHeader>
            <Tree.Item id="child">
                <Tree.Label>Child</Tree.Label>
            </Tree.Item>
        </Tree.Folder>
    </Tree.Root>
);

export const WithFolderClickTypeToggleEveryClick = () => <ControlledExpansionHarness folderClickType="toggle" />;

export const WithFolderClickTypeToggleTheFirstClick = ({
    onExpandChange,
    onSelectChange,
}: {
    onExpandChange: (isExpanded: boolean) => void;
    onSelectChange: (isSelected: boolean) => void;
}) => (
    <Tree.Root folderClickType="toggle">
        <Tree.Folder id="f" onExpandChange={onExpandChange} onSelectChange={onSelectChange}>
            <Tree.FolderHeader>
                <Tree.Label>Folder</Tree.Label>
            </Tree.FolderHeader>
            <Tree.Item id="child">
                <Tree.Label>Child</Tree.Label>
            </Tree.Item>
        </Tree.Folder>
    </Tree.Root>
);

export const LoadingRowInsideAnExpandedFolderThatContains = () => (
    <Tree.Root>
        <Tree.Folder id="f" isExpanded>
            <Tree.FolderHeader>
                <Tree.Label>Folder</Tree.Label>
            </Tree.FolderHeader>
            <Tree.Loading />
        </Tree.Folder>
    </Tree.Root>
);

export const DoesNotRenderALoadingRow = () => (
    <Tree.Root>
        <Tree.Folder id="f">
            <Tree.FolderHeader>
                <Tree.Label>Folder</Tree.Label>
            </Tree.FolderHeader>
            <Tree.Loading />
        </Tree.Folder>
    </Tree.Root>
);

export const RootLevelLoadingRowWhenTreeLoading = () => (
    <Tree.Root>
        <Tree.Item id="1">
            <Tree.Label>Existing</Tree.Label>
        </Tree.Item>
        <Tree.Loading />
    </Tree.Root>
);

export const TreeActionContent = () => (
    <Tree.Root>
        <Tree.Item id="1">
            <Tree.Label>Row</Tree.Label>
            <Tree.Action>
                <button type="button" data-test-id="row-action">
                    do-thing
                </button>
            </Tree.Action>
        </Tree.Item>
    </Tree.Root>
);

export const TreeActionFromAFolderHeader = () => (
    <Tree.Root>
        <Tree.Folder id="f">
            <Tree.FolderHeader>
                <Tree.Label>Folder</Tree.Label>
                <Tree.Action>
                    <button type="button" data-test-id="folder-action">
                        do-thing
                    </button>
                </Tree.Action>
            </Tree.FolderHeader>
            <Tree.Item id="x">
                <Tree.Label>X</Tree.Label>
            </Tree.Item>
        </Tree.Folder>
    </Tree.Root>
);

export const DoesNotBubbleClicksFromTheActionArea = ({ onClick }: { onClick: (...args: unknown[]) => void }) => (
    <Tree.Root>
        <Tree.Item id="1" onClick={onClick}>
            <Tree.Label>Row</Tree.Label>
            <Tree.Action>
                <button type="button" data-test-id="row-action">
                    go
                </button>
            </Tree.Action>
        </Tree.Item>
    </Tree.Root>
);

export const TreeDecoratorContentAfterTheLabel = () => (
    <Tree.Root>
        <Tree.Item id="1">
            <Tree.Label>Row</Tree.Label>
            <Tree.Decorator>
                <span data-test-id="row-decorator">hidden</span>
            </Tree.Decorator>
        </Tree.Item>
    </Tree.Root>
);

export const TreeDecoratorFromAFolderHeader = () => (
    <Tree.Root>
        <Tree.Folder id="f">
            <Tree.FolderHeader>
                <Tree.Label>Folder</Tree.Label>
                <Tree.Decorator>
                    <span data-test-id="folder-decorator">hidden</span>
                </Tree.Decorator>
            </Tree.FolderHeader>
            <Tree.Item id="x">
                <Tree.Label>X</Tree.Label>
            </Tree.Item>
        </Tree.Folder>
    </Tree.Root>
);

export const DoesNotBubbleClicksFromTheDecorator = ({ onClick }: { onClick: (...args: unknown[]) => void }) => (
    <Tree.Root>
        <Tree.Item id="1" onClick={onClick}>
            <Tree.Label>Row</Tree.Label>
            <Tree.Decorator>
                <span data-test-id="row-decorator">hidden</span>
            </Tree.Decorator>
        </Tree.Item>
    </Tree.Root>
);

export const BubblesClicksFromTheDecoratorToTheRow = ({ onClick }: { onClick: (...args: unknown[]) => void }) => (
    <Tree.Root>
        <Tree.Item id="1" onClick={onClick}>
            <Tree.Label>Row</Tree.Label>
            <Tree.Decorator propagateClicks>
                <span data-test-id="row-decorator">hidden</span>
            </Tree.Decorator>
        </Tree.Item>
    </Tree.Root>
);

export const DoesNotSelectOrExpandAFolder = ({
    onClick,
    onExpandChange,
}: {
    onClick: (...args: unknown[]) => void;
    onExpandChange: (isExpanded: boolean) => void;
}) => (
    <Tree.Root>
        <Tree.Folder id="f" onClick={onClick} onExpandChange={onExpandChange}>
            <Tree.FolderHeader>
                <Tree.Label>Folder</Tree.Label>
                <Tree.Decorator>
                    <Flyout.Root open>
                        <Flyout.Trigger>
                            <button type="button">targets</button>
                        </Flyout.Trigger>
                        <Flyout.Content>
                            <Flyout.Body>
                                <button type="button" data-test-id="flyout-option">
                                    All viewers
                                </button>
                            </Flyout.Body>
                        </Flyout.Content>
                    </Flyout.Root>
                </Tree.Decorator>
            </Tree.FolderHeader>
            <Tree.Item id="x">
                <Tree.Label>X</Tree.Label>
            </Tree.Item>
        </Tree.Folder>
    </Tree.Root>
);

export const HidesTheDecoratorWhileTheRowIsRenaming = () => (
    <Tree.Root>
        <Tree.Item id="1" isRenaming onRename={() => {}}>
            <Tree.Label>Row</Tree.Label>
            <Tree.Decorator>
                <span data-test-id="row-decorator">hidden</span>
            </Tree.Decorator>
        </Tree.Item>
    </Tree.Root>
);

export const StartingARenameFromAnActionTyping = ({
    initial,
    onRename,
    onRenamingChange,
}: {
    initial: { id: string; name: string; isFolder: boolean }[];
    onRename: (id: string, newName: string) => void;
    onRenamingChange: (id: string, isRenaming: boolean) => void;
}) => <TestHarness renameable initial={initial} onRename={onRename} onRenamingChange={onRenamingChange} />;

export const FocusReturnsToTheRenamedRowOnCommit = ({
    initial,
}: {
    initial: { id: string; name: string; isFolder: boolean }[];
}) => <TestHarness renameable initial={initial} onRename={() => {}} />;

export const ClickingOutsideTheTreeCommitsWithoutStealingFocus = ({
    initial,
    onRename,
}: {
    initial: { id: string; name: string; isFolder: boolean }[];
    onRename: (id: string, newName: string) => void;
}) => <TestHarness renameable initial={initial} onRename={onRename} />;

export const ClickingOutsideWhileRenamingANonSelectedRow = () => (
    <TestHarness
        renameable
        initial={[
            { id: '1', name: 'First', isFolder: false, isSelected: true },
            { id: '2', name: 'Second', isFolder: false },
        ]}
        onRename={() => {}}
    />
);

export const OnChangeCarriesTheNewNameOnCommit = ({
    initial,
    onChange,
}: {
    initial: { id: string; name: string; isFolder: boolean }[];
    onChange: (state: TreeChangeState) => void;
}) => <TestHarness renameable initial={initial} onChange={onChange} />;

export const DraggableRowsOnlyWhenReorderable = () => (
    <Tree.Root>
        <Tree.Item id="1">
            <Tree.Label>Row</Tree.Label>
        </Tree.Item>
    </Tree.Root>
);

export const DraggableRowsOnlyWhenReorderable2 = () => (
    <Tree.Root reorderable>
        <Tree.Item id="1">
            <Tree.Label>Row</Tree.Label>
        </Tree.Item>
    </Tree.Root>
);

export const AddsAndRemovesDragBehaviorWhenReorderableChanges = ({ isUpdated = false }: { isUpdated?: boolean }) => {
    const rows = (
        <Tree.Item id="1">
            <Tree.Label>Row</Tree.Label>
        </Tree.Item>
    );
    if (isUpdated) {
        return <Tree.Root reorderable>{rows}</Tree.Root>;
    }

    return <Tree.Root>{rows}</Tree.Root>;
};

export const AlignsReorderableAndStaticRowsWithTheHandle = () => (
    <div>
        <Tree.Root>
            <Tree.Item id="static-1">
                <Tree.Label>Static row</Tree.Label>
            </Tree.Item>
        </Tree.Root>
        <Tree.Root reorderable>
            <Tree.Item id="reorderable-1">
                <Tree.Label>Reorderable row</Tree.Label>
            </Tree.Item>
        </Tree.Root>
    </div>
);

export const ExposesAScreenReaderHintAnnouncingCheckboxReorder = () => (
    <Tree.Root multiSelect reorderable>
        <Tree.Item id="1">
            <Tree.Label>Row</Tree.Label>
        </Tree.Item>
    </Tree.Root>
);

export const IndentsEachLevelByTheStepHeadlessTree = () => (
    <Tree.Root>
        <Tree.Folder id="f" isExpanded>
            <Tree.FolderHeader>
                <Tree.Label>Folder</Tree.Label>
            </Tree.FolderHeader>
            <Tree.Item id="1">
                <Tree.Label>Child</Tree.Label>
            </Tree.Item>
        </Tree.Folder>
    </Tree.Root>
);

export const MountsWithoutCrashingWhenACustomRootAccepts = () => (
    <Tree.Root reorderable accepts={() => false}>
        <Tree.Item id="1">
            <Tree.Label>Row</Tree.Label>
        </Tree.Item>
    </Tree.Root>
);
