/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type CSSProperties } from 'react';

import { type RteBlock, type RteDocument } from '../../../index';
import { type TextStyleName } from '../../../plugins';

// Shared by the fixtures and the tests. Apart from the fixture components, because a component
// test cannot import plain values from the file holding the components it mounts.

/** The guideline variable each section defines for its headings. */
export const H1_COLOR_VARIABLE = '--f-h1-color';
export const SECTION_A_H1_COLOR = 'rgb(255, 0, 0)';
export const SECTION_B_H1_COLOR = 'rgb(0, 0, 255)';

/** One block per text style, in the dropdown's order. */
export const ALL_LOOKS_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [
        { type: 'textStyle', style: 'heading1', children: [{ text: 'Heading 1' }] },
        { type: 'textStyle', style: 'heading2', children: [{ text: 'Heading 2' }] },
        { type: 'textStyle', style: 'heading3', children: [{ text: 'Heading 3' }] },
        { type: 'textStyle', style: 'heading4', children: [{ text: 'Heading 4' }] },
        { type: 'textStyle', style: 'custom1', children: [{ text: 'Custom 1' }] },
        { type: 'textStyle', style: 'custom2', children: [{ text: 'Custom 2' }] },
        { type: 'textStyle', style: 'custom3', children: [{ text: 'Custom 3' }] },
        { type: 'textStyle', style: 'imageTitle', children: [{ text: 'Image title' }] },
        { type: 'textStyle', style: 'imageCaption', children: [{ text: 'Image caption' }] },
    ],
};

/** A style this version does not know, as a newer version writes it, with a paragraph after it. */
export const UNKNOWN_STYLE_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [
        // The type names the styles this version knows; a newer version writes others.
        { type: 'textStyle', style: 'fromANewerVersion' as TextStyleName, children: [{ text: 'Unknown style' }] },
        { type: 'paragraph', children: [{ text: 'Paragraph' }] },
    ],
};

/** The variable a host defines around its editors, as the guideline's theme settings would. */
const hostVariable = (name: string, value: string): CSSProperties =>
    // CSSProperties has no custom properties.
    ({ [name]: value }) as CSSProperties;

export const SECTION_A = hostVariable(H1_COLOR_VARIABLE, SECTION_A_H1_COLOR);
export const SECTION_B = hostVariable(H1_COLOR_VARIABLE, SECTION_B_H1_COLOR);

/** Body text, a block quote and links, with a text style and a heading beside them that the body look must not reach. */
export const BODY_QUOTE_LINK_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [
        { type: 'paragraph', children: [{ text: 'Body text' }] },
        {
            type: 'bulletList',
            children: [{ type: 'listItem', children: [{ type: 'paragraph', children: [{ text: 'Bullet item' }] }] }],
        },
        {
            type: 'checkList',
            children: [
                {
                    type: 'checkItem',
                    checked: false,
                    children: [{ type: 'paragraph', children: [{ text: 'Check item' }] }],
                },
                {
                    type: 'checkItem',
                    checked: true,
                    children: [{ type: 'paragraph', children: [{ text: 'Done item' }] }],
                },
            ],
        },
        { type: 'quote', children: [{ text: 'A quote' }] },
        { type: 'paragraph', children: [{ text: 'A link', link: { href: 'https://example.com' } }] },
        {
            type: 'paragraph',
            children: [
                {
                    text: 'A coloured link',
                    link: { href: 'https://example.com' },
                    fontColor: { color: '#ff0000' },
                },
            ],
        },
        { type: 'textStyle', style: 'custom1', children: [{ text: 'Custom 1' }] },
        { type: 'textStyle', style: 'heading1', children: [{ text: 'Heading 1' }] },
    ],
};

export const WRAPPING_LINK_TEXT =
    'Read the whole guideline before you change any of the brand colours, type scales or spacing rules, because every team that ships a page depends on the same shared values and a small edit here reaches all of their work';

/** One paragraph that is a single text link, long enough to wrap onto several lines in both surfaces. */
export const WRAPPING_LINK_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ text: WRAPPING_LINK_TEXT, link: { href: 'https://example.com' } }] }],
};

