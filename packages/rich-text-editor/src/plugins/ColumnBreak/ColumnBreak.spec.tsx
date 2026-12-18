/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';

import { type RteDocument, serializeToHtml } from '../../index';
import { columnBreakPlugin } from './ColumnBreak';
import styles from './columnBreak.module.scss';

const INACTIVE_BREAKS_CLASS = /^inactiveBreaksFrom\d+$/;
const STYLED_COLUMNS = Object.keys(styles).filter((name) => INACTIVE_BREAKS_CLASS.test(name)).length;
const DOCUMENT: RteDocument = { version: 1, blocks: [] };

const rootClassesFor = (columns: number): string[] => {
    const html = serializeToHtml(DOCUMENT, { plugins: [columnBreakPlugin({ columns })] });
    const root = new DOMParser().parseFromString(html, 'text/html').body.firstElementChild;

    return Array.from(root?.classList ?? []);
};

describe('the content class of the column break plugin', () => {
    it('styles the inactive column breaks for every count of columns the stylesheet covers', () => {
        expect(STYLED_COLUMNS).toBeGreaterThan(0);

        for (let columns = 0; columns <= STYLED_COLUMNS; columns++) {
            const styled = styles[`inactiveBreaksFrom${Math.max(columns, 1)}`];

            expect(styled).toBeDefined();
            expect(rootClassesFor(columns)).toContain(styled);
        }
    });

    it('styles no column break for more columns than the stylesheet covers', () => {
        const classes = rootClassesFor(STYLED_COLUMNS + 1);

        expect(classes.filter((name) => name.includes('inactiveBreaksFrom'))).toEqual([]);
    });
});
