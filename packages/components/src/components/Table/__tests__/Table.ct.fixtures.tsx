/* (c) Copyright Frontify Ltd., all rights reserved. */

import sinon from 'sinon';

import { Table } from '../Table';

export const BasicTableStructure = () => (
    <Table.Root aria-label="Test Table" data-test-id="table-root">
        <Table.Header>
            <Table.Row>
                <Table.HeaderCell>Name</Table.HeaderCell>
                <Table.HeaderCell>Value</Table.HeaderCell>
            </Table.Row>
        </Table.Header>
        <Table.Body>
            <Table.Row>
                <Table.RowCell>Test</Table.RowCell>
                <Table.RowCell>123</Table.RowCell>
            </Table.Row>
        </Table.Body>
    </Table.Root>
);

export const HandleTableLayoutModes = () => (
    <Table.Root layout="fixed" aria-label="Table" data-test-id="table-root">
        <Table.Caption>Table Caption</Table.Caption>
        <Table.Header>
            <Table.Row>
                <Table.HeaderCell>Name</Table.HeaderCell>
            </Table.Row>
        </Table.Header>
    </Table.Root>
);

export const HandleTableFontSizeSmall = () => (
    <Table.Root aria-label="Table" data-test-id="table-root">
        <Table.Caption>Table Caption</Table.Caption>
        <Table.Header>
            <Table.Row>
                <Table.HeaderCell>Name</Table.HeaderCell>
            </Table.Row>
        </Table.Header>
    </Table.Root>
);

export const HandleTableFontSizeMedium = () => (
    <Table.Root fontSize="small" aria-label="Table" data-test-id="table-root">
        <Table.Caption>Table Caption</Table.Caption>
        <Table.Header>
            <Table.Row>
                <Table.HeaderCell>Name</Table.HeaderCell>
            </Table.Row>
        </Table.Header>
    </Table.Root>
);

export const HandleARIAAttributes = () => (
    <Table.Root aria-label="Test Table" aria-describedby="table-desc" data-test-id="table-root">
        <Table.Header>
            <Table.Row>
                <Table.HeaderCell>Name</Table.HeaderCell>
            </Table.Row>
        </Table.Header>
    </Table.Root>
);

export const HandleStickyHeaderAndARIAAttributes = () => (
    <Table.Root aria-label="Table" data-test-id="table-root">
        <Table.Header sticky aria-label="Header Section" aria-busy>
            <Table.Row>
                <Table.HeaderCell>Name</Table.HeaderCell>
            </Table.Row>
        </Table.Header>
    </Table.Root>
);

export const HandleHeaderWithLoadingState = () => (
    <Table.Root aria-label="Table" data-test-id="table-root">
        <Table.Header sticky>
            <Table.Row>
                <Table.HeaderCell state="loading">Name</Table.HeaderCell>
            </Table.Row>
        </Table.Header>
    </Table.Root>
);

export const SetAriaBusyOnTheBody = () => (
    <Table.Root aria-label="Table" data-test-id="table-root">
        <Table.Body aria-busy>
            <Table.Row>
                <Table.RowCell>Test</Table.RowCell>
            </Table.Row>
        </Table.Body>
    </Table.Root>
);

export const HandleAllHeaderCellConfigurations = ({
    onSortChange,
}: {
    onSortChange: (direction: 'ascending' | 'descending' | undefined) => void;
}) => (
    <Table.Root aria-label="Table" data-test-id="table-root">
        <Table.Header>
            <Table.Row>
                <Table.HeaderCell
                    scope="col"
                    width="100px"
                    align="right"
                    truncate
                    noShrink
                    sortDirection="ascending"
                    onSortChange={onSortChange}
                    sortTranslations={{
                        sortAscending: 'Sort {column} up',
                        sortDescending: 'Sort {column} down',
                    }}
                >
                    Name
                </Table.HeaderCell>
            </Table.Row>
        </Table.Header>
    </Table.Root>
);

export const HandleAllRowStatesAndInteractions = ({
    onClick,
    onButtonClick,
}: {
    onClick: (selected: boolean) => void;
    onButtonClick: (...args: unknown[]) => void;
}) => (
    <Table.Root aria-label="Table" data-test-id="table-root">
        <Table.Body>
            <Table.Row disabled aria-label="Test Row">
                <Table.RowCell>Test</Table.RowCell>
                <Table.RowCell>Test</Table.RowCell>
            </Table.Row>
            <Table.Row selected>
                <Table.RowCell>Test</Table.RowCell>
                <Table.RowCell>Test</Table.RowCell>
            </Table.Row>
            <Table.Row onClick={onClick}>
                <Table.RowCell>Test</Table.RowCell>
                <Table.RowCell>Test</Table.RowCell>
            </Table.Row>
            <Table.Row onClick={onClick}>
                <Table.RowCell>Test</Table.RowCell>
                <Table.RowCell>
                    <button type="button" onClick={onButtonClick}>
                        Test
                    </button>
                </Table.RowCell>
            </Table.Row>
            <Table.Row onClick={onClick}>
                <Table.RowCell>Test</Table.RowCell>
                <Table.RowCell>
                    <input type="text" />
                </Table.RowCell>
            </Table.Row>
        </Table.Body>
    </Table.Root>
);

