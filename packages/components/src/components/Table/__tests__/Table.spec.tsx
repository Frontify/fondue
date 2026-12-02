/* (c) Copyright Frontify Ltd., all rights reserved. */

import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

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

describe('Table sticky cells', () => {
    it('should pin a header cell and a row cell with an offset', () => {
        const { getByText } = render(
            <Table.Root aria-label="Assets">
                <Table.Header>
                    <Table.Row>
                        <Table.HeaderCell sticky="start" stickyOffset="48px">
                            Name
                        </Table.HeaderCell>
                    </Table.Row>
                </Table.Header>
                <Table.Body>
                    <Table.Row>
                        <Table.RowCell sticky="start" stickyOffset="48px">
                            Logo
                        </Table.RowCell>
                    </Table.Row>
                </Table.Body>
            </Table.Root>,
        );
        const headerCell = getByText('Name').closest('th');
        const rowCell = getByText('Logo');

        expect(headerCell).toHaveAttribute('data-sticky', 'start');
        expect(headerCell?.style.getPropertyValue('--table-cell-sticky-offset')).toBe('48px');
        expect(rowCell).toHaveAttribute('data-sticky', 'start');
        expect(rowCell.style.getPropertyValue('--table-cell-sticky-offset')).toBe('48px');
    });

    it('should pin to the edge itself when no offset is given', () => {
        const { getByText } = render(
            <Table.Root aria-label="Assets">
                <Table.Body>
                    <Table.Row>
                        <Table.RowCell sticky="end">Actions</Table.RowCell>
                    </Table.Row>
                </Table.Body>
            </Table.Root>,
        );
        const cell = getByText('Actions');

        expect(cell).toHaveAttribute('data-sticky', 'end');
        expect(cell.style.getPropertyValue('--table-cell-sticky-offset')).toBe('0px');
    });

    it('should not pin cells by default', () => {
        const { getByText } = render(
            <Table.Root aria-label="Assets">
                <Table.Body>
                    <Table.Row>
                        <Table.RowCell>Logo</Table.RowCell>
                    </Table.Row>
                </Table.Body>
            </Table.Root>,
        );
        const cell = getByText('Logo');

        expect(cell).not.toHaveAttribute('data-sticky');
        expect(cell.style.getPropertyValue('--table-cell-sticky-offset')).toBe('');
    });
});
