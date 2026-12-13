/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { coerceLeafTexts, inspectLegacyTree } from './inspectLegacyTree';

const inspectValid = (tree: unknown[]) => {
    const inspection = inspectLegacyTree(tree, 0);
    if (inspection.status !== 'valid') {
        throw new Error(`The fixture is ${inspection.status}`);
    }

    return inspection;
};

describe('inspectLegacyTree coercible leaves', () => {
    it.each([Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])(
        'should refuse a leaf whose text is %s',
        (text) => {
            expect(inspectLegacyTree([{ type: 'p', children: [{ text: 'x' }, { text }] }], 0)).toEqual({
                status: 'invalid-node',
                path: [0, 1],
            });
        },
    );

    it('should report the path of each number, null, undefined and boolean text in document order', () => {
        const inspection = inspectValid([
            { type: 'p', children: [{ text: 1 }, { text: 'x' }, { text: null }] },
            { text: true },
            { type: 'p', children: [{ text: undefined }] },
        ]);

        expect(inspection.coercedTextPaths).toEqual([[0, 0], [0, 2], [1], [2, 0]]);
    });
});

describe('coerceLeafTexts', () => {
    it('should replace the text and keep the key order of the leaf', () => {
        const inspection = inspectValid([{ type: 'p', children: [{ text: 2024, bold: true }] }]);
        const coerced = coerceLeafTexts(inspection.tree, inspection.coercedTextPaths);

        expect(JSON.stringify(coerced)).toBe('[{"type":"p","children":[{"text":"2024","bold":true}]}]');
    });

    it('should leave the tree it is given as it was and share the subtrees off the paths', () => {
        const tree = [
            { type: 'p', children: [{ text: 1 }] },
            { type: 'p', children: [{ text: 'x' }] },
        ];
        const before = JSON.stringify(tree);
        const inspection = inspectValid(tree);
        const coerced = coerceLeafTexts(inspection.tree, inspection.coercedTextPaths);

        expect(JSON.stringify(tree)).toBe(before);
        expect(coerced[0]).not.toBe(tree[0]);
        expect(coerced[1]).toBe(tree[1]);
    });
});