export const HandleAllCellConfigurations = () => (
    <Table.Root aria-label="Table" data-test-id="table-root">
        <Table.Body>
            <Table.Row>
                <Table.RowCell truncate align="center" aria-label="Test Cell">
                    Very long content that should be truncated
                </Table.RowCell>
            </Table.Row>
        </Table.Body>
    </Table.Root>
);

export const CycleThroughSortDirections = ({
    onSortChange,
}: {
    onSortChange: (direction: 'ascending' | 'descending' | undefined) => void;
}) => (
    <Table.Root aria-label="Table" data-test-id="table-root">
        <Table.Header>
            <Table.Row>
                <Table.HeaderCell onSortChange={onSortChange}>Name</Table.HeaderCell>
            </Table.Row>
        </Table.Header>
    </Table.Root>
);

export const HandleSortingFunctionality = ({
    onSortChange,
}: {
    onSortChange: (direction: 'ascending' | 'descending' | undefined) => void;
}) => (
    <Table.Root aria-label="Table" data-test-id="table-root">
        <Table.Header>
            <Table.Row>
                <Table.HeaderCell sortDirection="ascending" onSortChange={onSortChange}>
                    Name
                </Table.HeaderCell>
            </Table.Row>
        </Table.Header>
    </Table.Root>
);

export const HandleKeyboardNavigation = () => (
    <Table.Root aria-label="Table" data-test-id="table-root">
        <Table.Header>
            <Table.Row>
                <Table.HeaderCell sortDirection="ascending" onSortChange={sinon.spy()}>
                    Name
                </Table.HeaderCell>
                <Table.HeaderCell>Actions</Table.HeaderCell>
            </Table.Row>
        </Table.Header>
        <Table.Body>
            <Table.Row>
                <Table.RowCell>Test 1</Table.RowCell>
                <Table.RowCell>
                    <button type="button" data-test-id="action-btn-1">
                        Action
                    </button>
                </Table.RowCell>
            </Table.Row>
            <Table.Row data-test-id="action-row">
                <Table.RowCell>Test 2</Table.RowCell>
                <Table.RowCell>
                    <button type="button" data-test-id="action-btn-2">
                        Action
                    </button>
                    <button type="button" data-test-id="action-btn-3">
                        Action
                    </button>
                </Table.RowCell>
            </Table.Row>
        </Table.Body>
    </Table.Root>
);

export const SkipRowsThatAreNotFocusableWhenTabbing = () => (
    <Table.Root aria-label="Selectable rows">
        <Table.Header>
            <Table.Row>
                <Table.HeaderCell>Select</Table.HeaderCell>
                <Table.HeaderCell>Name</Table.HeaderCell>
            </Table.Row>
        </Table.Header>
        <Table.Body>
            <Table.Row focusable={false} data-test-id="row-1">
                <Table.RowCell>
                    <input type="checkbox" aria-label="Select Test 1" data-test-id="checkbox-1" />
                </Table.RowCell>
                <Table.RowCell>Test 1</Table.RowCell>
            </Table.Row>
            <Table.Row focusable={false} data-test-id="row-2">
                <Table.RowCell>
                    <input type="checkbox" aria-label="Select Test 2" data-test-id="checkbox-2" />
                </Table.RowCell>
                <Table.RowCell>Test 2</Table.RowCell>
            </Table.Row>
        </Table.Body>
    </Table.Root>
);

export const SetTitleWhenContentIsTruncated = () => (
    <div style={{ width: '200px' }}>
        <Table.Root layout="fixed" aria-label="Table" data-test-id="table-root">
            <Table.Header>
                <Table.Row>
                    <Table.HeaderCell width="100px" truncate>
                        This is a very long header cell content that should definitely get truncated
                    </Table.HeaderCell>
                </Table.Row>
            </Table.Header>
            <Table.Body>
                <Table.Row>
                    <Table.RowCell truncate>
                        This is a very long row cell content that should definitely get truncated
                    </Table.RowCell>
                </Table.Row>
            </Table.Body>
        </Table.Root>
    </div>
);

