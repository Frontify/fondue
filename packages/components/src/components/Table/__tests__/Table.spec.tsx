/* (c) Copyright Frontify Ltd., all rights reserved. */

import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Table } from '../Table';

const renderSelectableTable = (focusable?: boolean) =>
    render(
        <Table.Root aria-label="Selectable rows">
            <Table.Body>
                <Table.Row focusable={focusable} data-test-id="row-1">
                    <Table.RowCell>
                        <input type="checkbox" aria-label="Select Test 1" />
                    </Table.RowCell>
                    <Table.RowCell>Test 1</Table.RowCell>
                </Table.Row>
                <Table.Row focusable={focusable} data-test-id="row-2">
                    <Table.RowCell>
                        <input type="checkbox" aria-label="Select Test 2" />
                    </Table.RowCell>
                    <Table.RowCell>Test 2</Table.RowCell>
                </Table.Row>
            </Table.Body>
        </Table.Root>,
    );

describe('Table.Row', () => {
    it('should be a Tab stop by default', async () => {
        const { getByTestId, getByLabelText } = renderSelectableTable();

        expect(getByTestId('row-1')).toHaveAttribute('tabindex', '0');

        await userEvent.tab();
        expect(getByTestId('row-1')).toHaveFocus();

        await userEvent.tab();
        expect(getByLabelText('Select Test 1')).toHaveFocus();

        await userEvent.tab();
        expect(getByTestId('row-2')).toHaveFocus();
    });

    it('should leave the row out of the Tab order when it is not focusable', async () => {
        const { getByTestId, getByLabelText } = renderSelectableTable(false);

        expect(getByTestId('row-1')).not.toHaveAttribute('tabindex');

        await userEvent.tab();
        expect(getByLabelText('Select Test 1')).toHaveFocus();

        await userEvent.tab();
        expect(getByLabelText('Select Test 2')).toHaveFocus();
    });

    it('should skip rows that are not focusable when moving with the arrow keys', async () => {
        const { getByTestId } = render(
            <Table.Root aria-label="Mixed rows">
                <Table.Body>
                    <Table.Row data-test-id="row-1">
                        <Table.RowCell>Test 1</Table.RowCell>
                    </Table.Row>
                    <Table.Row focusable={false} data-test-id="row-2">
                        <Table.RowCell>Test 2</Table.RowCell>
                    </Table.Row>
                    <Table.Row data-test-id="row-3">
                        <Table.RowCell>Test 3</Table.RowCell>
                    </Table.Row>
                </Table.Body>
            </Table.Root>,
        );

        await userEvent.tab();
        expect(getByTestId('row-1')).toHaveFocus();

        await userEvent.keyboard('{ArrowDown}');
        expect(getByTestId('row-3')).toHaveFocus();
    });
});