export const BUTTON_LINK_TEXT = 'Buy now';
export const PLAIN_LINK_TEXT = 'Read more';

/** A link that looks like a button and a plain link beside it. */
export const BUTTON_LINKS_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [
        {
            type: 'paragraph',
            children: [{ text: BUTTON_LINK_TEXT, link: { href: 'https://example.com', appearance: 'primary' } }],
        },
        { type: 'paragraph', children: [{ text: PLAIN_LINK_TEXT, link: { href: 'https://example.com' } }] },
    ],
};

// A paragraph follows its own text, so the right-to-left cases of a link need link text that reads right to left.
export const RTL_LINK_TEXT = 'קישור';
export const RTL_BUTTON_LINK_TEXT = 'קנו עכשיו';

/** A text link in right-to-left text. */
export const RTL_LINK_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ text: RTL_LINK_TEXT, link: { href: 'https://example.com' } }] }],
};

/** A link that looks like a button, in right-to-left text. */
export const RTL_BUTTON_LINK_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [
        {
            type: 'paragraph',
            children: [{ text: RTL_BUTTON_LINK_TEXT, link: { href: 'https://example.com', appearance: 'primary' } }],
        },
    ],
};

export const MIDDLE_QUOTE_TEXT = 'Middle quote';
export const LAST_QUOTE_TEXT = 'Last quote';

/** A quote between paragraphs and one at the end, where the document trims the gap below. */
export const QUOTES_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [
        { type: 'paragraph', children: [{ text: 'Before' }] },
        { type: 'quote', children: [{ text: MIDDLE_QUOTE_TEXT }] },
        { type: 'paragraph', children: [{ text: 'After' }] },
        { type: 'quote', children: [{ text: LAST_QUOTE_TEXT }] },
    ],
};

/** The class of the element a host page wraps the document in, which its own rules can scope to. */
export const HOST_PAGE_CLASS = 'host-page';

/** A host reset of the kind a web app ships: plain element selectors, the lowest rank there is. */
export const HOST_RESET_CSS = 'p, blockquote { margin: 0; }';

/** A host rule scoped to a class, as a prose stylesheet writes it. */
export const HOST_SCOPED_CSS = `.${HOST_PAGE_CLASS} p { margin-bottom: 50px; }`;

/** A host rule for anchors, which reaches a link's box and margins until a look sets them. */
export const HOST_ANCHOR_CSS = `.${HOST_PAGE_CLASS} a { padding: 5px; background-color: rgb(0, 200, 0); border: 3px solid rgb(200, 0, 0); margin: 7px; border-radius: 9px; }`;

/** A host rule that takes the underline off links, which a link's own underline must not outrank. */
export const HOST_LINK_DECORATION_CSS = 'a:link { text-decoration: none; }';

