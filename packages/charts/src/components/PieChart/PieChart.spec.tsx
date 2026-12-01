/* (c) Copyright Frontify Ltd., all rights reserved. */

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PieChart } from './PieChart';

const DATA = [
    { label: 'A', value: 3 },
    { label: 'B', value: 1 },
];

describe('PieChart', () => {
    it('should name the chart as a group with the aria label', () => {
        render(<PieChart size={300} data={DATA} aria-label="Storage by brand" />);

        expect(screen.getByRole('group', { name: 'Storage by brand' })).not.toBeNull();
    });

    it('should not render a group without an aria label', () => {
        const { container } = render(<PieChart size={300} data={DATA} />);

        expect(container.querySelector('svg')?.getAttribute('aria-label')).toBeNull();
        expect(container.querySelector('svg')?.getAttribute('role')).toBeNull();
    });
});
