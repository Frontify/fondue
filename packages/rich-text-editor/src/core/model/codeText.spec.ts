/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { codeTextOf } from './codeText';

describe('codeTextOf', () => {
    it('is empty for children that are not an array', () => {
        expect(codeTextOf(undefined)).toBe('');
        expect(codeTextOf(null)).toBe('');
        expect(codeTextOf('text')).toBe('');
        expect(codeTextOf({ text: 'text' })).toBe('');
    });

    it('joins the text of the children that have any and skips the others', () => {
        const children = [{ text: 'one' }, { type: 'mention', id: '1' }, 'loose', null, { text: ' two' }];

        expect(codeTextOf(children)).toBe('one two');
    });

    it('ignores marks', () => {
        expect(codeTextOf([{ text: 'bold', bold: true }, { text: ' plain' }])).toBe('bold plain');
    });

    it('ignores text that is not a string', () => {
        expect(codeTextOf([{ text: 1 }, { text: null }, { text: 'kept' }])).toBe('kept');
    });
});
