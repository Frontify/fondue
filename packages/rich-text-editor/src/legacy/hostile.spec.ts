/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it, vi } from 'vitest';

import { convertLegacyRichText } from './convertLegacyRichText';
import { isSafeHref } from './link';
import { toLegacyPlainText } from './toLegacyPlainText';
import { toLegacyRichText } from './toLegacyRichText';
import { type ConvertLegacyRichTextResult, type LegacyElement } from './types';

const BYTES_PER_MEBIBYTE = 1024 * 1024;
const OVER_LIMIT_MEBIBYTES = 6;
const NESTING_SIZE = 25_000;
const PLAIN_TEXT_NESTING = 200;
const NODES_OVER_LIMIT = 60_000;
const MAX_HREF_LENGTH = 2048;
const TEXT_LENGTH_OVER_LIMIT = 1_000_001;
const SCALE_FACTOR = 4;
/** Linear work gives a ratio of about SCALE_FACTOR, quadratic work about its square. */
const MAX_LINEAR_RATIO = 8;
const RUNS_PER_SIZE = 3;
const MIN_MEASURED_MILLISECONDS = 1;
const SLOW_TEST_TIMEOUT_MS = 30_000;
const MICROSECONDS_PER_MILLISECOND = 1000;
const NESTED_OPEN = '{"type":"p","children":[';
const NESTED_CLOSE = ']}';
const LEAF = '{"text":"Lorem"}';
const MARK_NESTING = 50_000;
const DEEP_MARK_DOCUMENT =
    '{"version":1,"blocks":[{"type":"paragraph","children":[{"text":"a","x":DEEP},{"text":"b","x":DEEP}]}]}';
const COLOR_DIGITS = 1_000_000;
const REPEATED_PARTS = 125_000;
const LARGE_MARK_LENGTH = 1000;
const CHECK_LEVELS_FAR_OVER_LIMIT = 12_500;

const WRITE_LIMIT_EXCEEDED = { outcome: 'not-reversible', diagnostics: [{ code: 'limit-exceeded', path: [] }] };

const LIMIT_EXCEEDED: ConvertLegacyRichTextResult = {
    outcome: 'unsupported',
    document: null,
    diagnostics: [{ code: 'limit-exceeded', path: [] }],
};

type ScalingOptions = {
    createValue: (size: number) => string;
    size: number;
};

type CpuMeasurement<TResult> = { result: TResult; cpuMilliseconds: number };

type ScalingResult<TResult> = {
    small: TResult;
    large: TResult;
    ratio: number;
};

const createNestedValue = (depth: number): string => {
    return `[${NESTED_OPEN.repeat(depth)}${LEAF}${NESTED_CLOSE.repeat(depth)}]`;
};

const createNestedLeafChildren = (depth: number): string => `[{"text":"a","children":${createNestedValue(depth)}}]`;

const createLeaves = (count: number): string => `[${Array.from({ length: count }, () => LEAF).join(',')}]`;

const createLongTextLeaf = (length: number): string =>
    JSON.stringify([{ type: 'p', children: [{ text: 'a'.repeat(length) }] }]);

const createBareNesting = (depth: number): string => `${'['.repeat(depth)}${']'.repeat(depth)}`;

const createCheckItems = (levels: number): string => {
    const items = Array.from({ length: levels }, (_, index) => ({
        type: 'checkbox-item',
        indent: index,
        children: [{ text: 'a' }],
    }));

    return JSON.stringify(items);
};

/** Measures the CPU time of this process, so other processes on a loaded machine do not decide the result. */
const measureCpu = <TResult>(run: () => TResult): CpuMeasurement<TResult> => {
    const start = process.cpuUsage();
    const result = run();
    const { user, system } = process.cpuUsage(start);

    return { result, cpuMilliseconds: (user + system) / MICROSECONDS_PER_MILLISECOND };
};

