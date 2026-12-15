/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { truncateTextLabel } from './';

describe('truncateTextLabel', () => {
    it('should truncate', () => {
        const result = truncateTextLabel('Truncated text');
        expect(result).toBe('Truncated...');
    });

    it('should not truncate', () => {
        const result = truncateTextLabel('No truncate');
        expect(result).toBe('No truncate');
    });
});

describe('truncateTextLabel with maxLength', () => {
    it('should truncate at a custom length, ellipsis included', () => {
        expect(truncateTextLabel('Brand assistant', 14)).toBe('Brand assis...');
    });

    it('should not truncate a label that fits the custom length', () => {
        expect(truncateTextLabel('Brand assistant', 15)).toBe('Brand assistant');
    });

    it('should not truncate when maxLength is Infinity', () => {
        expect(truncateTextLabel('A very very long label indeed', Infinity)).toBe('A very very long label indeed');
    });

    it('should keep the default behaviour when maxLength is omitted', () => {
        expect(truncateTextLabel('Brand assistant')).toBe('Brand ass...');
    });
});
