/* (c) Copyright Frontify Ltd., all rights reserved. */

// A host can filter values before building a look without a browser.
// @vitest-environment node

import { describe, expect, it } from 'vitest';

import { lookProperties, safeStyleEntries } from '../core';
import { isAllowedLookValue } from '../index';

const ACCEPTED_VALUES = [
    '16px',
    '0.08em',
    '1.5',
    '600',
    '#5b3df5',
    '#fff',
    'red',
    'lower-alpha',
    'none',
    'inherit',
    '-0.5px',
    'var(--f-theme-settings-heading1-font-size)',
    'var(--f-h1, 12px)',
    'Georgia, serif',
    '"Helvetica Neue", sans-serif',
    '"\'–\'"',
    'rgb(120, 40, 20)',
    'rgb(0 0 0 / 50%)',
    'calc(1em + 2px)',
    'calc((1em + 2px) * 2)',
    'clamp(1rem, 2vw, 2rem)',
    'hsl(200 50% 40%)',
    '"\'>\'"',
    '.5em',
    'RGB(0, 0, 0)',
    '#ffff',
    '#ff00ff80',
    '"a)b"',
    '"/*"',
];

const REJECTED_CASES: readonly (readonly [string, string])[] = [
    ['empty', ''],
    ['empty', '   '],
    ['semicolon', 'red; background: blue'],
    ['braces', 'red}'],
    ['braces', '{'],
    ['backslash', '\\65 xpression'],
    ['angle bracket', '</style>'],
    ['url', 'url(https://example.com/a.png)'],
    ['url', 'URL(x)'],
    ['unlisted function', 'expression(alert(1))'],
    ['unlisted function', 'image-set(x)'],
    ['unclosed comment', 'red /*'],
    ['unclosed bracket', 'calc(1px'],
    ['stray closing bracket', '1px)'],
    ['unclosed quote', '"Open Sans'],
    ['important', 'red !important'],
    ['bare operator outside a function', '1px / 2'],
    ['comma only', ','],
    ['empty function', 'var()'],
    ['number directly before a bracket', 'calc(1px(2))'],
    ['url in a string', '"url(x)"'],
    ['comment inside a function', 'calc(1px /* x */)'],
    ['line break in a string', '"a\nb"'],
    ['carriage return in a string', '"a\rb"'],
    ['semicolon in a string', '"a;b"'],
    ['angle bracket in a string', '"<"'],
    ['bracket outside a function', '(1px)'],
    ['hex colour of two digits', '#ff'],
    ['hex colour of five digits', '#12345'],
    ['hex colour run into a letter', '#fffg'],
    ['three leading dashes', '---x'],
];

const SWALLOWING_VALUES = ['red /*', 'calc(1px', '"Open Sans'];

const PROBE_KEY = 'probe';
const PROBE_FIELDS = { color: 'color' };
const PROBE_VARIABLE = '--rte-probe-color';

describe('isAllowedLookValue', () => {
    it.each(ACCEPTED_VALUES)('returns true for %s', (value) => {
        expect(isAllowedLookValue(value)).toBe(true);
    });

    it.each(ACCEPTED_VALUES)('is written by the style writer: %s', (value) => {
        expect(safeStyleEntries({ [PROBE_VARIABLE]: value })).toEqual([[PROBE_VARIABLE, value]]);
    });

    it.each(REJECTED_CASES)('returns false for %s: %s', (_name, value) => {
        expect(isAllowedLookValue(value)).toBe(false);
    });

    it.each([...ACCEPTED_VALUES, ...REJECTED_CASES.map(([, value]) => value)])(
        'a look throws exactly when the check rejects %s',
        (value) => {
            if (isAllowedLookValue(value)) {
                expect(() => lookProperties(PROBE_KEY, { color: value }, PROBE_FIELDS)).not.toThrow();
            } else {
                expect(() => lookProperties(PROBE_KEY, { color: value }, PROBE_FIELDS)).toThrow();
            }
        },
    );

    it('throws for a value that would swallow the declarations after it', () => {
        for (const value of SWALLOWING_VALUES) {
            expect(() => lookProperties(PROBE_KEY, { color: value }, PROBE_FIELDS)).toThrow();
        }
    });
});