/** A bulleted list five levels deep and a numbered list four deep, past the three levels whose looks repeat. */
export const NESTED_LISTS_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [
        {
            type: 'bulletList',
            children: [
                {
                    type: 'listItem',
                    children: [
                        { type: 'paragraph', children: [{ text: 'Bullet 1' }] },
                        {
                            type: 'bulletList',
                            children: [
                                {
                                    type: 'listItem',
                                    children: [
                                        { type: 'paragraph', children: [{ text: 'Bullet 2' }] },
                                        {
                                            type: 'bulletList',
                                            children: [
                                                {
                                                    type: 'listItem',
                                                    children: [
                                                        { type: 'paragraph', children: [{ text: 'Bullet 3' }] },
                                                        {
                                                            type: 'bulletList',
                                                            children: [
                                                                {
                                                                    type: 'listItem',
                                                                    children: [
                                                                        {
                                                                            type: 'paragraph',
                                                                            children: [{ text: 'Bullet 4' }],
                                                                        },
                                                                        {
                                                                            type: 'bulletList',
                                                                            children: [
                                                                                {
                                                                                    type: 'listItem',
                                                                                    children: [
                                                                                        {
                                                                                            type: 'paragraph',
                                                                                            children: [
                                                                                                { text: 'Bullet 5' },
                                                                                            ],
                                                                                        },
                                                                                    ],
                                                                                },
                                                                            ],
                                                                        },
                                                                    ],
                                                                },
                                                            ],
                                                        },
                                                    ],
                                                },
                                            ],
                                        },
                                    ],
                                },
                            ],
                        },
                    ],
                },
            ],
        },
        {
            type: 'numberedList',
            children: [
                {
                    type: 'listItem',
                    children: [
                        { type: 'paragraph', children: [{ text: 'Number 1' }] },
                        {
                            type: 'numberedList',
                            children: [
                                {
                                    type: 'listItem',
                                    children: [
                                        { type: 'paragraph', children: [{ text: 'Number 2' }] },
                                        {
                                            type: 'numberedList',
                                            children: [
                                                {
                                                    type: 'listItem',
                                                    children: [
                                                        { type: 'paragraph', children: [{ text: 'Number 3' }] },
                                                        {
                                                            type: 'numberedList',
                                                            children: [
                                                                {
                                                                    type: 'listItem',
                                                                    children: [
                                                                        {
                                                                            type: 'paragraph',
                                                                            children: [{ text: 'Number 4' }],
                                                                        },
                                                                    ],
                                                                },
                                                            ],
                                                        },
                                                    ],
                                                },
                                            ],
                                        },
                                    ],
                                },
                            ],
                        },
                    ],
                },
            ],
        },
    ],
};

/** The item text at each depth of `NESTED_LISTS_DOCUMENT`, outermost first. */
export const BULLET_ITEMS = ['Bullet 1', 'Bullet 2', 'Bullet 3', 'Bullet 4', 'Bullet 5'] as const;
export const NUMBERED_ITEMS = ['Number 1', 'Number 2', 'Number 3', 'Number 4'] as const;

/** A numbered list holding a bulleted list holding a numbered one, and a bulleted list holding a numbered one holding a bulleted one. */
export const MIXED_LISTS_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [
        {
            type: 'numberedList',
            children: [
                {
                    type: 'listItem',
                    children: [
                        { type: 'paragraph', children: [{ text: 'Number first 1' }] },
                        {
                            type: 'bulletList',
                            children: [
                                {
                                    type: 'listItem',
                                    children: [
                                        { type: 'paragraph', children: [{ text: 'Number first 2' }] },
                                        {
                                            type: 'numberedList',
                                            children: [
                                                {
                                                    type: 'listItem',
                                                    children: [
                                                        { type: 'paragraph', children: [{ text: 'Number first 3' }] },
                                                    ],
                                                },
                                            ],
                                        },
                                    ],
                                },
                            ],
                        },
                    ],
                },
            ],
        },
        {
            type: 'bulletList',
            children: [
                {
                    type: 'listItem',
                    children: [
                        { type: 'paragraph', children: [{ text: 'Bullet first 1' }] },
                        {
                            type: 'numberedList',
                            children: [
                                {
                                    type: 'listItem',
                                    children: [
                                        { type: 'paragraph', children: [{ text: 'Bullet first 2' }] },
                                        {
                                            type: 'bulletList',
                                            children: [
                                                {
                                                    type: 'listItem',
                                                    children: [
                                                        { type: 'paragraph', children: [{ text: 'Bullet first 3' }] },
                                                    ],
                                                },
                                            ],
                                        },
                                    ],
                                },
                            ],
                        },
                    ],
                },
            ],
        },
    ],
};

/** The item text at each depth of `MIXED_LISTS_DOCUMENT`'s two lists, outermost first. */
export const NUMBERED_FIRST_ITEMS = ['Number first 1', 'Number first 2', 'Number first 3'] as const;
export const BULLET_FIRST_ITEMS = ['Bullet first 1', 'Bullet first 2', 'Bullet first 3'] as const;

/** The text of the first check item of `CHECK_NESTED_LISTS_DOCUMENT`, which holds the other lists. */
export const CHECK_AROUND_TEXT = 'Check around 1';

