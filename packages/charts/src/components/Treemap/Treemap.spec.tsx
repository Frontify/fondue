/* (c) Copyright Frontify Ltd., all rights reserved. */

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Treemap } from './Treemap';

const DATA = [
    { id: 'root', label: 'Root', value: null, parentId: null },
    { id: 'a', label: 'A', value: 3, parentId: 'root' },
    { id: 'b', label: 'B', value: 1, parentId: 'root' },
];

describe('Treemap', () => {
    it('should name the chart as a group with the aria label', () => {
        render(<Treemap data={DATA} childSumLabel="Total" width={400} height={200} aria-label="Storage by brand" />);

        expect(screen.getByRole('group', { name: 'Storage by brand' })).not.toBeNull();
    });

    it('should not render a group without an aria label', () => {
        const { container } = render(<Treemap data={DATA} childSumLabel="Total" width={400} height={200} />);

        expect(container.querySelector('svg')?.getAttribute('aria-label')).toBeNull();
        expect(container.querySelector('svg')?.getAttribute('role')).toBeNull();
    });
});