export const SetTitleOnSortableHeaderCellWhenContent = () => (
    <div style={{ width: '200px' }}>
        <Table.Root layout="fixed" aria-label="Table" data-test-id="table-root">
            <Table.Header>
                <Table.Row>
                    <Table.HeaderCell width="100px" truncate onSortChange={() => {}}>
                        This is a very long header cell content that should definitely get truncated
                    </Table.HeaderCell>
                </Table.Row>
            </Table.Header>
            <Table.Body>
                <Table.Row>
                    <Table.RowCell>Test</Table.RowCell>
                </Table.Row>
            </Table.Body>
        </Table.Root>
    </div>
);

export const SetDataHasHorizontalOverflowWhenContentOverflows = () => (
    <div style={{ width: '100px', overflow: 'auto' }}>
        <Table.Root aria-label="Test Table" data-test-id="table-root">
            <Table.Header>
                <Table.Row>
                    <Table.HeaderCell>Column 1</Table.HeaderCell>
                    <Table.HeaderCell>Column 2</Table.HeaderCell>
                    <Table.HeaderCell>Column 3</Table.HeaderCell>
                </Table.Row>
            </Table.Header>
            <Table.Body>
                <Table.Row>
                    <Table.RowCell>This is some long content</Table.RowCell>
                    <Table.RowCell>This is some more long content</Table.RowCell>
                    <Table.RowCell>This is even more long content</Table.RowCell>
                </Table.Row>
            </Table.Body>
        </Table.Root>
    </div>
);

export const NotSetDataHasHorizontalOverflowWhenContent = () => (
    <div style={{ width: '1200px', overflow: 'auto' }}>
        <Table.Root aria-label="Test Table" data-test-id="table-root">
            <Table.Header>
                <Table.Row>
                    <Table.HeaderCell>Column 1</Table.HeaderCell>
                    <Table.HeaderCell>Column 2</Table.HeaderCell>
                    <Table.HeaderCell>Column 3</Table.HeaderCell>
                </Table.Row>
            </Table.Header>
            <Table.Body>
                <Table.Row>
                    <Table.RowCell>Short</Table.RowCell>
                    <Table.RowCell>Content</Table.RowCell>
                    <Table.RowCell>Here</Table.RowCell>
                </Table.Row>
            </Table.Body>
        </Table.Root>
    </div>
);

export const RepeatTheSelectedRowHighlightOnStickyCells = () => (
    <Table.Root aria-label="Test Table" data-test-id="table-root">
        <Table.Body>
            <Table.Row selected>
                <Table.RowCell sticky="start">Selected first</Table.RowCell>
                <Table.RowCell>Selected middle</Table.RowCell>
                <Table.RowCell sticky="end">Selected last</Table.RowCell>
            </Table.Row>
            <Table.Row>
                <Table.RowCell sticky="start">Idle first</Table.RowCell>
                <Table.RowCell>Idle middle</Table.RowCell>
                <Table.RowCell sticky="end">Idle last</Table.RowCell>
            </Table.Row>
        </Table.Body>
    </Table.Root>
);

export const RepeatTheHoverHighlightOfAnInteractiveRow = () => (
    <Table.Root aria-label="Test Table" data-test-id="table-root">
        <Table.Body>
            <Table.Row onClick={() => {}}>
                <Table.RowCell sticky="start">First</Table.RowCell>
                <Table.RowCell>Second</Table.RowCell>
            </Table.Row>
        </Table.Body>
    </Table.Root>
);

export const PinnedColumnsTable = ({ selectWidth = '80px' }: { selectWidth?: string }) => (
    <div style={{ width: '400px', overflow: 'auto' }} data-test-id="scroller">
        <Table.Root aria-label="Assets" layout="fixed" data-test-id="table-root">
            <Table.Header>
                <Table.Row>
                    <Table.HeaderCell width={selectWidth} sticky="start">
                        Select
                    </Table.HeaderCell>
                    <Table.HeaderCell width="160px" sticky="start">
                        Name
                    </Table.HeaderCell>
                    <Table.HeaderCell width="160px">Type</Table.HeaderCell>
                    <Table.HeaderCell width="160px">Size</Table.HeaderCell>
                    <Table.HeaderCell width="160px">Owner</Table.HeaderCell>
                    <Table.HeaderCell width="160px">Created</Table.HeaderCell>
                    <Table.HeaderCell width="80px" sticky="end">
                        Actions
                    </Table.HeaderCell>
                </Table.Row>
            </Table.Header>
            <Table.Body>
                <Table.Row>
                    <Table.RowCell sticky="start">☐</Table.RowCell>
                    <Table.RowCell sticky="start">Logo</Table.RowCell>
                    <Table.RowCell>Image</Table.RowCell>
                    <Table.RowCell>2 MB</Table.RowCell>
                    <Table.RowCell>Ada</Table.RowCell>
                    <Table.RowCell>Today</Table.RowCell>
                    <Table.RowCell sticky="end">⋯</Table.RowCell>
                </Table.Row>
            </Table.Body>
        </Table.Root>
    </div>
);
