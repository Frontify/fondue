/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type ContentRegistry } from '#/core/schema';

import { type MarkdownForms } from '../forms';

/** A Markdown feature the document could not keep, with the one-based line where its block starts. */
export type MarkdownReadLoss = { type: string; line: number };

export type ReadContext = {
    registry: ContentRegistry;
    forms: MarkdownForms;
    breaks: boolean;
    reportLoss?: (loss: MarkdownReadLoss) => void;
};

export const reportLoss = (context: ReadContext, type: string, line: number): void => {
    context.reportLoss?.({ type, line });
};

export type NodeValue = Record<string, unknown>;
