/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import { describe, expect, it } from 'vitest';

import { COLUMNS_PROPERTY, readColumns } from './readColumns';

const elementWithColumns = (value: string): HTMLElement => {
    const element = document.createElement('div');
    element.style.setProperty(COLUMNS_PROPERTY, value);
    document.body.append(element);

    return element;
};

describe('readColumns', () => {
    it('should return the column count the property holds', () => {
        expect(readColumns(elementWithColumns('3'))).toBe(3);
    });

    it('should return undefined when the property is absent', () => {
        const element = document.createElement('div');
        document.body.append(element);

        expect(readColumns(element)).toBeUndefined();
    });

    it('should return undefined without an element', () => {
        expect(readColumns(null)).toBeUndefined();
    });

    it.each(['auto', '0', '-2', '1.5'])('should return undefined for %s', (value) => {
        expect(readColumns(elementWithColumns(value))).toBeUndefined();
    });
});