/** The check item nested in the bulleted list of CHECK_NESTED_LISTS_DOCUMENT. */
export const CHECK_IN_BULLET_TEXT = 'Bullet around 2';

/** A check list holding a bulleted list holding a numbered one, and a bulleted list holding a check list holding a bulleted one. */
export const CHECK_NESTED_LISTS_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [
        {
            type: 'checkList',
            children: [
                {
                    type: 'checkItem',
                    checked: false,
                    children: [
                        { type: 'paragraph', children: [{ text: CHECK_AROUND_TEXT }] },
                        {
                            type: 'bulletList',
                            children: [
                                {
                                    type: 'listItem',
                                    children: [
                                        { type: 'paragraph', children: [{ text: 'Check around 2' }] },
                                        {
                                            type: 'numberedList',
                                            children: [
                                                {
                                                    type: 'listItem',
                                                    children: [
                                                        { type: 'paragraph', children: [{ text: 'Check around 3' }] },
                                                    ],
                                                },
                                            ],
                                        },
                                    ],
                                },
                            ],
                        },
                    ],
                },
            ],
        },
        {
            type: 'bulletList',
            children: [
                {
                    type: 'listItem',
                    children: [
                        { type: 'paragraph', children: [{ text: 'Bullet around 1' }] },
                        {
                            type: 'checkList',
                            children: [
                                {
                                    type: 'checkItem',
                                    checked: false,
                                    children: [
                                        { type: 'paragraph', children: [{ text: CHECK_IN_BULLET_TEXT }] },
                                        {
                                            type: 'bulletList',
                                            children: [
                                                {
                                                    type: 'listItem',
                                                    children: [
                                                        { type: 'paragraph', children: [{ text: 'Bullet around 3' }] },
                                                    ],
                                                },
                                            ],
                                        },
                                    ],
                                },
                            ],
                        },
                    ],
                },
            ],
        },
    ],
};

/** The bullet and numbered items inside the check list of `CHECK_NESTED_LISTS_DOCUMENT`, outermost first. */
export const LISTS_IN_CHECK_ITEMS = ['Check around 2', 'Check around 3'] as const;

/** The bullet items around and inside the check list of `CHECK_NESTED_LISTS_DOCUMENT`'s second list, outermost first. */
export const LISTS_AROUND_CHECK_ITEMS = ['Bullet around 1', 'Bullet around 3'] as const;

/** Three check lists, each in an item of the one before. */
export const NESTED_CHECK_LISTS_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [
        {
            type: 'checkList',
            children: [
                {
                    type: 'checkItem',
                    checked: false,
                    children: [
                        { type: 'paragraph', children: [{ text: 'todo' }] },
                        {
                            type: 'checkList',
                            children: [
                                {
                                    type: 'checkItem',
                                    checked: true,
                                    children: [
                                        { type: 'paragraph', children: [{ text: 'nested done' }] },
                                        {
                                            type: 'checkList',
                                            children: [
                                                {
                                                    type: 'checkItem',
                                                    checked: false,
                                                    children: [
                                                        { type: 'paragraph', children: [{ text: 'deep todo' }] },
                                                    ],
                                                },
                                            ],
                                        },
                                    ],
                                },
                            ],
                        },
                    ],
                },
            ],
        },
    ],
};

/** The item text at each depth of `NESTED_CHECK_LISTS_DOCUMENT`, outermost first. */
export const NESTED_CHECK_ITEMS = ['todo', 'nested done', 'deep todo'] as const;

/** An item's text in each direction: an item follows its own text, so a right-to-left one needs right-to-left text. */
export const GAP_ITEM_TEXT = { ltr: 'Gap item', rtl: 'פריט רווח' } as const;

const gapList = (text: string): RteBlock => ({
    type: 'bulletList',
    children: [{ type: 'listItem', children: [{ type: 'paragraph', children: [{ text }] }] }],
});

