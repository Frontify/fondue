/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Locator } from '@playwright/test';

import { CheckBoxAlignmentFrame } from './CheckBoxAlignmentFrame';
import {
    ALIGNMENTS,
    type Direction,
    DIRECTIONS,
    type ItemAlignment,
    nestedItemDocument,
    shortItemDocument,
    type Surface,
    SURFACES,
    wrappingItemDocument,
} from './checkBoxAlignmentValues';

// The checkbox of a check item stays right before the first line of its text, wherever the paragraph's alignment puts that line.

const CHECKBOX = 'input[type="checkbox"]';

const PARAGRAPH = 'p';

/** The checkbox's 4px margin and the gap token between it and the label, with room for rounding. */
const GAP_TOLERANCE_PX = 16;

/**
 * A wrapped, centred line also has half of its free room before it. A trailing space does not count toward that line's
 * width, which moves the line by half a space.
 */
const WRAPPED_GAP_TOLERANCE_PX = 18;

/** The checkbox's 4px margin at the edge the group is aligned to, with room for rounding. */
const EDGE_TOLERANCE_PX = 5;

/** How far the tops of two boxes on one line may differ, and how far a gap may dip below zero, for rounding. */
const ROUNDING_TOLERANCE_PX = 1;

type Edge = 'left' | 'right' | 'center';

type Rect = { left: number; right: number; top: number; bottom: number };

type Measurement = { box: Rect; firstLine: Rect; frame: Rect; label: Rect };

type MeasurementOptions = { checkbox: string; paragraph: string; roundingTolerance: number };

const startEdgeOf = (direction: Direction): Edge => {
    switch (direction) {
        case 'ltr':
            return 'left';
        case 'rtl':
            return 'right';
    }
};

const endEdgeOf = (direction: Direction): Edge => {
    switch (direction) {
        case 'ltr':
            return 'right';
        case 'rtl':
            return 'left';
    }
};

/** Where the checkbox and its first line sit together for an alignment, with no alignment meaning the start. */
const edgeOf = (alignment: ItemAlignment, direction: Direction): Edge => {
    switch (alignment) {
        case 'unset':
        case 'start':
        case 'justify':
            return startEdgeOf(direction);
        case 'end':
            return endEdgeOf(direction);
        case 'left':
        case 'right':
        case 'center':
            return alignment;
    }
};

/** The checkbox, the label next to it, and the first line of the paragraph's text, which a Range alone gives the box of. */
const measurementOf = (surface: Locator): Promise<Measurement> =>
    surface.evaluate(
        (frame, options: MeasurementOptions) => {
            const checkbox = frame.querySelector(options.checkbox);
            const paragraph = frame.querySelector(options.paragraph);
            if (!checkbox || !paragraph) {
                throw new Error('A check item with no checkbox or no paragraph');
            }

            // The label is the checkbox's next sibling in the readonly item and in the editor's wrapper alike.
            const label = checkbox.nextElementSibling;
            if (!label) {
                throw new Error('A checkbox with no label after it');
            }

            const firstTextNode = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT).nextNode();
            if (!firstTextNode) {
                throw new Error('A paragraph with no text');
            }

            const range = document.createRange();
            range.selectNodeContents(firstTextNode);
            // WebKit lists a bidi line's glyphs, not the line, so the line is every rect that starts at the first one's top.
            const [firstRect, ...otherRects] = Array.from(range.getClientRects());
            if (!firstRect) {
                throw new Error('A text with no line box');
            }
            const lineRects = [firstRect, ...otherRects].filter(
                (rect) => Math.abs(rect.top - firstRect.top) <= options.roundingTolerance,
            );
            const firstLine: Rect = {
                left: Math.min(...lineRects.map((rect) => rect.left)),
                right: Math.max(...lineRects.map((rect) => rect.right)),
                top: firstRect.top,
                bottom: firstRect.bottom,
            };

            const rectOf = ({ left, right, top, bottom }: Rect): Rect => ({ left, right, top, bottom });

            return {
                box: rectOf(checkbox.getBoundingClientRect()),
                firstLine: rectOf(firstLine),
                frame: rectOf(frame.getBoundingClientRect()),
                label: rectOf(label.getBoundingClientRect()),
            };
        },
        { checkbox: CHECKBOX, paragraph: PARAGRAPH, roundingTolerance: ROUNDING_TOLERANCE_PX },
    );

type MeasuredItemParams = { component: Locator; surface: Surface };

