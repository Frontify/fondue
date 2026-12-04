/* (c) Copyright Frontify Ltd., all rights reserved. */

/**
 * Compile-time assertions for the document types. `tsc --noEmit` is the test
 * runner: an unused @ts-expect-error fails the build.
 */
// `RteText` is the document format's own building block, not a root export.
import { type RteText } from '../../documentFormat';
import { defineBlock, type RteBlock, type RteDocument, type RteDocumentWith, type RtePlugin } from '../../index';
import { linkPlugin, textStyleContent, textStylePlugin } from '../../plugins';

// The shipped case: one annotation, everything checked
const doc: RteDocument = {
    version: 1,
    blocks: [
        { type: 'textStyle', style: 'heading2', children: [{ text: 'x', bold: true }] },
        // A block with no children at all still belongs in the union.
        { type: 'columnBreak' },
    ],
};

// prettier-ignore
// @ts-expect-error unknown block types must be rejected
const badBlock: RteDocument = { version: 1, blocks: [{ type: 'nope', children: [] }] };

// prettier-ignore
// @ts-expect-error headings are a text style now, so the old block type must be rejected
const legacyHeading: RteDocument = { version: 1, blocks: [{ type: 'heading', level: 2, children: [] }] };

// Nesting: a list holds items, an item holds a paragraph and any nested list
const nestedList: RteDocument = {
    version: 1,
    blocks: [
        {
            type: 'bulletList',
            children: [
                {
                    type: 'listItem',
                    children: [
                        { type: 'paragraph', children: [{ text: 'one', bold: true }] },
                        {
                            type: 'numberedList',
                            children: [
                                { type: 'listItem', children: [{ type: 'paragraph', children: [{ text: 'nested' }] }] },
                            ],
                        },
                    ],
                },
            ],
        },
        {
            type: 'checkList',
            children: [
                { type: 'checkItem', checked: true, children: [{ type: 'paragraph', children: [{ text: 'done' }] }] },
            ],
        },
    ],
};

// prettier-ignore
// @ts-expect-error the closed inline union reaches into list items too
const listMarkTypo: RteDocument = { version: 1, blocks: [{ type: 'bulletList', children: [{ type: 'listItem', children: [{ type: 'paragraph', children: [{ text: 'x', bod: true }] }] }] }] };

// prettier-ignore
// @ts-expect-error a list may only contain its own item type
const listHoldsBlocks: RteDocument = { version: 1, blocks: [{ type: 'bulletList', children: [{ type: 'paragraph', children: [] }] }] };

// prettier-ignore
// @ts-expect-error text style names are closed, headings included
const styleTypo: RteDocument = { version: 1, blocks: [{ type: 'textStyle', style: 'heading5', children: [] }] };

// prettier-ignore
// @ts-expect-error alignment values are closed
const alignTypo: RteDocument = { version: 1, blocks: [{ type: 'paragraph', align: 'middle', children: [] }] };

// Alignment and the shipped void inlines are part of the official format — no
// type argument
const shippedInlines: RteDocument = {
    version: 1,
    blocks: [
        {
            type: 'paragraph',
            align: 'center',
            children: [
                { text: 'Ask ' },
                { type: 'mention', id: 'jane', username: 'jane', name: 'Jane' },
                { type: 'break' },
            ],
        },
    ],
};

// prettier-ignore
// @ts-expect-error mark keys are closed: a typo must not pass
const markTypo: RteDocument = { version: 1, blocks: [{ type: 'paragraph', children: [{ text: 'x', bod: true }] }] };

// prettier-ignore
// @ts-expect-error value-carrying marks must not accept a bare boolean
const linkAsBoolean: RteText = { text: 'x', link: true };

// Blocks are a discriminated union: no type guard needed to narrow
const narrowed = (block: RteBlock): string => (block.type === 'textStyle' ? block.style : block.type);

// Consumer plugins widen the parameters — the only place type arguments appear
type HighlightMark = { highlight?: boolean };
const consumerMark: RteDocument<RteBlock<RteText & HighlightMark>> = {
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ text: 'x', highlight: true }] }],
};

type MentionInline = { type: 'mention'; id: string };
const consumerInline: RteDocument<RteBlock<MentionInline>> = {
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ text: 'Ask ' }, { type: 'mention', id: 'jane' }] }],
};

type CalloutBlock = { type: 'callout'; children: RtePlugin.InlineNode[] };
const consumerBlock: RteDocument<RteBlock | CalloutBlock> = {
    version: 1,
    blocks: [{ type: 'callout', children: [{ text: 'x' }] }],
};

const withMark: RteDocumentWith<{ mark: HighlightMark }> = {
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ text: 'x', highlight: true }] }],
};

const withBlock: RteDocumentWith<{ block: CalloutBlock }> = {
    version: 1,
    blocks: [{ type: 'callout', children: [{ text: 'x' }] }],
};

type EmbedInline = { type: 'embed'; provider: string };
const withInline: RteDocumentWith<{ inline: EmbedInline }> = {
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ text: 'See ' }, { type: 'embed', provider: 'figma' }] }],
};

// A block's `toHtml` only receives the attributes listed in `defaults`, so a
// value with attributes must list them
const valuedBlock = defineBlock<{ tone: string }>({
    defaults: { tone: 'info' },
    toHtml: ({ tone }) => ({ tag: 'div', attrs: { 'data-tone': tone }, children: true }),
    parse: [],
});

// @ts-expect-error a valued block without `defaults` would never see its stored value
const valuedBlockWithoutDefaults = defineBlock<{ tone: string }>({
    toHtml: ({ tone }) => ({ tag: 'div', attrs: { 'data-tone': tone }, children: true }),
    parse: [],
});

// A block without a value needs none
const plainBlock = defineBlock({ toHtml: () => ({ tag: 'hr' }), parse: [] });

const defineTypedBlock = (definition: RtePlugin.BlockDefinition) => defineBlock(definition);

// A link keeps its underline, and vertical margins do nothing on inline text
// @ts-expect-error a link look has no text decoration
const linkDecoration = linkPlugin({ look: { text: { textDecoration: 'none' } } });

// @ts-expect-error a link look has no top margin
const linkMarginTop = linkPlugin({ look: { text: { marginTop: '4px' } } });

// @ts-expect-error a link look has no bottom margin
const linkMarginBottom = linkPlugin({ look: { text: { marginBottom: '4px' } } });

// @ts-expect-error links take their look from the link plugin
const textStyleLink = textStylePlugin({ look: { link: { color: 'red' } } });

// @ts-expect-error links take their look from the link content
const textStyleContentLink = textStyleContent({ look: { link: { color: 'red' } } });

export const __typeAssertions = [
    doc,
    badBlock,
    legacyHeading,
    nestedList,
    listMarkTypo,
    listHoldsBlocks,
    styleTypo,
    alignTypo,
    shippedInlines,
    markTypo,
    linkAsBoolean,
    narrowed,
    consumerMark,
    consumerInline,
    consumerBlock,
    withMark,
    withBlock,
    withInline,
    valuedBlock,
    valuedBlockWithoutDefaults,
    plainBlock,
    defineTypedBlock,
    linkDecoration,
    linkMarginTop,
    linkMarginBottom,
    textStyleLink,
    textStyleContentLink,
];