/** A bulleted list of one item per direction, for measuring the room between its marker and its text. */
export const GAP_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [gapList(GAP_ITEM_TEXT.ltr), gapList(GAP_ITEM_TEXT.rtl)],
};

export const INHERITED_COLOR = 'rgb(255, 255, 255)';

/** A dark section with its own text, which a document that inherits takes over. */
export const INHERITING_SECTION: CSSProperties = {
    color: INHERITED_COLOR,
    backgroundColor: 'rgb(20, 20, 20)',
    fontFamily: 'Georgia, serif',
    fontSize: '18px',
    fontWeight: 300,
    lineHeight: '2',
    letterSpacing: '1px',
};

/** What `INHERITING_SECTION` computes to on body text. */
export const INHERITED_BODY_COMPUTED = {
    color: INHERITED_COLOR,
    'font-family': 'Georgia, serif',
    'font-size': '18px',
    'font-weight': '300',
    'line-height': '36px',
    'letter-spacing': '1px',
};

/** Body text, a list, to-dos, a quote and the styles Fondue mutes. */
export const INHERITED_TEXT_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [
        { type: 'paragraph', children: [{ text: 'Body text' }] },
        {
            type: 'bulletList',
            children: [{ type: 'listItem', children: [{ type: 'paragraph', children: [{ text: 'Bullet item' }] }] }],
        },
        {
            type: 'checkList',
            children: [
                {
                    type: 'checkItem',
                    checked: false,
                    children: [{ type: 'paragraph', children: [{ text: 'Check item' }] }],
                },
                {
                    type: 'checkItem',
                    checked: true,
                    children: [{ type: 'paragraph', children: [{ text: 'Done item' }] }],
                },
                {
                    type: 'checkItem',
                    checked: true,
                    children: [{ type: 'textStyle', style: 'heading2', children: [{ text: 'Done heading' }] }],
                },
            ],
        },
        { type: 'quote', children: [{ text: 'A quote' }] },
        { type: 'textStyle', style: 'custom2', children: [{ text: 'Custom 2' }] },
        { type: 'textStyle', style: 'imageCaption', children: [{ text: 'Image caption' }] },
        { type: 'textStyle', style: 'heading1', children: [{ text: 'Heading 1' }] },
    ],
};

/** The texts of `INHERITED_TEXT_DOCUMENT` whose colour is checked. */
export const INHERITED_COLOR_TEXTS = [
    'Bullet item',
    'Check item',
    'Done item',
    'Done heading',
    'A quote',
    'Custom 2',
    'Image caption',
    'Heading 1',
] as const;

export const LABEL_TEXT = 'Label';

/** The one paragraph of a button's label. */
export const LABEL_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ text: LABEL_TEXT }] }],
};

/** Inline code, a code block and a table with a header and a body cell: what Fondue paints behind text. */
export const PAINTED_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [
        { type: 'paragraph', children: [{ text: 'Inline code', code: true }] },
        { type: 'codeBlock', children: [{ text: 'Code block' }] },
        {
            type: 'table',
            children: [
                {
                    type: 'tableRow',
                    children: [
                        {
                            type: 'tableHeader',
                            children: [{ type: 'paragraph', children: [{ text: 'Header cell' }] }],
                        },
                    ],
                },
                {
                    type: 'tableRow',
                    children: [
                        { type: 'tableCell', children: [{ type: 'paragraph', children: [{ text: 'Body cell' }] }] },
                    ],
                },
            ],
        },
    ],
};

export const PLACEHOLDER_TEXT = 'Write here';

/** One empty paragraph, where the editor shows its placeholder. */
export const EMPTY_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ text: '' }] }],
};

/** Every text style, then a ticked to-do holding a heading. */
export const LOOKS_AND_TICKED_HEADING_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [
        ...ALL_LOOKS_DOCUMENT.blocks,
        {
            type: 'checkList',
            children: [
                {
                    type: 'checkItem',
                    checked: true,
                    children: [{ type: 'textStyle', style: 'heading2', children: [{ text: 'Done heading' }] }],
                },
            ],
        },
    ],
};