/** Waits for the item's checkbox to show, then measures it. */
const measuredItem = async ({ component, surface }: MeasuredItemParams): Promise<Measurement> => {
    const surfaceLocator = component.getByTestId(surface);
    await expect(surfaceLocator.locator(CHECKBOX).first()).toBeVisible();

    return measurementOf(surfaceLocator);
};

/** The space between the checkbox and the text, on the side of the text the checkbox is on. */
const gapOf = ({ box, firstLine }: Measurement, direction: Direction): number => {
    switch (direction) {
        case 'ltr':
            return firstLine.left - box.right;
        case 'rtl':
            return box.left - firstLine.right;
    }
};

const expectBoxRightBeforeFirstLine = (measurement: Measurement, direction: Direction, gapTolerance: number) => {
    const gap = gapOf(measurement, direction);

    expect(gap).toBeGreaterThanOrEqual(-ROUNDING_TOLERANCE_PX);
    expect(gap).toBeLessThanOrEqual(gapTolerance);
};

const expectBoxOnFirstLine = ({ box, firstLine }: Measurement) => {
    expect(box.top).toBeLessThan(firstLine.bottom);
    expect(firstLine.top).toBeLessThan(box.bottom);
};

const expectGroupAt = ({ box, firstLine, frame }: Measurement, edge: Edge) => {
    const groupLeft = Math.min(box.left, firstLine.left);
    const groupRight = Math.max(box.right, firstLine.right);

    switch (edge) {
        case 'left':
            expect(Math.abs(groupLeft - frame.left)).toBeLessThanOrEqual(EDGE_TOLERANCE_PX);
            break;
        case 'right':
            expect(Math.abs(frame.right - groupRight)).toBeLessThanOrEqual(EDGE_TOLERANCE_PX);
            break;
        case 'center':
            expect(Math.abs((groupLeft + groupRight) / 2 - (frame.left + frame.right) / 2)).toBeLessThanOrEqual(
                EDGE_TOLERANCE_PX,
            );
            break;
    }
};

const expectBoxAtStartEdge = ({ box, frame }: Measurement, direction: Direction) => {
    switch (direction) {
        case 'ltr':
            expect(Math.abs(box.left - frame.left)).toBeLessThanOrEqual(EDGE_TOLERANCE_PX);
            break;
        case 'rtl':
            expect(Math.abs(frame.right - box.right)).toBeLessThanOrEqual(EDGE_TOLERANCE_PX);
            break;
    }
};

const expectFirstLineCentredInLabel = ({ firstLine, label }: Measurement) => {
    const firstLineMiddle = (firstLine.left + firstLine.right) / 2;
    const labelMiddle = (label.left + label.right) / 2;

    expect(Math.abs(firstLineMiddle - labelMiddle)).toBeLessThanOrEqual(EDGE_TOLERANCE_PX);
};

for (const direction of DIRECTIONS) {
    test.describe(`the checkbox of a check item in a ${direction} host`, () => {
        for (const alignment of ALIGNMENTS) {
            const edge = edgeOf(alignment, direction);

            for (const surface of SURFACES) {
                test(`sits right before the first line, at the ${edge} edge, in the ${surface} for ${alignment}`, async ({
                    mount,
                }) => {
                    const component = await mount(
                        <CheckBoxAlignmentFrame
                            value={shortItemDocument(alignment, direction)}
                            direction={direction}
                        />,
                    );
                    const measurement = await measuredItem({ component, surface });

                    expectBoxRightBeforeFirstLine(measurement, direction, GAP_TOLERANCE_PX);
                    expectBoxOnFirstLine(measurement);
                    expectGroupAt(measurement, edge);
                });
            }
        }

        for (const surface of SURFACES) {
            test(`keeps the box right before the first line when centred one-letter words wrap in the ${surface}`, async ({
                mount,
            }) => {
                const component = await mount(
                    <CheckBoxAlignmentFrame value={wrappingItemDocument('center', direction)} direction={direction} />,
                );
                const measurement = await measuredItem({ component, surface });

                expectBoxRightBeforeFirstLine(measurement, direction, WRAPPED_GAP_TOLERANCE_PX);
                expectBoxOnFirstLine(measurement);
            });
        }

        for (const surface of SURFACES) {
            test(`keeps the box at the ${startEdgeOf(direction)} edge when the item holds a nested list in the ${surface}`, async ({
                mount,
            }) => {
                const component = await mount(
                    <CheckBoxAlignmentFrame value={nestedItemDocument('center', direction)} direction={direction} />,
                );
                const measurement = await measuredItem({ component, surface });

                expectBoxAtStartEdge(measurement, direction);
                expectFirstLineCentredInLabel(measurement);
            });
        }
    });
}
