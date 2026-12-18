/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';

import { serializeToHtml } from '../../index';
import { columnBreakPlugin } from './ColumnBreak';
import styles from './columnBreak.module.scss';

const MAX_STYLED_COLUMNS = 6;
const DOCUMENT = { version: 1, blocks: [] } as const;

const rootClassesFor = (columns: number): string[] => {
    const html = serializeToHtml(DOCUMENT, { plugins: [columnBreakPlugin({ columns })] });
    const root = new DOMParser().parseFromString(html, 'text/html').body.firstElementChild;

    return Array.from(root?.classList ?? []);
};

describe('the content class of the column break plugin', () => {
    it.each([0, 1, 2, 3, MAX_STYLED_COLUMNS])('styles the inactive column breaks for %i columns', (columns) => {
        const styled = styles[`inactiveBreaksFrom${Math.max(columns, 1)}`];

        expect(styled).toBeDefined();
        expect(rootClassesFor(columns)).toContain(styled);
    });

    it('styles no column break for more columns than the stylesheet covers', () => {
        const classes = rootClassesFor(MAX_STYLED_COLUMNS + 1);

        expect(classes.filter((name) => name.includes('inactiveBreaksFrom'))).toEqual([]);
    });
});