/** Runs the work RUNS_PER_SIZE times and keeps the fastest run, so the first run only warms up the JIT. */
const measureFastest = <TResult>(work: () => TResult): CpuMeasurement<TResult> => {
    let fastest = measureCpu(work);

    for (let run = 1; run < RUNS_PER_SIZE; run++) {
        const current = measureCpu(work);
        if (current.cpuMilliseconds < fastest.cpuMilliseconds) {
            fastest = current;
        }
    }

    return fastest;
};

const measureScaling = <TResult>(
    { createValue, size }: ScalingOptions,
    run: (value: string) => TResult,
): ScalingResult<TResult> => {
    const smallValue = createValue(size);
    const largeValue = createValue(size * SCALE_FACTOR);

    const small = measureFastest(() => run(smallValue));
    const large = measureFastest(() => run(largeValue));

    return {
        small: small.result,
        large: large.result,
        ratio: large.cpuMilliseconds / Math.max(small.cpuMilliseconds, MIN_MEASURED_MILLISECONDS),
    };
};

const readScaling = (options: ScalingOptions) => measureScaling(options, convertLegacyRichText);

// Reflect.apply because a parsed document can be any JSON, not only the open document type.
const writeDocument = (value: string): unknown => Reflect.apply(toLegacyRichText, undefined, [JSON.parse(value)]);

describe('convertLegacyRichText with hostile input', { timeout: SLOW_TEST_TIMEOUT_MS }, () => {
    it.each([
        { name: 'a tree', createValue: createNestedValue },
        { name: 'the children of a text leaf', createValue: createNestedLeafChildren },
    ])('should refuse $name nested far over the limit before parsing, in linear time', ({ createValue }) => {
        const parse = vi.spyOn(JSON, 'parse');
        const { small, large, ratio } = readScaling({ createValue, size: NESTING_SIZE });
        expect(parse).not.toHaveBeenCalled();
        parse.mockRestore();

        expect(small).toEqual(LIMIT_EXCEEDED);
        expect(large).toEqual(LIMIT_EXCEEDED);
        expect(ratio).toBeLessThan(MAX_LINEAR_RATIO);
    });

    it.each([
        {
            name: 'a string over 5 MiB',
            createValue: (size: number) => 'x'.repeat(size),
            size: OVER_LIMIT_MEBIBYTES * BYTES_PER_MEBIBYTE,
        },
        {
            name: 'check items nested far over the limit',
            createValue: createCheckItems,
            size: CHECK_LEVELS_FAR_OVER_LIMIT,
        },
        { name: 'a tree with more nodes than the limit', createValue: createLeaves, size: NODES_OVER_LIMIT },
        { name: 'a text leaf longer than the limit', createValue: createLongTextLeaf, size: TEXT_LENGTH_OVER_LIMIT },
    ])('should refuse $name in linear time', ({ createValue, size }) => {
        const { small, large, ratio } = readScaling({ createValue, size });

        expect(small).toEqual(LIMIT_EXCEEDED);
        expect(large).toEqual(LIMIT_EXCEEDED);
        expect(ratio).toBeLessThan(MAX_LINEAR_RATIO);
    });

    it('should refuse a leaf whose many line parts would each copy a large unknown mark in linear time', () => {
        const mark = Array.from({ length: LARGE_MARK_LENGTH }, (_, index) => index);
        const { small, large, ratio } = readScaling({
            createValue: (size) => JSON.stringify([{ type: 'p', children: [{ text: 'a\n'.repeat(size), x: mark }] }]),
            size: REPEATED_PARTS,
        });

        expect(small).toEqual(LIMIT_EXCEEDED);
        expect(large).toEqual(LIMIT_EXCEEDED);
        expect(ratio).toBeLessThan(MAX_LINEAR_RATIO);
    });

    it('should refuse a long unparsable colour without backtracking in linear time', () => {
        const { small, large, ratio } = readScaling({
            createValue: (size) => {
                const color = `rgba(0,0,0,${'1'.repeat(size)}x`;

                return JSON.stringify([{ type: 'p', children: [{ text: 'Lorem', color }] }]);
            },
            size: COLOR_DIGITS,
        });

        expect(small.diagnostics).toEqual([{ code: 'color-unparsed', path: [0, 0] }]);
        expect(large.diagnostics).toEqual([{ code: 'color-unparsed', path: [0, 0] }]);
        expect(ratio).toBeLessThan(MAX_LINEAR_RATIO);
    });

    it('should refuse undeclared marks nested over the depth limit without recursing in linear time', () => {
        const { small, large, ratio } = readScaling({
            createValue: (size) =>
                `[{"type":"p","children":[{"text":"a","x":${createBareNesting(size)}},{"text":"b","x":${createBareNesting(size)}}]}]`,
            size: MARK_NESTING,
        });

        expect(small).toEqual(LIMIT_EXCEEDED);
        expect(large).toEqual(LIMIT_EXCEEDED);
        expect(ratio).toBeLessThan(MAX_LINEAR_RATIO);
    });

    it('should refuse to write undeclared marks nested over the depth limit without recursing in linear time', () => {
        const { large, ratio } = measureScaling(
            {
                createValue: (size) => DEEP_MARK_DOCUMENT.replaceAll('DEEP', createBareNesting(size)),
                size: MARK_NESTING,
            },
            writeDocument,
        );

        expect(large).toEqual(WRITE_LIMIT_EXCEEDED);
        expect(ratio).toBeLessThan(MAX_LINEAR_RATIO);
    });

    it('should give not-reversible for a document that holds itself instead of looping', () => {
        const heldInChildren: LegacyElement = { type: 'x', children: [] };
        heldInChildren.children = [heldInChildren];

        expect(toLegacyRichText({ version: 1, blocks: [heldInChildren] })).toEqual(WRITE_LIMIT_EXCEEDED);
    });
});

