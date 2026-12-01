/* (c) Copyright Frontify Ltd., all rights reserved. */

import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PieChart } from './PieChart';

const DATA = [
    { label: 'A', value: 3 },
    { label: 'B', value: 1 },
];

describe('PieChart', () => {
    it('should name the chart with the aria label', () => {
        const { container } = render(<PieChart size={300} data={DATA} aria-label="Storage by brand" />);

        expect(container.querySelector('svg')?.getAttribute('aria-label')).toBe('Storage by brand');
    });

    it('should not name the chart without an aria label', () => {
        const { container } = render(<PieChart size={300} data={DATA} />);

        expect(container.querySelector('svg')?.getAttribute('aria-label')).toBeNull();
    });
});
