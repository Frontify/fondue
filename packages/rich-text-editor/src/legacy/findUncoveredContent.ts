/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type OpenText, isOpenText } from './mapLegacyText';
import {
    type DeclaredRichTextBlock,
    type DeclaredRichTextContent,
    type OpenBlock,
    type OpenInline,
    type OpenRichTextDocument,
    type ParagraphBlock,
    type RichTextDocumentPath,
    type UncoveredContent,
} from './types';

const PARAGRAPH_TYPE: ParagraphBlock['type'] = 'paragraph';
const BUILT_IN_PARAGRAPH: DeclaredRichTextBlock = { holds: 'text', attributes: [] };
const TEXT_KEY = 'text';
const STRUCTURE_KEYS = new Set(['type', 'children']);

const readDeclaredBlock = (type: string, declared: DeclaredRichTextContent): DeclaredRichTextBlock | undefined => {
    if (Object.prototype.hasOwnProperty.call(declared.blocks, type)) {
        return declared.blocks[type];
    }

    if (type === PARAGRAPH_TYPE) {
        return BUILT_IN_PARAGRAPH;
    }

    return undefined;
};

const isAttributeCovered = (key: string, entry: DeclaredRichTextBlock, declared: DeclaredRichTextContent): boolean => {
    if (STRUCTURE_KEYS.has(key) || entry.attributes.includes(key)) {
        return true;
    }

    // Fondue gives the shared block attributes only to blocks that hold text.
    return entry.holds === 'text' && declared.blockAttributes.includes(key);
};

const findUncoveredAttributes = (
    block: OpenBlock,
    entry: DeclaredRichTextBlock,
    path: RichTextDocumentPath,
    declared: DeclaredRichTextContent,
    found: UncoveredContent[],
): void => {
    for (const key of Object.keys(block)) {
        if (!isAttributeCovered(key, entry, declared)) {
            found.push({ kind: 'attribute', name: key, path });
        }
    }
};

const findUncoveredMarks = (
    run: OpenText,
    path: RichTextDocumentPath,
    declared: DeclaredRichTextContent,
    found: UncoveredContent[],
): void => {
    for (const key of Object.keys(run)) {
        if (key !== TEXT_KEY && !declared.marks.includes(key)) {
            found.push({ kind: 'mark', name: key, path });
        }
    }
};

const findUncoveredInText = (
    children: readonly OpenInline[],
    parentPath: RichTextDocumentPath,
    declared: DeclaredRichTextContent,
    found: UncoveredContent[],
): void => {
    for (const [index, child] of children.entries()) {
        const path = [...parentPath, index];

        if (isOpenText(child)) {
            findUncoveredMarks(child, path, declared, found);
            continue;
        }

        if (!declared.inlines.includes(child.type)) {
            found.push({ kind: 'inline', name: child.type, path });
        }
    }
};

const findUncoveredInBlocks = (
    children: readonly OpenInline[],
    parentPath: RichTextDocumentPath,
    declared: DeclaredRichTextContent,
    found: UncoveredContent[],
): void => {
    for (const [index, child] of children.entries()) {
        const path = [...parentPath, index];

        if (isOpenText(child)) {
            found.push({ kind: 'text', path });
        } else {
            findUncoveredInBlock(child, path, declared, found);
        }
    }
};

const findUncoveredInBlock = (
    block: OpenBlock,
    path: RichTextDocumentPath,
    declared: DeclaredRichTextContent,
    found: UncoveredContent[],
): void => {
    const entry = readDeclaredBlock(block.type, declared);
    if (entry === undefined) {
        found.push({ kind: 'block', name: block.type, path });
        return;
    }

    findUncoveredAttributes(block, entry, path, declared, found);

    const children = block.children ?? [];
    switch (entry.holds) {
        case 'text':
            findUncoveredInText(children, path, declared, found);
            break;
        case 'blocks':
            findUncoveredInBlocks(children, path, declared, found);
            break;
    }
};

/**
 * Lists the blocks, inlines, marks, attributes and misplaced text runs of a document that an editor holding the declared content cannot hold.
 *
 * @example
 * const result = convertLegacyRichText(storedValue);
 * if (result.document !== null) {
 *     const uncovered = findUncoveredContent(result.document, declared);
 * }
 */
export const findUncoveredContent = (
    document: OpenRichTextDocument,
    declared: DeclaredRichTextContent,
): UncoveredContent[] => {
    const found: UncoveredContent[] = [];

    for (const [index, block] of document.blocks.entries()) {
        findUncoveredInBlock(block, [index], declared, found);
    }

    return found;
};