describe('isSafeHref with hostile input', () => {
    it('should read credentials from the authority without URL.canParse', () => {
        vi.spyOn(URL, 'canParse').mockImplementation(() => {
            throw new Error('URL.canParse is unavailable');
        });

        expect(isSafeHref('https://user:secret@example.com/path')).toBe(false);
        expect(isSafeHref('https:user@example.com')).toBe(false);
        expect(isSafeHref(String.raw`https:/\user@example.com`)).toBe(false);
        expect(isSafeHref('https://example.com/path?next=a@b#c@d')).toBe(true);
    });

    it('should refuse credentials that decoding adds', () => {
        expect(isSafeHref('https://user&#64;evil.test/')).toBe(false);
    });

    it('should refuse an address that decodes to a control character before a network path with credentials', () => {
        expect(isSafeHref('&#9;//user@evil.test/')).toBe(false);
        expect(isSafeHref('&#10;//user@evil.test/')).toBe(false);
    });

    it('should refuse an address whose decoded form has an unsafe scheme', () => {
        expect(isSafeHref('&#106;avascript:alert(1)')).toBe(false);
        expect(isSafeHref('&#x6A;avascript:alert(1)')).toBe(false);
        expect(isSafeHref('javascript&colon;alert(1)')).toBe(false);
        expect(isSafeHref('java&Tab;script:alert(1)')).toBe(false);
    });

    it('should refuse an address longer than the length cap and keep one at the cap', () => {
        const prefix = 'https://x.test/';

        expect(isSafeHref(prefix + 'a'.repeat(MAX_HREF_LENGTH - prefix.length))).toBe(true);
        expect(isSafeHref(prefix + 'a'.repeat(MAX_HREF_LENGTH - prefix.length + 1))).toBe(false);
    });

    it('should refuse credentials in a network path and keep one without', () => {
        expect(isSafeHref('//user@evil.test')).toBe(false);
        expect(isSafeHref(String.raw`\\user@evil.test`)).toBe(false);
        expect(isSafeHref('//cdn.test/a')).toBe(true);
    });

    it('should read a dotted name as a host only when a port follows', () => {
        expect(isSafeHref('com.vendor.app:open')).toBe(false);
        expect(isSafeHref('com.vendor.app:1x')).toBe(false);
        expect(isSafeHref('com.vendor.app:123456')).toBe(false);
        expect(isSafeHref('com.vendor.app:')).toBe(false);

        expect(isSafeHref('com.vendor.app:12345')).toBe(true);
        expect(isSafeHref('com.vendor.app:1#top')).toBe(true);
    });

    it('should read an underscore in a host label as a host with a port', () => {
        expect(isSafeHref('my_app.example.com:8080/x')).toBe(true);

        expect(isSafeHref('javascript:0/x')).toBe(false);
        expect(isSafeHref('my_app:8080')).toBe(false);
        expect(isSafeHref('example.my_tld:8080')).toBe(false);
    });

    it('should read an address after the spaces around it', () => {
        expect(isSafeHref(' https://ok.test ')).toBe(true);
        expect(isSafeHref(' //user@evil.test')).toBe(false);
    });

    it('should keep an ampersand in a query string', () => {
        expect(isSafeHref('https://x.test/?a=1&b=2')).toBe(true);
        expect(isSafeHref('/path?q=a&copy=1')).toBe(true);
        expect(isSafeHref('https://x.test/?a=1&amp;b=2')).toBe(true);
    });

    it('should keep encoded markup characters, which stay inside the attribute', () => {
        expect(isSafeHref('https://x.test/?q=&lt;x&gt;')).toBe(true);
        expect(isSafeHref('https://x.test/?q=&quot;a&quot;')).toBe(true);
        expect(isSafeHref('https://x.test/?q="a"')).toBe(false);
        expect(isSafeHref('&#106;avascript:alert(1)')).toBe(false);
    });

    it('should keep the listed schemes and a host with a port, as stored and as decoded', () => {
        expect(isSafeHref('ftp://files.example.com/a.zip')).toBe(true);
        expect(isSafeHref('sms:+41445520222')).toBe(true);
        expect(isSafeHref('slack://channel?team=T0&id=C0')).toBe(true);
        expect(isSafeHref('msteams://teams.microsoft.com/l/chat/0/0?users=ana@example.com')).toBe(true);
        expect(isSafeHref('whatsapp://send?text=hi')).toBe(true);
        expect(isSafeHref('zoommtg://zoom.us/join?confno=1')).toBe(true);
        expect(isSafeHref('example.com:8080/page')).toBe(true);
        expect(isSafeHref('[::1]:8080/')).toBe(true);
    });

    it('should refuse credentials in a listed scheme, and a scheme that is not listed', () => {
        expect(isSafeHref('ftp://user:secret@files.example.com')).toBe(false);
        expect(isSafeHref('slack://user@host')).toBe(false);
        expect(isSafeHref('user@example.com:8080')).toBe(false);
        expect(isSafeHref('example.com:8080@evil.test')).toBe(false);
        expect(isSafeHref('unknown:thing')).toBe(false);
        expect(isSafeHref('file:///etc/passwd')).toBe(false);
    });

    it('should refuse a login in every listed scheme except mailto and tel', () => {
        for (const scheme of ['http', 'https', 'ftp', 'sms', 'slack', 'msteams', 'whatsapp', 'zoommtg']) {
            expect(isSafeHref(`${scheme}://user@host`)).toBe(false);
        }

        expect(isSafeHref('sms:jane@icloud.com')).toBe(false);
    });

    it('should refuse a script address, including one disguised by entities or a tab', () => {
        expect(isSafeHref('javascript:0/alert(1)')).toBe(false);
        expect(isSafeHref('javascript&colon;0')).toBe(false);
        expect(isSafeHref('java&Tab;script:1')).toBe(false);
        expect(isSafeHref('data:text/html,x')).toBe(false);
        expect(isSafeHref('vbscript:x')).toBe(false);
    });
});

describe('toLegacyPlainText with hostile input', () => {
    it('should give no tree for a value nested past the limit without parsing it', () => {
        const parse = vi.spyOn(JSON, 'parse');
        const result = toLegacyPlainText(createBareNesting(PLAIN_TEXT_NESTING), { mentionText: () => '' });
        expect(parse).not.toHaveBeenCalled();
        parse.mockRestore();

        expect(result).toEqual({ status: 'no-legacy-tree' });
    });
});
