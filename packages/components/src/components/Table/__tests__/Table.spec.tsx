/* (c) Copyright Frontify Ltd., all rights reserved. */

import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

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
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should offset each pinned column by the measured width of the pinned columns before it', () => {
        vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ width: 56 } as DOMRect);
        const { getByRole, getByText } = render(
            <Table.Root aria-label="Assets">
                <Table.Header>
                    <Table.Row>
                        <Table.HeaderCell sticky="start">Select</Table.HeaderCell>
                        <Table.HeaderCell sticky="start">Name</Table.HeaderCell>
                        <Table.HeaderCell>Type</Table.HeaderCell>
                        <Table.HeaderCell sticky="end">Actions</Table.HeaderCell>
                    </Table.Row>
                </Table.Header>
                <Table.Body>
                    <Table.Row>
                        <Table.RowCell sticky="start">Checkbox</Table.RowCell>
                        <Table.RowCell sticky="start">Logo</Table.RowCell>
                        <Table.RowCell>Image</Table.RowCell>
                        <Table.RowCell sticky="end">Menu</Table.RowCell>
                    </Table.Row>
                </Table.Body>
            </Table.Root>,
        );
        const table = getByRole('table');
        const rowCell = getByText('Logo');

        expect(table.style.getPropertyValue('--table-sticky-offset-0')).toBe('0px');
        expect(table.style.getPropertyValue('--table-sticky-offset-1')).toBe('56px');
        expect(table.style.getPropertyValue('--table-sticky-offset-3')).toBe('0px');
        expect(table.style.getPropertyValue('--table-sticky-offset-2')).toBe('');
        expect(rowCell).toHaveAttribute('data-sticky', 'start');
        expect(rowCell.style.getPropertyValue('--table-cell-sticky-offset')).toBe('var(--table-sticky-offset-1, 0px)');
        expect(getByText('Name').closest('th')?.style.getPropertyValue('--table-cell-sticky-offset')).toBe(
            'var(--table-sticky-offset-1, 0px)',
        );
    });

    it('should measure the first body row when the header is hidden', () => {
        vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
            return { width: this.tagName === 'TD' ? 80 : 1 } as DOMRect;
        });
        const { getByRole } = render(
            <Table.Root aria-label="Assets">
                <Table.Header hidden>
                    <Table.Row>
                        <Table.HeaderCell sticky="start">Select</Table.HeaderCell>
                        <Table.HeaderCell sticky="start">Name</Table.HeaderCell>
                    </Table.Row>
                </Table.Header>
                <Table.Body>
                    <Table.Row>
                        <Table.RowCell sticky="start">Checkbox</Table.RowCell>
                        <Table.RowCell sticky="start">Logo</Table.RowCell>
                    </Table.Row>
                </Table.Body>
            </Table.Root>,
        );

        expect(getByRole('table', { hidden: true }).style.getPropertyValue('--table-sticky-offset-1')).toBe('80px');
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
