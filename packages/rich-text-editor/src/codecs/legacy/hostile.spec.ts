/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it, vi } from 'vitest';

import { convertLegacyRichText } from './convertLegacyRichText';
import { type ConvertLegacyRichTextResult } from './types';

const BYTES_PER_MEBIBYTE = 1024 * 1024;
const OVER_LIMIT_MEBIBYTES = 6;
const NESTING_SIZE = 25_000;
const NODES_OVER_LIMIT = 60_000;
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
const COLOR_DIGITS = 1_000_000;
const REPEATED_PARTS = 125_000;
const LARGE_MARK_LENGTH = 1000;
const CHECK_LEVELS_FAR_OVER_LIMIT = 12_500;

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

type ScalingResult = {
    small: ConvertLegacyRichTextResult;
    large: ConvertLegacyRichTextResult;
    ratio: number;
};

const createNestedValue = (depth: number): string => {
    return `[${NESTED_OPEN.repeat(depth)}${LEAF}${NESTED_CLOSE.repeat(depth)}]`;
};

const createNestedLeafChildren = (depth: number): string => `[{"text":"a","children":${createNestedValue(depth)}}]`;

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

/** Converts the value RUNS_PER_SIZE times and keeps the fastest run, so the first run only warms up the JIT. */
const measureFastest = (value: string): CpuMeasurement<ConvertLegacyRichTextResult> => {
    let fastest = measureCpu(() => convertLegacyRichText(value));

    for (let run = 1; run < RUNS_PER_SIZE; run++) {
        const current = measureCpu(() => convertLegacyRichText(value));
        if (current.cpuMilliseconds < fastest.cpuMilliseconds) {
            fastest = current;
        }
    }

    return fastest;
};

const measureScaling = ({ createValue, size }: ScalingOptions): ScalingResult => {
    const smallValue = createValue(size);
    const largeValue = createValue(size * SCALE_FACTOR);

    const small = measureFastest(smallValue);
    const large = measureFastest(largeValue);

    return {
        small: small.result,
        large: large.result,
        ratio: large.cpuMilliseconds / Math.max(small.cpuMilliseconds, MIN_MEASURED_MILLISECONDS),
    };
};

describe('convertLegacyRichText with hostile input', { timeout: SLOW_TEST_TIMEOUT_MS }, () => {
    it('should refuse a string over 5 MiB in linear time', () => {
        const { small, large, ratio } = measureScaling({
            createValue: (size) => 'x'.repeat(size),
            size: OVER_LIMIT_MEBIBYTES * BYTES_PER_MEBIBYTE,
        });

        expect(small).toEqual(LIMIT_EXCEEDED);
        expect(large).toEqual(LIMIT_EXCEEDED);
        expect(ratio).toBeLessThan(MAX_LINEAR_RATIO);
    });

    it.each([
        { name: 'a tree', createValue: createNestedValue },
        { name: 'the children of a text leaf', createValue: createNestedLeafChildren },
    ])('should refuse $name nested far over the limit before parsing, in linear time', ({ createValue }) => {
        const parse = vi.spyOn(JSON, 'parse');
        const { small, large, ratio } = measureScaling({ createValue, size: NESTING_SIZE });
        expect(parse).not.toHaveBeenCalled();
        parse.mockRestore();

        expect(small).toEqual(LIMIT_EXCEEDED);
        expect(large).toEqual(LIMIT_EXCEEDED);
        expect(ratio).toBeLessThan(MAX_LINEAR_RATIO);
    });

    it('should refuse check items nested far over the limit in linear time', () => {
        const { small, large, ratio } = measureScaling({
            createValue: createCheckItems,
            size: CHECK_LEVELS_FAR_OVER_LIMIT,
        });

        expect(small).toEqual(LIMIT_EXCEEDED);
        expect(large).toEqual(LIMIT_EXCEEDED);
        expect(ratio).toBeLessThan(MAX_LINEAR_RATIO);
    });

    it('should refuse a tree with more nodes than the limit in linear time', () => {
        const { small, large, ratio } = measureScaling({
            createValue: (size) => `[${Array.from({ length: size }, () => LEAF).join(',')}]`,
            size: NODES_OVER_LIMIT,
        });

        expect(small).toEqual(LIMIT_EXCEEDED);
        expect(large).toEqual(LIMIT_EXCEEDED);
        expect(ratio).toBeLessThan(MAX_LINEAR_RATIO);
    });

    it('should refuse a text leaf longer than the limit in linear time', () => {
        const { small, large, ratio } = measureScaling({
            createValue: (size) => JSON.stringify([{ type: 'p', children: [{ text: 'a'.repeat(size) }] }]),
            size: TEXT_LENGTH_OVER_LIMIT,
        });

        expect(small).toEqual(LIMIT_EXCEEDED);
        expect(large).toEqual(LIMIT_EXCEEDED);
        expect(ratio).toBeLessThan(MAX_LINEAR_RATIO);
    });

    it('should refuse a leaf whose many line parts would each copy a large unknown mark in linear time', () => {
        const mark = Array.from({ length: LARGE_MARK_LENGTH }, (_, index) => index);
        const { small, large, ratio } = measureScaling({
            createValue: (size) => JSON.stringify([{ type: 'p', children: [{ text: 'a\n'.repeat(size), x: mark }] }]),
            size: REPEATED_PARTS,
        });

        expect(small).toEqual(LIMIT_EXCEEDED);
        expect(large).toEqual(LIMIT_EXCEEDED);
        expect(ratio).toBeLessThan(MAX_LINEAR_RATIO);
    });

    it('should refuse a long unparsable colour without backtracking in linear time', () => {
        const { small, large, ratio } = measureScaling({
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
        const { small, large, ratio } = measureScaling({
            createValue: (size) =>
                `[{"type":"p","children":[{"text":"a","x":${createBareNesting(size)}},{"text":"b","x":${createBareNesting(size)}}]}]`,
            size: MARK_NESTING,
        });

        expect(small).toEqual(LIMIT_EXCEEDED);
        expect(large).toEqual(LIMIT_EXCEEDED);
        expect(ratio).toBeLessThan(MAX_LINEAR_RATIO);
    });
});
