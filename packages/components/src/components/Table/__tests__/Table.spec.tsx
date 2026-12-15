/* (c) Copyright Frontify Ltd., all rights reserved. */

import { render, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Table } from '../Table';

const STICKY_OFFSET = '--table-cell-sticky-offset';
const HEADER_WIDTH = 56;
const BODY_WIDTH = 80;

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

const tableWithRow = (cells: ReactNode, header?: ReactNode) => (
    <Table.Root aria-label="Assets">
        {header}
        <Table.Body>
            <Table.Row>{cells}</Table.Row>
        </Table.Body>
    </Table.Root>
);

const renderPinnedTable = (hidden = false) =>
    render(
        tableWithRow(
            <>
                <Table.RowCell sticky="start">Checkbox</Table.RowCell>
                <Table.RowCell sticky="start">Logo</Table.RowCell>
                <Table.RowCell colSpan={2}>Image, 1 MB</Table.RowCell>
                <Table.RowCell sticky="end">Ada</Table.RowCell>
                <Table.RowCell sticky="end">Menu</Table.RowCell>
            </>,
            <Table.Header hidden={hidden}>
                <Table.Row>
                    <Table.HeaderCell colSpan={6}>Details</Table.HeaderCell>
                </Table.Row>
                <Table.Row>
                    <Table.HeaderCell sticky="start">Select</Table.HeaderCell>
                    <Table.HeaderCell sticky="start">Name</Table.HeaderCell>
                    <Table.HeaderCell>Type</Table.HeaderCell>
                    <Table.HeaderCell>Size</Table.HeaderCell>
                    <Table.HeaderCell sticky="end">Owner</Table.HeaderCell>
                    <Table.HeaderCell sticky="end">Actions</Table.HeaderCell>
                </Table.Row>
            </Table.Header>,
        ),
    );

describe('Table sticky cells', () => {
    beforeEach(() => {
        vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
            if (this.tagName === 'TD') {
                return new DOMRect(0, 0, BODY_WIDTH);
            }

            return new DOMRect(0, 0, HEADER_WIDTH);
        });
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should offset pinned cells in grouped headers and rows with spanning cells', () => {
        const { getByRole, getByText } = renderPinnedTable();

        expect(getByText('Logo')).toHaveAttribute('data-sticky', 'start');
        expect(getByText('Logo').style.getPropertyValue(STICKY_OFFSET)).toBe('80px');
        expect(getByRole('columnheader', { name: 'Name' }).style.getPropertyValue(STICKY_OFFSET)).toBe('56px');
        expect(getByRole('columnheader', { name: 'Owner' }).style.getPropertyValue(STICKY_OFFSET)).toBe('56px');
        expect(getByText('Ada').style.getPropertyValue(STICKY_OFFSET)).toBe('80px');
        expect(getByText('Menu').style.getPropertyValue(STICKY_OFFSET)).toBe('0px');
    });

    it('should use the body cell widths when the header is hidden', () => {
        const { getByText } = renderPinnedTable(true);
        expect(getByText('Logo').style.getPropertyValue(STICKY_OFFSET)).toBe('80px');
    });

    it('should update offsets when keyed cells move without changing width', async () => {
        const cells = ['First', 'Second'].map((label) => (
            <Table.RowCell key={label} sticky="start">
                {label}
            </Table.RowCell>
        ));
        const { getByText, rerender } = render(tableWithRow(cells));
        const first = getByText('First');
        const second = getByText('Second');

        expect(second.style.getPropertyValue(STICKY_OFFSET)).toBe('80px');

        rerender(tableWithRow([...cells].reverse()));

        await waitFor(() => {
            expect(second.style.getPropertyValue(STICKY_OFFSET)).toBe('0px');
            expect(first.style.getPropertyValue(STICKY_OFFSET)).toBe('80px');
        });
    });

    it('should not observe the measured cells again when a row is added', async () => {
        const observe = vi.spyOn(ResizeObserver.prototype, 'observe');
        const row = (label: string) => (
            <Table.Row key={label}>
                <Table.RowCell sticky="start">{label}</Table.RowCell>
                <Table.RowCell sticky="start">{`${label} name`}</Table.RowCell>
            </Table.Row>
        );
        const table = (labels: string[]) => (
            <Table.Root aria-label="Assets">
                <Table.Body>{labels.map(row)}</Table.Body>
            </Table.Root>
        );
        const stickyObserveCalls = () =>
            observe.mock.calls.filter(([, options]) => options?.box === 'border-box').length;
        const { getByText, rerender } = render(table(['First']));
        const observedCalls = stickyObserveCalls();

        rerender(table(['First', 'Second']));

        await waitFor(() => {
            expect(getByText('Second name').style.getPropertyValue(STICKY_OFFSET)).toBe('80px');
        });
        expect(observedCalls).toBe(2);
        expect(stickyObserveCalls()).toBe(observedCalls);
    });

    it('should only write the offsets that changed', async () => {
        const { getByText, rerender } = render(tableWithRow(<Table.RowCell sticky="start">First</Table.RowCell>));
        const setProperty = vi.spyOn(getByText('First').style, 'setProperty');

        rerender(
            tableWithRow(
                <>
                    <Table.RowCell sticky="start">First</Table.RowCell>
                    <Table.RowCell sticky="start">Second</Table.RowCell>
                </>,
            ),
        );

        await waitFor(() => {
            expect(getByText('Second').style.getPropertyValue(STICKY_OFFSET)).toBe('80px');
        });
        expect(setProperty).not.toHaveBeenCalledWith(STICKY_OFFSET, '0px');
    });

    it('should not pin cells by default', () => {
        const { getByText } = render(tableWithRow(<Table.RowCell>Logo</Table.RowCell>));
        const cell = getByText('Logo');

        expect(cell).not.toHaveAttribute('data-sticky');
        expect(cell.style.getPropertyValue(STICKY_OFFSET)).toBe('');
    });
});

describe('Table.Row drag and drop states', () => {
    it('should mark the dragged row, the drop target and the insertion edge', () => {
        const { getByTestId } = render(
            <Table.Root aria-label="Assets">
                <Table.Body>
                    <Table.Row data-test-id="dragged" dragging>
                        <Table.RowCell>Logo</Table.RowCell>
                    </Table.Row>
                    <Table.Row data-test-id="folder" dropTarget>
                        <Table.RowCell>Campaigns</Table.RowCell>
                    </Table.Row>
                    <Table.Row data-test-id="before" dropIndicator="before">
                        <Table.RowCell>Icons</Table.RowCell>
                    </Table.Row>
                </Table.Body>
            </Table.Root>,
        );

        expect(getByTestId('dragged')).toHaveAttribute('data-dragging', 'true');
        expect(getByTestId('folder')).toHaveAttribute('data-drop-target', 'true');
        expect(getByTestId('before')).toHaveAttribute('data-drop-indicator', 'before');
    });

    it('should not show any drag and drop state by default', () => {
        const { getByTestId } = render(
            <Table.Root aria-label="Assets">
                <Table.Body>
                    <Table.Row data-test-id="row">
                        <Table.RowCell>Logo</Table.RowCell>
                    </Table.Row>
                </Table.Body>
            </Table.Root>,
        );
        const row = getByTestId('row');

        expect(row).toHaveAttribute('data-dragging', 'false');
        expect(row).toHaveAttribute('data-drop-target', 'false');
        expect(row).not.toHaveAttribute('data-drop-indicator');
    });
});