describe('Table pass-through props', () => {
    it('should forward data attributes to every part', () => {
        const { container } = render(
            <Table.Root aria-label="Assets" data-part="root">
                <Table.Header data-part="header">
                    <Table.Row data-part="header-row">
                        <Table.HeaderCell data-part="header-cell">Name</Table.HeaderCell>
                    </Table.Row>
                </Table.Header>
                <Table.Body data-part="body">
                    <Table.Row data-part="row">
                        <Table.RowCell data-part="cell">Logo</Table.RowCell>
                    </Table.Row>
                </Table.Body>
            </Table.Root>,
        );

        expect(container.querySelector('table')).toHaveAttribute('data-part', 'root');
        expect(container.querySelector('thead')).toHaveAttribute('data-part', 'header');
        expect(container.querySelector('thead tr')).toHaveAttribute('data-part', 'header-row');
        expect(container.querySelector('th')).toHaveAttribute('data-part', 'header-cell');
        expect(container.querySelector('tbody')).toHaveAttribute('data-part', 'body');
        expect(container.querySelector('tbody tr')).toHaveAttribute('data-part', 'row');
        expect(container.querySelector('td')).toHaveAttribute('data-part', 'cell');
    });

    it('should merge the style with the styles the table sets itself', () => {
        const { container } = render(
            <Table.Root aria-label="Assets" gutter="8px" style={{ minWidth: '600px' }}>
                <Table.Header>
                    <Table.Row>
                        <Table.HeaderCell width="120px" style={{ height: '40px' }}>
                            Name
                        </Table.HeaderCell>
                    </Table.Row>
                </Table.Header>
                <Table.Body>
                    <Table.Row style={{ transform: 'translateY(48px)' }}>
                        <Table.RowCell style={{ width: '64px' }}>Logo</Table.RowCell>
                    </Table.Row>
                </Table.Body>
            </Table.Root>,
        );
        const table = container.querySelector('table');
        const headerCell = container.querySelector('th');

        expect(table?.style.minWidth).toBe('600px');
        expect(table?.style.getPropertyValue('--table-gutter')).toBe('8px');
        expect(headerCell?.style.height).toBe('40px');
        expect(headerCell?.style.width).toBe('120px');
        expect(container.querySelector('tbody tr')).toHaveStyle({ transform: 'translateY(48px)' });
        expect(container.querySelector('td')).toHaveStyle({ width: '64px' });
    });

    it('should keep the semantics the table sets itself', () => {
        const { getByTestId } = render(
            <Table.Root aria-label="Assets">
                <Table.Body>
                    <Table.Row selected data-test-id="row" id="asset-1">
                        <Table.RowCell>Logo</Table.RowCell>
                    </Table.Row>
                </Table.Body>
            </Table.Root>,
        );
        const row = getByTestId('row');

        expect(row).toHaveAttribute('id', 'asset-1');
        expect(row).toHaveAttribute('role', 'row');
        expect(row).toHaveAttribute('aria-selected', 'true');
        expect(row).toHaveAttribute('tabindex', '0');
    });

    it('should forward event handlers to the cells', async () => {
        const onPointerDown = vi.fn();
        const onHeaderFocus = vi.fn();
        const { getByText } = render(
            <Table.Root aria-label="Assets">
                <Table.Header>
                    <Table.Row>
                        <Table.HeaderCell tabIndex={-1} onFocus={onHeaderFocus}>
                            Name
                        </Table.HeaderCell>
                    </Table.Row>
                </Table.Header>
                <Table.Body>
                    <Table.Row>
                        <Table.RowCell onPointerDown={onPointerDown}>Logo</Table.RowCell>
                    </Table.Row>
                </Table.Body>
            </Table.Root>,
        );

        await userEvent.click(getByText('Logo'));
        getByText('Name').focus();

        expect(onPointerDown).toHaveBeenCalledOnce();
        expect(onHeaderFocus).toHaveBeenCalledOnce();
    });

    it('should let a key handler on the root take over the arrow keys', async () => {
        const onKeyDown = vi.fn((event: { preventDefault: () => void }) => event.preventDefault());
        const { getByTestId } = render(
            <Table.Root aria-label="Assets" onKeyDown={onKeyDown}>
                <Table.Body>
                    <Table.Row data-test-id="row-1">
                        <Table.RowCell>Logo</Table.RowCell>
                    </Table.Row>
                    <Table.Row data-test-id="row-2">
                        <Table.RowCell>Icon</Table.RowCell>
                    </Table.Row>
                </Table.Body>
            </Table.Root>,
        );

        getByTestId('row-1').focus();
        await userEvent.keyboard('{ArrowDown}');

        expect(onKeyDown).toHaveBeenCalledOnce();
        expect(getByTestId('row-1')).toHaveFocus();
    });

    it('should call a key handler on an interactive row before activating it', async () => {
        const onClick = vi.fn();
        const onKeyDown = vi.fn();
        const { getByTestId } = render(
            <Table.Root aria-label="Assets">
                <Table.Body>
                    <Table.Row data-test-id="row" onClick={onClick} onKeyDown={onKeyDown}>
                        <Table.RowCell>Logo</Table.RowCell>
                    </Table.Row>
                </Table.Body>
            </Table.Root>,
        );

        getByTestId('row').focus();
        await userEvent.keyboard('{Enter}');

        expect(onKeyDown).toHaveBeenCalledOnce();
        expect(onClick).toHaveBeenCalledOnce();
    });

    it('should not activate an interactive row when its key handler prevents the default', async () => {
        const onClick = vi.fn();
        const { getByTestId } = render(
            <Table.Root aria-label="Assets">
                <Table.Body>
                    <Table.Row
                        data-test-id="row"
                        onClick={onClick}
                        onKeyDown={(event) => {
                            event.preventDefault();
                        }}
                    >
                        <Table.RowCell>Logo</Table.RowCell>
                    </Table.Row>
                </Table.Body>
            </Table.Root>,
        );

        getByTestId('row').focus();
        await userEvent.keyboard('{Enter}');

        expect(onClick).not.toHaveBeenCalled();
    });
});
