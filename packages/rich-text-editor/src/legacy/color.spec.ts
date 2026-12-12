/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { parseLegacyColor } from './color';

describe('parseLegacyColor', () => {
    it.each([
        { input: 'rgb(255, 0, 0)', expected: '#ff0000' },
        { input: 'rgba(255, 0, 0, 1)', expected: '#ff0000' },
        { input: 'rgba(255, 0, 0, 0.5)', expected: '#ff000080' },
        { input: '#F00', expected: '#ff0000' },
        { input: '#FF0000', expected: '#ff0000' },
        { input: '#FF000080', expected: '#ff000080' },
        { input: '#ff0000ff', expected: '#ff0000' },
    ])('should read $input as $expected', ({ input, expected }) => {
        expect(parseLegacyColor(input)).toBe(expected);
    });

    it.each([
        'red',
        'hsl(0, 100%, 50%)',
        '#f008',
        '#ff00',
        'rgb(100%, 0%, 0%)',
        'rgb 0 0 0',
        'rgb(0, 0, 0',
        'transparent',
        '',
        '#',
        'rgb(',
    ])('should reject the colour %j', (input) => {
        expect(parseLegacyColor(input)).toBeNull();
    });

    it.each([
        'rgba(255,0,0,50%)',
        'rgba(255,0,0,-1)',
        'rgba(255,0,0,2)',
        'rgb(255,0,0) junk)',
        'rgba(1,2,3,.5,9)',
        'rgb(256,0,0)',
        'rgb(1.5,0,0)',
        'rgba(1,2,3,1.5)',
        'rgb(1,2,3,4)',
        'rgba(1,2,3)',
        'x rgb(1,2,3)',
        'rgba(1, 2, 3, 1.)',
        'rgba(1, 2, 3, .)',
        'rgba(1, 2, 3, 0.5.5)',
    ])('should reject the colour %j that only a lenient reader accepts', (input) => {
        expect(parseLegacyColor(input)).toBeNull();
    });

    it.each([
        { input: 'rgba(255,0,0,.5)', expected: '#ff000080' },
        { input: ' RGB( 1 , 2 , 3 ) ', expected: '#010203' },
        { input: 'rgba(255, 0, 0, 0)', expected: '#ff000000' },
        { input: 'rgba(1, 2, 3, .5)', expected: '#01020380' },
    ])('should read $input as $expected', ({ input, expected }) => {
        expect(parseLegacyColor(input)).toBe(expected);
    });

    it.each([undefined, null, 255, true, { r: 255 }, ['#ff0000']])(
        'should reject the value %j that is not a string',
        (input) => {
            expect(parseLegacyColor(input)).toBeNull();
        },
    );
});
