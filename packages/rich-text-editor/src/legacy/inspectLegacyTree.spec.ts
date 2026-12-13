/* (c) Copyright Frontify Ltd., all rights reserved. */

import { describe, expect, it } from 'vitest';

import { createOriginalPathReader, inspectLegacyTree, repairLegacyTree } from './inspectLegacyTree';

const inspectValid = (tree: unknown[]) => {
    const inspection = inspectLegacyTree(tree, 0);
    if (inspection.status !== 'valid') {
        throw new Error(`The fixture is ${inspection.status}`);
    }

    return inspection;
};

describe('inspectLegacyTree repairs', () => {
    it.each([Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY])(
        'should drop a leaf whose text is %s',
        (text) => {
            expect(inspectValid([{ type: 'p', children: [{ text: 'x' }, { text }] }]).repairs).toEqual([
                { kind: 'drop', path: [0, 1] },
            ]);
        },
    );

    it('should drop an element whose type is not a string', () => {
        expect(inspectValid([{ type: 1, children: [] }]).repairs).toEqual([{ kind: 'drop', path: [0] }]);
    });

    it('should report the path of each number, null, undefined and boolean text in document order', () => {
        const inspection = inspectValid([
            { type: 'p', children: [{ text: 1 }, { text: 'x' }, { text: null }] },
            { text: true },
            { type: 'p', children: [{ text: undefined }] },
        ]);

        expect(inspection.repairs).toEqual([
            { kind: 'text', path: [0, 0] },
            { kind: 'text', path: [0, 2] },
            { kind: 'text', path: [1] },
            { kind: 'text', path: [2, 0] },
        ]);
    });

    it('should report the path of each element with no type, an element before the nodes below it', () => {
        const inspection = inspectValid([
            { children: [{ children: [{ text: 1 }] }] },
            { type: 'p', children: [{ children: [] }] },
        ]);

        expect(inspection.repairs).toEqual([
            { kind: 'type', path: [0] },
            { kind: 'type', path: [0, 0] },
            { kind: 'text', path: [0, 0, 0] },
            { kind: 'type', path: [1, 0] },
        ]);
    });
});

describe('repairLegacyTree', () => {
    it('should replace the text and keep the key order of the leaf', () => {
        const inspection = inspectValid([{ type: 'p', children: [{ text: 2024, bold: true }] }]);
        const coerced = repairLegacyTree(inspection.tree, inspection.repairs);

        expect(JSON.stringify(coerced)).toBe('[{"type":"p","children":[{"text":"2024","bold":true}]}]');
    });

    it('should leave the tree it is given as it was and share the subtrees off the paths', () => {
        const tree = [
            { type: 'p', children: [{ text: 1 }] },
            { type: 'p', children: [{ text: 'x' }] },
        ];
        const before = JSON.stringify(tree);
        const inspection = inspectValid(tree);
        const coerced = repairLegacyTree(inspection.tree, inspection.repairs);

        expect(JSON.stringify(tree)).toBe(before);
        expect(coerced[0]).not.toBe(tree[0]);
        expect(coerced[1]).toBe(tree[1]);
    });

    it('should give an element with no type the type of a paragraph first, and keep its other keys', () => {
        const inspection = inspectValid([{ align: 'left', children: [{ children: [{ text: 1 }] }] }]);
        const repaired = repairLegacyTree(inspection.tree, inspection.repairs);

        expect(JSON.stringify(repaired)).toBe(
            '[{"type":"p","align":"left","children":[{"type":"p","children":[{"text":"1"}]}]}]',
        );
    });
});

describe('dropped members', () => {
    it('should remove each member from the last path back, so every path is the one the tree was given', () => {
        const inspection = inspectValid([null, { type: 'p', children: ['a', { text: 'x' }, 2, { text: 3 }] }, []]);
        const repaired = repairLegacyTree(inspection.tree, inspection.repairs);

        expect(inspection.repairs).toEqual([
            { kind: 'drop', path: [0] },
            { kind: 'drop', path: [1, 0] },
            { kind: 'drop', path: [1, 2] },
            { kind: 'text', path: [1, 3] },
            { kind: 'drop', path: [2] },
        ]);
        expect(JSON.stringify(repaired)).toBe('[{"type":"p","children":[{"text":"x"},{"text":"3"}]}]');
    });

    it('should give the path a node of the repaired tree had before the drops', () => {
        const { repairs } = inspectValid([null, { type: 'p', children: ['a', { text: 'x' }, 2, { text: 'y' }] }]);
        const readOriginalPath = createOriginalPathReader(repairs);

        expect(readOriginalPath([0])).toEqual([1]);
        expect(readOriginalPath([0, 0])).toEqual([1, 1]);
        expect(readOriginalPath([0, 1])).toEqual([1, 3]);
    });
});
