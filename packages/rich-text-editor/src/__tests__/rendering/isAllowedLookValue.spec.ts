/* (c) Copyright Frontify Ltd., all rights reserved. */

// A host can filter values before building a look without a browser.
// @vitest-environment node

import { describe, expect, it } from 'vitest';

import { lookProperties, safeStyleEntries } from '../../core';
import { isAllowedLookValue } from '../../index';

const ACCEPTED_VALUES = [
    '16px',
    '-0.5px',
    '1.5',
    '#5b3df5',
    'lower-alpha',
    'inherit',
    'var(--f-theme-settings-heading1-font-size)',
    'var(--f-h1, 12px)',
    'Georgia, serif',
    '"Helvetica Neue", sans-serif',
    '"\'–\'"',
    '"a)b"',
    'rgb(120, 40, 20)',
    'rgb(0 0 0 / 50%)',
    'calc((1em + 2px) * 2)',
];

const REJECTED_CASES: readonly (readonly [string, string])[] = [
    ['empty', ''],
    ['empty', '   '],
    ['semicolon', 'red; background: blue'],
    ['braces', 'red}'],
    ['backslash', String.raw`\65 xpression`],
    ['angle bracket', '</style>'],
    ['url', 'url(https://example.com/a.png)'],
    ['url', 'URL(x)'],
    ['expression', 'expression(alert(1))'],
    ['unclosed comment', 'red /*'],
    ['comment', 'calc(1px /* x */)'],
    ['unclosed bracket', 'calc(1px'],
    ['unclosed square bracket', '[a'],
    ['stray closing bracket', '1px)'],
    ['crossed brackets', '([)]'],
    ['unclosed quote', '"Open Sans'],
];

const PROBE_KEY = 'probe';
const PROBE_FIELDS = { color: 'color' };
const PROBE_VARIABLE = '--rte-probe-color';
const NEXT_DECLARATION = { 'text-align': 'center' };

describe('isAllowedLookValue', () => {
    it.each(ACCEPTED_VALUES)('returns true for %s', (value) => {
        expect(isAllowedLookValue(value)).toBe(true);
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
});

describe('safeStyleEntries', () => {
    it.each(['red /*', 'calc(1px', '"Open Sans'])('drops %s and keeps the declaration after it', (value) => {
        expect(safeStyleEntries({ [PROBE_VARIABLE]: value, ...NEXT_DECLARATION })).toEqual([['text-align', 'center']]);
    });
});
