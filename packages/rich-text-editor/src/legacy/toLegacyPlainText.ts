/* (c) Copyright Frontify Ltd., all rights reserved. */

import { isLegacyElement, isLegacyText } from './legacyNode';
import { parseStoredValue } from './readStoredValue';
import {
    type LegacyElement,
    type MentionText,
    type ToLegacyPlainTextOptions,
    type ToLegacyPlainTextResult,
} from './types';
import { LEGACY_MENTION_TYPE, LEGACY_SAME_LINE_TYPES, LINE_BREAK, readMentionReference } from './vocabulary';

type ElementReading = { kind: 'block' } | { kind: 'inline' } | { kind: 'mention'; text: string };

type WalkStep = { kind: 'node'; node: unknown } | { kind: 'end-block' };

type LineWriter = { lines: string[]; openLine: string | undefined };

const appendToLine = (writer: LineWriter, text: string): void => {
    writer.openLine = (writer.openLine ?? '') + text;
};

const endLine = (writer: LineWriter): void => {
    if (writer.openLine === undefined) {
        return;
    }

    writer.lines.push(writer.openLine);
    writer.openLine = undefined;
};

/** Reads an element as a block, an inline or a mention; a mention without a readable id or known category reads as an inline. */
const readElement = (element: LegacyElement, mentionText: MentionText): ElementReading => {
    if (!LEGACY_SAME_LINE_TYPES.includes(element.type)) {
        return { kind: 'block' };
    }

    if (element.type === LEGACY_MENTION_TYPE) {
        const reference = readMentionReference(element);

        if (reference.status === 'known') {
            return { kind: 'mention', text: mentionText(reference.kind, reference.id) };
        }
    }

    return { kind: 'inline' };
};

const pushChildren = (steps: WalkStep[], children: unknown[]): void => {
    for (let index = children.length - 1; index >= 0; index--) {
        steps.push({ kind: 'node', node: children[index] });
    }
};

const readLines = (tree: unknown[], mentionText: MentionText): string[] => {
    const writer: LineWriter = { lines: [], openLine: undefined };
    const steps: WalkStep[] = [];
    pushChildren(steps, tree);

    for (let step = steps.pop(); step !== undefined; step = steps.pop()) {
        if (step.kind === 'end-block') {
            endLine(writer);
            continue;
        }

        if (isLegacyText(step.node)) {
            appendToLine(writer, step.node.text);
            continue;
        }

        if (!isLegacyElement(step.node)) {
            continue;
        }

        const reading = readElement(step.node, mentionText);

        switch (reading.kind) {
            case 'block': {
                endLine(writer);
                steps.push({ kind: 'end-block' });
                pushChildren(steps, step.node.children);
                break;
            }
            case 'inline': {
                // An inline element opens a line even when it holds no text.
                appendToLine(writer, '');
                pushChildren(steps, step.node.children);
                break;
            }
            case 'mention': {
                appendToLine(writer, reading.text);
                break;
            }
        }
    }

    endLine(writer);

    return writer.lines;
};

/**
 * Reads a stored legacy value as plain text, one line per block of text, at any size.
 * It skips anything that is not a legacy node and does not apply the converter's node and depth limits.
 * A value nested deeper than a legacy tree can be gives no tree, so it never reaches the parser.
 *
 * @example
 * const result = toLegacyPlainText(storedValue, { mentionText: (kind, id) => `@${id}` });
 * if (result.status === 'text') {
 *     console.log(result.text);
 * }
 */
export const toLegacyPlainText = (
    value: string | null | undefined,
    { mentionText }: ToLegacyPlainTextOptions,
): ToLegacyPlainTextResult => {
    const stored = parseStoredValue(value);

    switch (stored.kind) {
        case 'empty': {
            return { status: 'text', text: '' };
        }
        case 'legacyTree': {
            return { status: 'text', text: readLines(stored.tree, mentionText).join(LINE_BREAK) };
        }
        case 'nested-too-deep':
        case 'html':
        case 'invalid': {
            return { status: 'no-legacy-tree' };
        }
    }
};
