/* (c) Copyright Frontify Ltd., all rights reserved. */

import { expect, test } from '@playwright/experimental-ct-react';
import { type Locator, type Page } from '@playwright/test';

import { type RteDocument } from '../../../index';
import {
    type BulletLevelLook,
    type BulletListLook,
    type ButtonLook,
    type NumberedLevelLook,
    type NumberedListLook,
    type QuoteLook,
    type TextLinkLook,
    type TextLook,
    type TextStyleName,
} from '../../../plugins';

import { HostLooksPair } from './HostLooksPair';
import { HostNoHeadingsPair } from './HostNoHeadingsPair';
import { HostResetPair } from './HostResetPair';
import { HostStylingPair } from './HostStylingPair';
import { HostStylingSections } from './HostStylingSections';
import {
    BODY_QUOTE_LINK_DOCUMENT,
    BULLET_FIRST_ITEMS,
    BULLET_ITEMS,
    BUTTON_LINK_TEXT,
    BUTTON_LINKS_DOCUMENT,
    CHECK_AROUND_TEXT,
    CHECK_IN_BULLET_TEXT,
    CHECK_NESTED_LISTS_DOCUMENT,
    EMPTY_DOCUMENT,
    GAP_DOCUMENT,
    GAP_ITEM_TEXT,
    H1_COLOR_VARIABLE,
    HOST_ANCHOR_CSS,
    HOST_LINK_DECORATION_CSS,
    HOST_RESET_CSS,
    HOST_SCOPED_CSS,
    INHERITED_BODY_COMPUTED,
    INHERITED_COLOR,
    INHERITED_COLOR_TEXTS,
    INHERITED_TEXT_DOCUMENT,
    INHERITING_SECTION,
    LABEL_DOCUMENT,
    LABEL_TEXT,
    LAST_QUOTE_TEXT,
    LISTS_AROUND_CHECK_ITEMS,
    LISTS_IN_CHECK_ITEMS,
    LOOKS_AND_TICKED_HEADING_DOCUMENT,
    MIDDLE_QUOTE_TEXT,
    MIXED_LISTS_DOCUMENT,
    NESTED_CHECK_ITEMS,
    NESTED_CHECK_LISTS_DOCUMENT,
    NESTED_LISTS_DOCUMENT,
    NUMBERED_FIRST_ITEMS,
    NUMBERED_ITEMS,
    PAINTED_DOCUMENT,
    PLACEHOLDER_TEXT,
    PLAIN_LINK_TEXT,
    QUOTES_DOCUMENT,
    RTL_BUTTON_LINK_DOCUMENT,
    RTL_BUTTON_LINK_TEXT,
    RTL_LINK_DOCUMENT,
    RTL_LINK_TEXT,
    SECTION_A_H1_COLOR,
    SECTION_B_H1_COLOR,
    UNKNOWN_STYLE_DOCUMENT,
    WRAPPING_LINK_DOCUMENT,
    WRAPPING_LINK_TEXT,
} from './hostStylingValues';

// Hosts set the look of each text style with `textStylePlugin({ look })`. Without a
// value, or with one that resolves to nothing, Fondue's look stays, in the editor and the renderer alike.

const COMPUTED_PROPERTIES = [
    'font-family',
    'font-size',
    'font-weight',
    'font-style',
    'line-height',
    'letter-spacing',
    'text-transform',
    'text-decoration-line',
    'margin-top',
    'margin-bottom',
    'color',
] as const;

type ComputedLook = Record<(typeof COMPUTED_PROPERTIES)[number], string>;

/** The block of a style, as both surfaces draw it: headings by tag, the others by their `data-text-style`. */
const BLOCK_SELECTORS: Record<TextStyleName, string> = {
    heading1: 'h1',
    heading2: 'h2',
    heading3: 'h3',
    heading4: 'h4',
    custom1: 'p[data-text-style=custom1]',
    custom2: 'p[data-text-style=custom2]',
    custom3: 'p[data-text-style=custom3]',
    imageTitle: 'p[data-text-style=imageTitle]',
    imageCaption: 'p[data-text-style=imageCaption]',
};

// `Object.keys` widens to string; the keys are the record's `TextStyleName`s.
const STYLE_NAMES = Object.keys(BLOCK_SELECTORS) as TextStyleName[];

const PX_VALUE = /^(-?\d+(?:\.\d+)?)px$/;

/** A px length to one decimal, any other value as it is. WebKit writes 31.200001px where Chromium writes 31.2px. */
const roundedPx = (value: string): string => {
    const match = PX_VALUE.exec(value);
    if (match === null) {
        return value;
    }
    return `${Math.round(Number(match[1]) * 10) / 10}px`;
};

const computedLookOf = async (element: Locator): Promise<ComputedLook> => {
    const look = await element.evaluate((node, properties) => {
        const style = getComputedStyle(node);
        const values: Record<string, string> = {};
        for (const property of properties) {
            values[property] = style.getPropertyValue(property);
        }
        // Filled from COMPUTED_PROPERTIES just above, one key each.
        return values as ComputedLook;
    }, COMPUTED_PROPERTIES);
    return { ...look, 'line-height': roundedPx(look['line-height']) };
};

/** Stands for the document root's own font family, which each browser writes its own way. */
const DOCUMENT_FONT_FAMILY = 'the document root font family';

const computedLooksIn = async (surface: Locator): Promise<Record<TextStyleName, ComputedLook>> => {
    // The first heading's parent is the element the document is drawn in, in the editor and the renderer alike.
    const documentLook = await computedLookOf(surface.locator(BLOCK_SELECTORS.heading1).locator('xpath=..'));
    const looks: Partial<Record<TextStyleName, ComputedLook>> = {};
    for (const name of STYLE_NAMES) {
        const look = await computedLookOf(surface.locator(BLOCK_SELECTORS[name]));
        if (look['font-family'] === documentLook['font-family']) {
            look['font-family'] = DOCUMENT_FONT_FAMILY;
        }
        looks[name] = look;
    }
    // Filled for every name in STYLE_NAMES just above.
    return looks as Record<TextStyleName, ComputedLook>;
};

// Fondue's looks as drawn before looks existed, measured with the default theme in Chromium and WebKit.
const PLAIN: ComputedLook = {
    'font-family': DOCUMENT_FONT_FAMILY,
    'font-size': '14px',
    'font-weight': '400',
    'font-style': 'normal',
    'line-height': '22.4px',
    'letter-spacing': 'normal',
    'text-transform': 'none',
    'text-decoration-line': 'none',
    'margin-top': '0px',
    'margin-bottom': '0px',
    color: 'rgb(17, 17, 16)',
};

/** The document's gap below every block but the last. */
const BLOCK_GAP = '8px';
/** The document's gap above every heading but the first. */
const HEADING_GAP = '16px';
const MUTED_COLOR = 'rgb(87, 87, 83)';

// In document order, so the first heading has no gap above it and the image caption, last, none below it.
const FONDUE_LOOKS: Record<TextStyleName, ComputedLook> = {
    heading1: {
        ...PLAIN,
        'font-size': '24px',
        'font-weight': '700',
        'line-height': '31.2px',
        'margin-bottom': BLOCK_GAP,
    },
    heading2: {
        ...PLAIN,
        'font-size': '20px',
        'font-weight': '700',
        'line-height': '26px',
        'margin-top': HEADING_GAP,
        'margin-bottom': BLOCK_GAP,
    },
    heading3: {
        ...PLAIN,
        'font-size': '16px',
        'font-weight': '500',
        'line-height': '20.8px',
        'margin-top': HEADING_GAP,
        'margin-bottom': BLOCK_GAP,
    },
    heading4: {
        ...PLAIN,
        'font-size': '14px',
        'font-weight': '500',
        'line-height': '18.2px',
        'margin-top': HEADING_GAP,
        'margin-bottom': BLOCK_GAP,
    },
    custom1: { ...PLAIN, 'font-weight': '500', 'letter-spacing': '0.28px', 'margin-bottom': BLOCK_GAP },
    custom2: { ...PLAIN, 'font-style': 'italic', color: MUTED_COLOR, 'margin-bottom': BLOCK_GAP },
    custom3: {
        ...PLAIN,
        'font-size': '13px',
        'line-height': '20.8px',
        'letter-spacing': '0.88px',
        'text-transform': 'uppercase',
        'margin-bottom': BLOCK_GAP,
    },
    imageTitle: { ...PLAIN, 'font-weight': '700', 'margin-bottom': BLOCK_GAP },
    imageCaption: { ...PLAIN, 'font-size': '12px', 'line-height': '19.2px', color: MUTED_COLOR },
};

const HOST_LOOK: TextLook = {
    fontFamily: 'Georgia, serif',
    fontSize: '40px',
    fontWeight: '300',
    fontStyle: 'italic',
    lineHeight: '1.5',
    letterSpacing: '2px',
    textTransform: 'uppercase',
    textDecoration: 'underline',
    marginTop: '10px',
    marginBottom: '20px',
    color: 'rgb(1, 2, 3)',
};

const HOST_COMPUTED_LOOK: ComputedLook = {
    'font-family': 'Georgia, serif',
    'font-size': '40px',
    'font-weight': '300',
    'font-style': 'italic',
    'line-height': '60px',
    'letter-spacing': '2px',
    'text-transform': 'uppercase',
    'text-decoration-line': 'underline',
    'margin-top': '10px',
    'margin-bottom': '20px',
    color: 'rgb(1, 2, 3)',
};

/** Margins for a heading that is neither first nor last, where the document would otherwise set its gaps. */
const HOST_MARGINS = { marginTop: '40px', marginBottom: '30px' } satisfies TextLook;

const UNSET_VARIABLE = 'var(--unset-guideline)';

const UNSET_LOOK: TextLook = {
    fontFamily: UNSET_VARIABLE,
    fontSize: UNSET_VARIABLE,
    fontWeight: UNSET_VARIABLE,
    fontStyle: UNSET_VARIABLE,
    lineHeight: UNSET_VARIABLE,
    letterSpacing: UNSET_VARIABLE,
    textTransform: UNSET_VARIABLE,
    textDecoration: UNSET_VARIABLE,
    marginTop: UNSET_VARIABLE,
    marginBottom: UNSET_VARIABLE,
    color: UNSET_VARIABLE,
};

test.describe('host styling of text styles', () => {
    test('keeps Fondue looks when the host sets no looks, in the renderer and the editor', async ({ mount }) => {
        const component = await mount(<HostStylingPair />);

        expect(await computedLooksIn(component.getByTestId('renderer'))).toEqual(FONDUE_LOOKS);
        expect(await computedLooksIn(component.getByTestId('editor'))).toEqual(FONDUE_LOOKS);
    });

    test('applies the host look to its own text style alone, the same in the renderer and the editor', async ({
        mount,
    }) => {
        const component = await mount(<HostStylingPair look={{ heading1: HOST_LOOK, custom1: HOST_LOOK }} />);
        const expected = { ...FONDUE_LOOKS, heading1: HOST_COMPUTED_LOOK, custom1: HOST_COMPUTED_LOOK };

        const rendered = await computedLooksIn(component.getByTestId('renderer'));
        const edited = await computedLooksIn(component.getByTestId('editor'));

        expect(rendered).toEqual(expected);
        expect(edited).toEqual(expected);
    });

    test('applies host margins as given between blocks, and keeps the first heading flush', async ({ mount }) => {
        const component = await mount(<HostStylingPair look={{ heading2: HOST_MARGINS }} />);
        const expected = {
            ...FONDUE_LOOKS,
            heading2: {
                ...FONDUE_LOOKS.heading2,
                'margin-top': HOST_MARGINS.marginTop,
                'margin-bottom': HOST_MARGINS.marginBottom,
            },
        };

        expect(await computedLooksIn(component.getByTestId('renderer'))).toEqual(expected);
        expect(await computedLooksIn(component.getByTestId('editor'))).toEqual(expected);
    });

    test('spaces a style it does not know like body text, in the renderer and the editor', async ({ mount }) => {
        const component = await mount(<HostStylingPair value={UNKNOWN_STYLE_DOCUMENT} />);

        for (const surface of ['renderer', 'editor']) {
            const unknown = component.getByTestId(surface).locator('p').first();

            await expect(unknown).toHaveCSS('margin-top', '0px');
            await expect(unknown).toHaveCSS('margin-bottom', BLOCK_GAP);
        }
    });

    test('keeps Fondue looks for a value that resolves to an unset guideline variable', async ({ mount }) => {
        const component = await mount(<HostStylingPair look={{ heading1: UNSET_LOOK, imageTitle: UNSET_LOOK }} />);

        expect(await computedLooksIn(component.getByTestId('renderer'))).toEqual(FONDUE_LOOKS);
        expect(await computedLooksIn(component.getByTestId('editor'))).toEqual(FONDUE_LOOKS);
    });

    test('reads a guideline variable where the editor stands, so sections can differ', async ({ mount }) => {
        const component = await mount(
            <HostStylingSections look={{ heading1: { color: `var(${H1_COLOR_VARIABLE})` } }} />,
        );

        await expect(component.getByTestId('section-a').locator('h1')).toHaveCSS('color', SECTION_A_H1_COLOR);
        await expect(component.getByTestId('section-b').locator('h1')).toHaveCSS('color', SECTION_B_H1_COLOR);
    });

    test('previews a text style in the dropdown with Fondue look, not the host one', async ({ mount, page }) => {
        const component = await mount(<HostStylingPair look={{ heading1: HOST_LOOK }} />);

        await component.getByTestId('editor').getByRole('combobox', { name: 'Text style' }).click();
        const preview = page.getByRole('option', { name: 'Heading 1' }).getByText('Heading 1', { exact: true });
        const look = await computedLookOf(preview);

        expect(look['font-size']).toBe(FONDUE_LOOKS.heading1['font-size']);
        expect(look['margin-top']).toBe('0px');
        expect(look['margin-bottom']).toBe('0px');
    });
});

// Body text and block quotes take a look through `textStylePlugin({ look })`, links through `linkPlugin({ look: { text } })`; the renderer gets the same through `textStyleContent` and `linkContent`.

type LookedBlock = 'body' | 'bullet' | 'check' | 'quote' | 'link' | 'custom1' | 'heading1';

/** The text each block of the fixture document holds, which is how both surfaces are searched. */
const LOOKED_TEXTS: Record<LookedBlock, string> = {
    body: 'Body text',
    bullet: 'Bullet item',
    check: 'Check item',
    quote: 'A quote',
    link: 'A link',
    custom1: 'Custom 1',
    heading1: 'Heading 1',
};

// `Object.keys` widens to string; the keys are the record's `LookedBlock`s.
const LOOKED_BLOCKS = Object.keys(LOOKED_TEXTS) as LookedBlock[];

const SURFACES = ['renderer', 'editor'] as const;

/** The checked item in the fixture document, which a check list greys out and strikes through. */
const DONE_ITEM = 'Done item';

const SECONDARY_TEXT_COLOR = 'rgb(103, 103, 99)';

/** A link is found by its role, because its text sits in a nested element whose decoration is not the link's. */
const blockIn = (surface: Locator, block: LookedBlock): Locator => {
    if (block === 'link') {
        return surface.getByRole('link', { name: LOOKED_TEXTS.link, exact: true });
    }
    return surface.getByText(LOOKED_TEXTS[block], { exact: true });
};

const looksOfBlocksIn = async (surface: Locator): Promise<Record<LookedBlock, ComputedLook>> => {
    // The heading is one of the document root's children, so its parent is the root.
    const documentLook = await computedLookOf(blockIn(surface, 'heading1').locator('..'));
    const looks: Partial<Record<LookedBlock, ComputedLook>> = {};
    for (const block of LOOKED_BLOCKS) {
        const look = await computedLookOf(blockIn(surface, block));
        if (look['font-family'] === documentLook['font-family']) {
            look['font-family'] = DOCUMENT_FONT_FAMILY;
        }
        looks[block] = look;
    }
    // Filled for every block in LOOKED_BLOCKS just above.
    return looks as Record<LookedBlock, ComputedLook>;
};

// Measured with the default theme before quotes and links could take a look, in Chromium and WebKit.
const QUOTE_LOOK: ComputedLook = { ...PLAIN, 'margin-bottom': BLOCK_GAP, color: MUTED_COLOR };
const LINK_LOOK: ComputedLook = { ...PLAIN, 'text-decoration-line': 'underline', color: 'rgb(182, 10, 227)' };

// In document order: list items sit tight, and the heading, last but not first, has a gap above and none below.
const BASELINE_LOOKS: Record<LookedBlock, ComputedLook> = {
    body: { ...PLAIN, 'margin-bottom': BLOCK_GAP },
    bullet: PLAIN,
    check: PLAIN,
    quote: QUOTE_LOOK,
    link: LINK_LOOK,
    custom1: FONDUE_LOOKS.custom1,
    heading1: { ...FONDUE_LOOKS.heading1, 'margin-top': HEADING_GAP, 'margin-bottom': '0px' },
};

const QUOTE_BAR = 'solid rgb(17, 17, 16)';

const QUOTE_BOX = { 'margin-left': '0px', 'padding-left': '12px', 'border-left': `2px ${QUOTE_BAR}` };

type QuoteBox = typeof QUOTE_BOX;

/** What a quote draws when its look turns the bar and the space before the text off: the bar keeps its style and colour, at no width. */
const QUOTE_BOX_WITHOUT_BAR: QuoteBox = {
    ...QUOTE_BOX,
    'padding-left': '0px',
    'border-left': `0px ${QUOTE_BAR}`,
};

/** What a quote draws under `QUOTE_WITH_OWN_BAR`: the bar at its width, the space at its own size. */
const QUOTE_BOX_WITH_OWN_BAR: QuoteBox = {
    ...QUOTE_BOX,
    'padding-left': '9px',
    'border-left': `5px ${QUOTE_BAR}`,
};

const expectQuoteBox = async (quote: Locator, box: QuoteBox): Promise<void> => {
    for (const [property, value] of Object.entries(box)) {
        await expect(quote).toHaveCSS(property, value);
    }
};
const LINK_UNDERLINE_OFFSET = '2px';
const COLOURED_RUN = 'span[style*=color]';
const COLOURED_RUN_COLOR = 'rgb(255, 0, 0)';

/** A link's look has no vertical margins, and this one sets no decoration, so the host look leaves those as Fondue draws them. */
const HOST_LINK_LOOK: TextLinkLook = {
    fontFamily: HOST_LOOK.fontFamily,
    fontSize: HOST_LOOK.fontSize,
    fontWeight: HOST_LOOK.fontWeight,
    fontStyle: HOST_LOOK.fontStyle,
    lineHeight: HOST_LOOK.lineHeight,
    letterSpacing: HOST_LOOK.letterSpacing,
    textTransform: HOST_LOOK.textTransform,
    color: HOST_LOOK.color,
};

/** The box a host draws around a text link's text, which the link look leaves out until a host sets it. */
const HOST_LINK_BOX_LOOK: TextLinkLook = {
    paddingTop: '2px',
    paddingBottom: '4px',
    paddingInlineStart: '8px',
    paddingInlineEnd: '6px',
    backgroundColor: 'rgb(255, 240, 0)',
    borderColor: 'rgb(0, 0, 100)',
    borderWidth: '2px',
    borderStyle: 'dashed',
    borderRadius: '7px',
};

const HOST_LINK_BOX_COMPUTED: Record<string, string> = {
    'padding-top': '2px',
    'padding-right': '6px',
    'padding-bottom': '4px',
    'padding-left': '8px',
    'background-color': 'rgb(255, 240, 0)',
    'border-top-color': 'rgb(0, 0, 100)',
    'border-top-width': '2px',
    'border-top-style': 'dashed',
    'border-top-left-radius': '7px',
    'text-decoration-line': 'underline',
};

/** The parts of the host's text link box that a button link must not take. */
const HOST_LINK_BOX_PROPERTIES = [
    'background-color',
    'border-top-left-radius',
    'border-top-style',
    'padding-top',
    'padding-right',
    'padding-bottom',
    'padding-left',
] as const;

/** What a text link draws where the host sets no box: nothing around the text. */
const FONDUE_LINK_BOX_COMPUTED: Record<string, string> = {
    'padding-top': '0px',
    'padding-right': '0px',
    'padding-bottom': '0px',
    'padding-left': '0px',
    'background-color': 'rgba(0, 0, 0, 0)',
    'border-top-style': 'none',
    'border-top-width': '0px',
    'border-top-left-radius': '0px',
};

/** What a text link draws under `HOST_ANCHOR_CSS` where the host's look sets no box: the host rule's box. */
const HOST_ANCHOR_COMPUTED: Record<string, string> = {
    'padding-top': '5px',
    'padding-right': '5px',
    'padding-bottom': '5px',
    'padding-left': '5px',
    'background-color': 'rgb(0, 200, 0)',
    'border-top-style': 'solid',
    'border-top-width': '3px',
    'border-top-color': 'rgb(200, 0, 0)',
    'border-top-left-radius': '9px',
};

/** The margin `HOST_ANCHOR_CSS` gives a link. */
const HOST_ANCHOR_MARGIN = '7px';

/** The left and right edge of a box or a line of text, in viewport pixels. */
type HorizontalSpan = { left: number; right: number };

type LinkSpans = { text: HorizontalSpan[]; box: HorizontalSpan[] };

/** The lines of text a link holds and the fragments of its box, one per line, each top line first. */
const lineSpansOf = (link: Locator): Promise<LinkSpans> =>
    link.evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);

        const textLines = new Map<number, HorizontalSpan>();
        for (const rect of range.getClientRects()) {
            if (rect.width === 0) {
                continue;
            }

            const top = Math.round(rect.top);
            const line = textLines.get(top);
            if (line === undefined) {
                textLines.set(top, { left: rect.left, right: rect.right });
                continue;
            }

            line.left = Math.min(line.left, rect.left);
            line.right = Math.max(line.right, rect.right);
        }

        const text = [...textLines.entries()].sort(([topA], [topB]) => topA - topB).map(([, line]) => line);
        const box = [...element.getClientRects()]
            .sort((a, b) => a.top - b.top)
            .map((fragment) => ({ left: fragment.left, right: fragment.right }));

        return { text, box };
    });

const INSET_TOLERANCE_PX = 1;

/** A host that sets only the border style, leaving the width and the colour to Fondue's fallbacks. */
const HOST_LINK_BORDER_STYLE_ONLY_LOOK: TextLinkLook = { borderStyle: 'solid' };

const HOST_LINK_COMPUTED_LOOK: ComputedLook = {
    ...HOST_COMPUTED_LOOK,
    'text-decoration-line': 'underline',
    'margin-top': '0px',
    'margin-bottom': '0px',
};

/** Margins for a quote, which the document must not trim when the quote is last. */
const QUOTE_MARGINS = { marginTop: '24px', marginBottom: '12px' } satisfies TextLook;

/** A quote look that turns off the bar and the space before the text, as legacy quotes drew. */
const QUOTE_WITHOUT_BAR = { borderInlineStartWidth: '0', paddingInlineStart: '0' } satisfies QuoteLook;

/** A quote look with a bar and a space of their own, each a value no other field and no fallback uses. */
const QUOTE_WITH_OWN_BAR = { borderInlineStartWidth: '5px', paddingInlineStart: '9px' } satisfies QuoteLook;

const UNSET_LINK_LOOK: TextLinkLook = {
    fontFamily: UNSET_VARIABLE,
    fontSize: UNSET_VARIABLE,
    fontWeight: UNSET_VARIABLE,
    fontStyle: UNSET_VARIABLE,
    lineHeight: UNSET_VARIABLE,
    letterSpacing: UNSET_VARIABLE,
    textTransform: UNSET_VARIABLE,
    color: UNSET_VARIABLE,
};

test.describe('host styling of body text, quotes and links', () => {
    test('keeps Fondue looks when the host sets none, in the renderer and the editor', async ({ mount }) => {
        const component = await mount(<HostLooksPair />);

        for (const surface of SURFACES) {
            const section = component.getByTestId(surface);
            expect(await looksOfBlocksIn(section)).toEqual(BASELINE_LOOKS);
            await expectQuoteBox(section.locator('blockquote'), QUOTE_BOX);
            await expect(section.getByRole('link', { name: LOOKED_TEXTS.link, exact: true })).toHaveCSS(
                'text-underline-offset',
                LINK_UNDERLINE_OFFSET,
            );
        }
    });

    test('applies the body look to plain paragraphs, in list items too, and not to text styles', async ({ mount }) => {
        const component = await mount(<HostLooksPair body={HOST_LOOK} />);

        for (const surface of SURFACES) {
            // The link sits in a paragraph and inherits its look, so it is not part of the comparison.
            expect(await looksOfBlocksIn(component.getByTestId(surface))).toMatchObject({
                body: HOST_COMPUTED_LOOK,
                bullet: HOST_COMPUTED_LOOK,
                check: HOST_COMPUTED_LOOK,
                quote: BASELINE_LOOKS.quote,
                custom1: BASELINE_LOOKS.custom1,
                heading1: BASELINE_LOOKS.heading1,
            });
        }
    });

    test('applies the body look on a surface without headings, which shows no text style picker', async ({ mount }) => {
        const component = await mount(<HostNoHeadingsPair body={HOST_LOOK} />);
        await expect(component.getByTestId('editor').getByRole('combobox', { name: 'Text style' })).toHaveCount(0);

        for (const surface of SURFACES) {
            const section = component.getByTestId(surface);
            for (const block of ['body', 'bullet', 'check'] as const) {
                expect(await computedLookOf(blockIn(section, block))).toEqual(HOST_COMPUTED_LOOK);
            }
        }
    });

    test('keeps a checked item grey and struck through under a body look', async ({ mount }) => {
        const component = await mount(<HostLooksPair body={HOST_LOOK} />);

        for (const surface of SURFACES) {
            const done = component.getByTestId(surface).getByText(DONE_ITEM, { exact: true });
            await expect(done).toHaveCSS('color', SECONDARY_TEXT_COLOR);
            await expect(done).toHaveCSS('text-decoration-line', 'line-through');
        }
    });

    test('applies the quote look to the quote alone, keeping its padding and border', async ({ mount }) => {
        const component = await mount(<HostLooksPair quote={HOST_LOOK} />);
        const expected = { ...BASELINE_LOOKS, quote: HOST_COMPUTED_LOOK };

        for (const surface of SURFACES) {
            const section = component.getByTestId(surface);
            expect(await looksOfBlocksIn(section)).toEqual(expected);
            await expectQuoteBox(section.locator('blockquote'), QUOTE_BOX);
        }
    });

    test('draws no bar and no indent on a quote whose look sets both to 0, in the renderer and the editor', async ({
        mount,
    }) => {
        const component = await mount(<HostLooksPair quote={QUOTE_WITHOUT_BAR} />);

        for (const surface of SURFACES) {
            await expectQuoteBox(component.getByTestId(surface).locator('blockquote'), QUOTE_BOX_WITHOUT_BAR);
        }
    });

    test('draws the bar width and the space a quote look sets, each from its own field, in the renderer and the editor', async ({
        mount,
    }) => {
        const component = await mount(<HostLooksPair quote={QUOTE_WITH_OWN_BAR} />);

        for (const surface of SURFACES) {
            await expectQuoteBox(component.getByTestId(surface).locator('blockquote'), QUOTE_BOX_WITH_OWN_BAR);
        }
    });

    test('applies quote margins as given, also on the last block, and trims only the gap', async ({ mount }) => {
        const plain = await mount(<HostLooksPair value={QUOTES_DOCUMENT} />);

        for (const surface of SURFACES) {
            const section = plain.getByTestId(surface);
            await expect(section.getByText(MIDDLE_QUOTE_TEXT, { exact: true })).toHaveCSS('margin-bottom', BLOCK_GAP);
            await expect(section.getByText(LAST_QUOTE_TEXT, { exact: true })).toHaveCSS('margin-bottom', '0px');
        }
        await plain.unmount();

        const styled = await mount(<HostLooksPair value={QUOTES_DOCUMENT} quote={QUOTE_MARGINS} />);

        for (const surface of SURFACES) {
            for (const text of [MIDDLE_QUOTE_TEXT, LAST_QUOTE_TEXT]) {
                const quote = styled.getByTestId(surface).getByText(text, { exact: true });
                await expect(quote).toHaveCSS('margin-top', QUOTE_MARGINS.marginTop);
                await expect(quote).toHaveCSS('margin-bottom', QUOTE_MARGINS.marginBottom);
            }
        }
    });

    test('applies the link look and keeps the underline, also under a run with its own colour', async ({ mount }) => {
        const component = await mount(<HostLooksPair link={HOST_LINK_LOOK} />);

        for (const surface of SURFACES) {
            const section = component.getByTestId(surface);
            const link = section.getByRole('link', { name: LOOKED_TEXTS.link, exact: true });
            const colouredRun = section.locator(COLOURED_RUN);

            expect(await computedLookOf(link)).toEqual(HOST_LINK_COMPUTED_LOOK);
            await expect(link).toHaveCSS('text-underline-offset', LINK_UNDERLINE_OFFSET);
            await expect(colouredRun).toHaveCSS('text-decoration-line', 'underline');
            await expect(colouredRun).toHaveCSS('color', COLOURED_RUN_COLOR);
            await expect(colouredRun).toHaveCSS('text-underline-offset', LINK_UNDERLINE_OFFSET);
        }
    });

    test('draws no underline on a text link, or on a run with its own colour, when the look sets textDecoration none', async ({
        mount,
    }) => {
        const component = await mount(<HostLooksPair link={{ textDecoration: 'none' }} />);

        for (const surface of SURFACES) {
            const section = component.getByTestId(surface);
            const link = section.getByRole('link', { name: LOOKED_TEXTS.link, exact: true });
            const colouredRun = section.locator(COLOURED_RUN);

            await expect(link).toHaveCSS('text-decoration-line', 'none');
            await expect(colouredRun).toHaveCSS('text-decoration-line', 'none');
        }
    });

    test("lets a host rule for anchors remove a link's underline when the look sets no decoration", async ({
        mount,
    }) => {
        const component = await mount(<HostResetPair hostCss={HOST_LINK_DECORATION_CSS} />);

        for (const surface of SURFACES) {
            const link = component.getByTestId(surface).getByRole('link', { name: LOOKED_TEXTS.link, exact: true });

            await expect(link).toHaveCSS('text-decoration-line', 'none');
        }
    });

    test('underlines a text link when the host sets no text look', async ({ mount }) => {
        const component = await mount(<HostLooksPair />);

        for (const surface of SURFACES) {
            const link = component.getByTestId(surface).getByRole('link', { name: LOOKED_TEXTS.link, exact: true });

            await expect(link).toHaveCSS('text-decoration-line', 'underline');
        }
    });

    test('draws the box the host sets around a text link and keeps the underline', async ({ mount }) => {
        const component = await mount(<HostLooksPair link={HOST_LINK_BOX_LOOK} />);

        for (const surface of SURFACES) {
            const link = component.getByTestId(surface).getByRole('link', { name: LOOKED_TEXTS.link, exact: true });

            for (const [property, value] of Object.entries(HOST_LINK_BOX_COMPUTED)) {
                await expect(link).toHaveCSS(property, value);
            }
        }
    });

    test('draws the text link box on each line of a link that wraps', async ({ mount }) => {
        const component = await mount(<HostLooksPair link={HOST_LINK_BOX_LOOK} value={WRAPPING_LINK_DOCUMENT} />);
        const borderWidth = Number.parseFloat(HOST_LINK_BOX_LOOK.borderWidth ?? '');
        const leftInset = Number.parseFloat(HOST_LINK_BOX_LOOK.paddingInlineStart ?? '') + borderWidth;
        const rightInset = Number.parseFloat(HOST_LINK_BOX_LOOK.paddingInlineEnd ?? '') + borderWidth;

        for (const surface of SURFACES) {
            const link = component.getByTestId(surface).getByRole('link', { name: WRAPPING_LINK_TEXT, exact: true });
            const { text, box } = await lineSpansOf(link);

            expect(box.length).toBeGreaterThanOrEqual(2);
            expect(text).toHaveLength(box.length);
            for (const [index, fragment] of box.entries()) {
                const line = text[index];
                if (line === undefined) {
                    throw new Error(`The link has no line of text for box fragment ${index}`);
                }

                expect(Math.abs(line.left - fragment.left - leftInset)).toBeLessThanOrEqual(INSET_TOLERANCE_PX);
                expect(Math.abs(fragment.right - line.right - rightInset)).toBeLessThanOrEqual(INSET_TOLERANCE_PX);
            }
        }
    });

    test('draws no box around a text link where the host sets none', async ({ mount }) => {
        const component = await mount(<HostLooksPair />);

        for (const surface of SURFACES) {
            const link = component.getByTestId(surface).getByRole('link', { name: LOOKED_TEXTS.link, exact: true });

            for (const [property, value] of Object.entries(FONDUE_LINK_BOX_COMPUTED)) {
                await expect(link).toHaveCSS(property, value);
            }
        }
    });

    test('draws a 1px border in the link colour where the host sets only a border style', async ({ mount }) => {
        const component = await mount(<HostLooksPair link={HOST_LINK_BORDER_STYLE_ONLY_LOOK} />);

        for (const surface of SURFACES) {
            const link = component.getByTestId(surface).getByRole('link', { name: LOOKED_TEXTS.link, exact: true });
            const linkColor = await link.evaluate((element) => getComputedStyle(element).color);

            await expect(link).toHaveCSS('border-top-style', 'solid');
            await expect(link).toHaveCSS('border-top-width', '1px');
            await expect(link).toHaveCSS('border-top-color', linkColor);
        }
    });

    test('keeps Fondue looks for values that resolve to an unset guideline variable', async ({ mount }) => {
        const component = await mount(<HostLooksPair body={UNSET_LOOK} quote={UNSET_LOOK} link={UNSET_LINK_LOOK} />);

        for (const surface of SURFACES) {
            expect(await looksOfBlocksIn(component.getByTestId(surface))).toEqual(BASELINE_LOOKS);
        }
    });
});

// A stored button link takes its look from `linkPlugin({ look: { button } })`; rendering needs no offered appearances.

const HOST_BUTTON_LOOK: ButtonLook = {
    fontWeight: '700',
    textDecoration: 'underline',
    color: 'rgb(255, 255, 255)',
    paddingTop: '6px',
    paddingRight: '20px',
    paddingBottom: '6px',
    paddingLeft: '20px',
    marginTop: '10px',
    marginBottom: '14px',
    backgroundColor: 'rgb(0, 0, 200)',
    borderColor: 'rgb(0, 0, 100)',
    borderWidth: '2px',
    borderRadius: '8px',
    hover: { backgroundColor: 'rgb(0, 0, 100)', color: 'rgb(250, 250, 0)' },
};

const HOST_BUTTON_COMPUTED: Record<string, string> = {
    'font-weight': '700',
    'text-decoration-line': 'underline',
    color: 'rgb(255, 255, 255)',
    'padding-top': '6px',
    'padding-right': '20px',
    'padding-bottom': '6px',
    'padding-left': '20px',
    'margin-top': '10px',
    'margin-bottom': '14px',
    'background-color': 'rgb(0, 0, 200)',
    'border-top-color': 'rgb(0, 0, 100)',
    'border-top-width': '2px',
    'border-top-style': 'solid',
    'border-top-left-radius': '8px',
};

/** What a button link looks like where the host sets nothing: no underline, an edge, and the shape of a button. */
const FONDUE_BUTTON_COMPUTED: Record<string, string> = {
    'text-decoration-line': 'none',
    'border-top-style': 'solid',
    'border-top-width': '1px',
    'border-top-color': 'rgba(0, 0, 0, 0)',
    'margin-top': '0px',
    'margin-bottom': '0px',
    display: 'inline-block',
};

test.describe('host styling of button links', () => {
    test('keeps the edge of a button link and of a boxed text link when forced colours replace the colours', async ({
        mount,
        page,
    }) => {
        await page.emulateMedia({ forcedColors: 'active' });
        const component = await mount(
            <HostLooksPair
                value={BUTTON_LINKS_DOCUMENT}
                link={HOST_LINK_BOX_LOOK}
                buttons={{ primary: HOST_BUTTON_LOOK }}
            />,
        );

        expect(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)).toBe(true);

        for (const surface of SURFACES) {
            const section = component.getByTestId(surface);
            const button = section.getByRole('link', { name: BUTTON_LINK_TEXT, exact: true });
            const textLink = section.getByRole('link', { name: PLAIN_LINK_TEXT, exact: true });

            await expect(button).toHaveCSS('border-top-style', 'solid');
            await expect(button).not.toHaveCSS('border-top-width', '0px');
            await expect(textLink).toHaveCSS('text-decoration-line', 'underline');
            await expect(textLink).toHaveCSS('border-top-style', 'dashed');
            await expect(textLink).not.toHaveCSS('border-top-width', '0px');
        }
    });

    test("keeps Fondue's button look when the host gives text links a box", async ({ mount }) => {
        const component = await mount(<HostLooksPair value={BUTTON_LINKS_DOCUMENT} link={HOST_LINK_BOX_LOOK} />);

        for (const surface of SURFACES) {
            const button = component.getByTestId(surface).getByRole('link', { name: BUTTON_LINK_TEXT, exact: true });

            for (const [property, value] of Object.entries(FONDUE_BUTTON_COMPUTED)) {
                await expect(button).toHaveCSS(property, value);
            }

            for (const property of HOST_LINK_BOX_PROPERTIES) {
                const hostValue = HOST_LINK_BOX_COMPUTED[property];
                if (hostValue === undefined) {
                    throw new Error(`HOST_LINK_BOX_COMPUTED has no value for ${property}`);
                }

                await expect(button).not.toHaveCSS(property, hostValue);
            }
        }
    });

    test('draws a button link without an underline and keeps a plain link underlined', async ({ mount }) => {
        const component = await mount(<HostLooksPair value={BUTTON_LINKS_DOCUMENT} />);

        for (const surface of SURFACES) {
            const section = component.getByTestId(surface);
            const button = section.getByRole('link', { name: BUTTON_LINK_TEXT, exact: true });

            for (const [property, value] of Object.entries(FONDUE_BUTTON_COMPUTED)) {
                await expect(button).toHaveCSS(property, value);
            }

            await expect(section.getByRole('link', { name: PLAIN_LINK_TEXT, exact: true })).toHaveCSS(
                'text-decoration-line',
                'underline',
            );
        }
    });

    test('applies the host button look, the same in the renderer and the editor, and its hover look', async ({
        mount,
    }) => {
        const component = await mount(
            <HostLooksPair value={BUTTON_LINKS_DOCUMENT} buttons={{ primary: HOST_BUTTON_LOOK }} />,
        );

        for (const surface of SURFACES) {
            const button = component.getByTestId(surface).getByRole('link', { name: BUTTON_LINK_TEXT, exact: true });

            for (const [property, value] of Object.entries(HOST_BUTTON_COMPUTED)) {
                await expect(button).toHaveCSS(property, value);
            }

            await button.hover();

            await expect(button).toHaveCSS('background-color', 'rgb(0, 0, 100)');
            await expect(button).toHaveCSS('color', 'rgb(250, 250, 0)');
        }
    });
});

test.describe('the document next to a host page stylesheet', () => {
    test('keeps the gap between blocks under a host reset of margins', async ({ mount }) => {
        const component = await mount(<HostResetPair hostCss={HOST_RESET_CSS} />);

        for (const surface of SURFACES) {
            const section = component.getByTestId(surface);
            await expect(blockIn(section, 'body')).toHaveCSS('margin-bottom', BLOCK_GAP);
            await expect(blockIn(section, 'quote')).toHaveCSS('margin-bottom', BLOCK_GAP);
        }
    });

    test('keeps the gap below a paragraph under a host rule scoped to a class', async ({ mount }) => {
        const component = await mount(<HostResetPair hostCss={HOST_SCOPED_CSS} />);

        for (const surface of SURFACES) {
            await expect(blockIn(component.getByTestId(surface), 'body')).toHaveCSS('margin-bottom', BLOCK_GAP);
        }
    });

    test('applies the host look of body text over a host rule scoped to a class', async ({ mount }) => {
        const component = await mount(<HostResetPair hostCss={HOST_SCOPED_CSS} body={HOST_LOOK} />);

        for (const surface of SURFACES) {
            const body = blockIn(component.getByTestId(surface), 'body');
            await expect(body).toHaveCSS('margin-top', HOST_COMPUTED_LOOK['margin-top']);
            await expect(body).toHaveCSS('margin-bottom', HOST_COMPUTED_LOOK['margin-bottom']);
        }
    });

    test("leaves a link's box and a button's margins to a host rule for anchors when the look sets none", async ({
        mount,
    }) => {
        const component = await mount(<HostResetPair hostCss={HOST_ANCHOR_CSS} value={BUTTON_LINKS_DOCUMENT} />);

        for (const surface of SURFACES) {
            const section = component.getByTestId(surface);
            const textLink = section.getByRole('link', { name: PLAIN_LINK_TEXT, exact: true });
            const button = section.getByRole('link', { name: BUTTON_LINK_TEXT, exact: true });

            for (const [property, value] of Object.entries(HOST_ANCHOR_COMPUTED)) {
                await expect(textLink).toHaveCSS(property, value);
            }

            // WebKit may only know the prefixed property.
            const decorationBreak = await textLink.evaluate(
                (element) =>
                    getComputedStyle(element).getPropertyValue('box-decoration-break') ||
                    getComputedStyle(element).getPropertyValue('-webkit-box-decoration-break'),
            );
            expect(decorationBreak).toBe('slice');

            await expect(button).toHaveCSS('margin-top', HOST_ANCHOR_MARGIN);
            await expect(button).toHaveCSS('margin-bottom', HOST_ANCHOR_MARGIN);
        }
    });

    test("draws the look's link box and button margins over a host rule for anchors", async ({ mount }) => {
        const component = await mount(
            <HostResetPair
                hostCss={HOST_ANCHOR_CSS}
                link={HOST_LINK_BOX_LOOK}
                buttons={{ primary: HOST_BUTTON_LOOK }}
                value={BUTTON_LINKS_DOCUMENT}
            />,
        );

        for (const surface of SURFACES) {
            const section = component.getByTestId(surface);
            const textLink = section.getByRole('link', { name: PLAIN_LINK_TEXT, exact: true });
            const button = section.getByRole('link', { name: BUTTON_LINK_TEXT, exact: true });

            for (const [property, value] of Object.entries(HOST_LINK_BOX_COMPUTED)) {
                await expect(textLink).toHaveCSS(property, value);
            }

            await expect(button).toHaveCSS('margin-top', HOST_BUTTON_COMPUTED['margin-top'] ?? '');
            await expect(button).toHaveCSS('margin-bottom', HOST_BUTTON_COMPUTED['margin-bottom'] ?? '');
        }
    });
});

/** A list level as drawn: the list's marker type and indent, and its item's marker colour, size and gap. */
type ComputedMarkerLook = { marker: string; color: string; size: string; indent: string; gap: string };

/** The look of the list level holding the item with `text`. */
const markerLookOf = (surface: Locator, text: string): Promise<ComputedMarkerLook> =>
    // The text's paragraph sits in its item, which sits in its list.
    surface
        .getByText(text, { exact: true })
        .locator('xpath=..')
        .evaluate((item) => {
            const list = item.parentElement;
            if (list === null) {
                throw new Error('A list item outside a list');
            }
            const marker = getComputedStyle(item, '::marker');
            const listStyle = getComputedStyle(list);
            return {
                marker: listStyle.listStyleType,
                color: marker.color,
                size: marker.fontSize,
                indent: getComputedStyle(item).marginInlineStart,
                gap: getComputedStyle(item).paddingInlineStart,
            };
        });

const markerLooksIn = async (surface: Locator, texts: readonly string[]): Promise<ComputedMarkerLook[]> => {
    const looks: ComputedMarkerLook[] = [];
    for (const text of texts) {
        looks.push(await markerLookOf(surface, text));
    }
    return looks;
};

// Fondue's markers as drawn before lists could take a look, with the default theme in Chromium and WebKit.
const BULLET_MARKER: ComputedMarkerLook = {
    marker: 'disc',
    color: PLAIN.color,
    size: '14px',
    indent: '21px',
    gap: '0px',
};
const NUMBER_MARKER: ComputedMarkerLook = { ...BULLET_MARKER, marker: 'decimal', indent: '28px' };

// The three levels repeat from the fourth on.
const FONDUE_BULLET_MARKERS: ComputedMarkerLook[] = [
    BULLET_MARKER,
    { ...BULLET_MARKER, marker: 'circle' },
    { ...BULLET_MARKER, marker: 'square' },
    BULLET_MARKER,
    { ...BULLET_MARKER, marker: 'circle' },
];
const FONDUE_NUMBER_MARKERS: ComputedMarkerLook[] = [
    NUMBER_MARKER,
    { ...NUMBER_MARKER, marker: 'lower-alpha' },
    { ...NUMBER_MARKER, marker: 'lower-roman' },
    NUMBER_MARKER,
];

const HOST_BULLET_LOOK: BulletListLook = [
    { marker: "'– '", color: 'rgb(200, 0, 0)', size: '20px', indent: '30px', gap: '8px' },
    { marker: 'square', color: 'rgb(0, 120, 0)' },
    { marker: 'disc', indent: '10px' },
];
const HOST_NUMBERED_LOOK: NumberedListLook = [{ marker: 'upper-roman', color: 'rgb(0, 0, 200)', indent: '40px' }];
const HOST_NUMBERED_LEVELS_LOOK: NumberedListLook = [
    { marker: 'upper-roman', color: 'rgb(0, 0, 200)', indent: '40px' },
    { indent: '36px' },
    { indent: '44px' },
];

// Browsers write a string in double quotes.
const FIRST_HOST_BULLET: ComputedMarkerLook = {
    marker: '"– "',
    color: 'rgb(200, 0, 0)',
    size: '20px',
    indent: '30px',
    gap: '8px',
};
const SECOND_HOST_BULLET: ComputedMarkerLook = { ...BULLET_MARKER, marker: 'square', color: 'rgb(0, 120, 0)' };
const FIRST_HOST_NUMBER: ComputedMarkerLook = {
    ...NUMBER_MARKER,
    marker: 'upper-roman',
    color: 'rgb(0, 0, 200)',
    indent: '40px',
};
const THIRD_HOST_BULLET: ComputedMarkerLook = { ...BULLET_MARKER, marker: 'disc', indent: '10px' };
const SECOND_HOST_NUMBER: ComputedMarkerLook = { ...NUMBER_MARKER, marker: 'lower-alpha', indent: '36px' };
const THIRD_HOST_NUMBER: ComputedMarkerLook = { ...NUMBER_MARKER, marker: 'lower-roman', indent: '44px' };

const UNSET_BULLET_LEVEL: BulletLevelLook = {
    marker: UNSET_VARIABLE,
    color: UNSET_VARIABLE,
    size: UNSET_VARIABLE,
    indent: UNSET_VARIABLE,
    gap: UNSET_VARIABLE,
};
const UNSET_NUMBERED_LEVEL: NumberedLevelLook = {
    marker: UNSET_VARIABLE,
    color: UNSET_VARIABLE,
    indent: UNSET_VARIABLE,
    gap: UNSET_VARIABLE,
};

/** The text of a first-level item starts this far from the start edge of its list. */
const FONDUE_BULLET_TEXT_OFFSET = 21;

/** The room between marker and text the host asks for in the pixel tests, and how far a pixel count may be off. */
const HOST_GAP_PX = 12;
const GAP_TOLERANCE_PX = 1;

/** The text of an item starts at the list's indent plus the item's gap, and no further. */
const TEXT_OFFSET_INDENT_PX = 30;
const TEXT_OFFSET_GAP_PX = 8;
const INDENT_AND_GAP_TEXT_OFFSET = TEXT_OFFSET_INDENT_PX + TEXT_OFFSET_GAP_PX;

/** A string marker gets no gap of its own, so without one it sits against the text. */
const FLUSH_MARKER_LIMIT_PX = 4;

const MARKER_RED = 'rgb(255, 0, 0)';
const GAP_MARKER_LOOK: BulletLevelLook = { marker: "'•'", color: MARKER_RED, size: '20px' };

const DIRECTIONS = ['ltr', 'rtl'] as const;
type TextDirection = (typeof DIRECTIONS)[number];

const MARKER_RED_MIN = 180;
const MARKER_OTHER_MAX = 80;
const TEXT_DARK_MAX = 100;
const BYTES_PER_PIXEL = 4;

/** The cut-offs, per channel, that tell a marker pixel and a text pixel from the rest. */
type PixelThresholds = { markerRedMin: number; markerOtherMax: number; textDarkMax: number };

const PIXEL_THRESHOLDS: PixelThresholds = {
    markerRedMin: MARKER_RED_MIN,
    markerOtherMax: MARKER_OTHER_MAX,
    textDarkMax: TEXT_DARK_MAX,
};

/** The columns, in CSS px, from the first to the last pixel of a kind. */
type ColumnSpan = { first: number; last: number };

type DrawnSpans = { marker: ColumnSpan; text: ColumnSpan };

type DrawnSpansArgs = { base64: string; thresholds: PixelThresholds; bytesPerPixel: number };

/** Decodes the screenshot and scans it in the page, so only the two spans cross back to Node. */
const drawnSpansOf = (page: Page, png: Buffer): Promise<DrawnSpans> =>
    page.evaluate(
        async ({ base64, thresholds, bytesPerPixel }: DrawnSpansArgs) => {
            const response = await fetch(`data:image/png;base64,${base64}`);
            const blob = await response.blob();
            const bitmap = await createImageBitmap(blob);
            const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d');
            if (context === null) {
                throw new Error('No 2d context to read the screenshot with');
            }
            context.drawImage(bitmap, 0, 0);
            const { data } = context.getImageData(0, 0, bitmap.width, bitmap.height);

            const marker = { first: Number.POSITIVE_INFINITY, last: Number.NEGATIVE_INFINITY };
            const text = { first: Number.POSITIVE_INFINITY, last: Number.NEGATIVE_INFINITY };

            for (let index = 0; index < data.length; index += bytesPerPixel) {
                const red = data[index];
                const green = data[index + 1];
                const blue = data[index + 2];
                if (red === undefined || green === undefined || blue === undefined) {
                    throw new Error(`The screenshot has no pixel at ${index}`);
                }
                const column = (index / bytesPerPixel) % bitmap.width;

                if (
                    red > thresholds.markerRedMin &&
                    green < thresholds.markerOtherMax &&
                    blue < thresholds.markerOtherMax
                ) {
                    marker.first = Math.min(marker.first, column);
                    marker.last = Math.max(marker.last, column);
                }
                if (red < thresholds.textDarkMax && green < thresholds.textDarkMax && blue < thresholds.textDarkMax) {
                    text.first = Math.min(text.first, column);
                    text.last = Math.max(text.last, column);
                }
            }

            if (marker.first === Number.POSITIVE_INFINITY || text.first === Number.POSITIVE_INFINITY) {
                throw new Error('The screenshot holds no marker or no text');
            }
            const ratio = window.devicePixelRatio;
            return {
                marker: { first: marker.first / ratio, last: marker.last / ratio },
                text: { first: text.first / ratio, last: text.last / ratio },
            };
        },
        { base64: png.toString('base64'), thresholds: PIXEL_THRESHOLDS, bytesPerPixel: BYTES_PER_PIXEL },
    );

/** The distance in CSS px between the drawn marker and the drawn text of the item with `text`, as the pixels show it. */
const drawnGapOf = async (section: Locator, text: string, direction: TextDirection): Promise<number> => {
    // The marker hangs in the margin the item keeps before its text.
    const list = section.getByText(text, { exact: true }).locator('xpath=../..');
    const { marker, text: drawnText } = await drawnSpansOf(section.page(), await list.screenshot());

    if (direction === 'rtl') {
        return marker.first - drawnText.last;
    }
    return drawnText.first - marker.last;
};

type SurfaceGaps = Record<(typeof SURFACES)[number], number>;

/** The drawn gap on each surface, with the document in `direction`. */
const drawnGapsIn = async (component: Locator, direction: TextDirection): Promise<SurfaceGaps> => {
    const gaps: SurfaceGaps = { renderer: 0, editor: 0 };
    for (const surface of SURFACES) {
        const section = component.getByTestId(surface);
        await section.evaluate((element, value) => element.setAttribute('dir', value), direction);
        gaps[surface] = await drawnGapOf(section, GAP_ITEM_TEXT[direction], direction);
    }
    return gaps;
};

/** Where the text of an item starts, in px from the start edge of the list holding it. */
const textOffsetOf = (surface: Locator, text: string): Promise<number> =>
    surface.getByText(text, { exact: true }).evaluate((paragraph) => {
        const list = paragraph.parentElement?.parentElement;
        const textNode = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT).nextNode();
        if (!list || !textNode) {
            throw new Error('An item text outside a list');
        }
        const range = document.createRange();
        range.selectNodeContents(textNode);
        return range.getBoundingClientRect().left - list.getBoundingClientRect().left;
    });

/** A check item as drawn: its list marker, its room, and where its checkbox starts, in px from the start edge of the surface's outermost check list. */
type ComputedCheckItemLook = { marker: string; indent: string; gap: string; checkboxOffset: string };

const checkItemLookOf = async (surface: Locator, text: string): Promise<ComputedCheckItemLook> => {
    const look = await surface.getByText(text, { exact: true }).evaluate((paragraph) => {
        const item = paragraph.closest('li');
        const checkbox = item?.querySelector('input[type=checkbox]');
        const list = paragraph.closest('[data-test-id]')?.querySelector('[data-check-list]');
        if (!item || !checkbox || !list) {
            throw new Error('A check item outside a check list');
        }
        const style = getComputedStyle(item);
        return {
            marker: style.listStyleType,
            indent: style.marginInlineStart,
            gap: style.paddingInlineStart,
            checkboxOffset: `${checkbox.getBoundingClientRect().left - list.getBoundingClientRect().left}px`,
        };
    });
    return { ...look, checkboxOffset: roundedPx(look.checkboxOffset) };
};

/** Where the checkbox of an outermost check item starts, in px from the start edge of its list. */
const CHECKBOX_START_PX = 4;

/** How far each check list level moves its checkboxes towards the end edge, in px. */
const CHECK_NESTING_STEP_PX = 32;

// Fondue's check item looks at each depth, in Chromium and WebKit.
const CHECK_ITEM: ComputedCheckItemLook = {
    marker: 'none',
    indent: '0px',
    gap: '0px',
    checkboxOffset: `${CHECKBOX_START_PX}px`,
};
const CHECK_ITEM_LOOKS: Record<(typeof NESTED_CHECK_ITEMS)[number], ComputedCheckItemLook> = {
    todo: CHECK_ITEM,
    'nested done': { ...CHECK_ITEM, checkboxOffset: `${CHECKBOX_START_PX + CHECK_NESTING_STEP_PX}px` },
    'deep todo': { ...CHECK_ITEM, checkboxOffset: `${CHECKBOX_START_PX + 2 * CHECK_NESTING_STEP_PX}px` },
};

test.describe('host styling of list markers', () => {
    test('keeps Fondue markers when the host sets none, in the renderer and the editor', async ({ mount }) => {
        const component = await mount(<HostLooksPair value={NESTED_LISTS_DOCUMENT} />);

        for (const surface of SURFACES) {
            const section = component.getByTestId(surface);
            expect(await markerLooksIn(section, BULLET_ITEMS)).toEqual(FONDUE_BULLET_MARKERS);
            expect(await markerLooksIn(section, NUMBERED_ITEMS)).toEqual(FONDUE_NUMBER_MARKERS);
        }
    });

    test('applies each level its look, repeating the three from the fourth level on', async ({ mount }) => {
        const component = await mount(
            <HostLooksPair
                value={NESTED_LISTS_DOCUMENT}
                bulletLook={HOST_BULLET_LOOK}
                numberedLook={HOST_NUMBERED_LOOK}
            />,
        );

        for (const surface of SURFACES) {
            const section = component.getByTestId(surface);
            expect(await markerLooksIn(section, BULLET_ITEMS)).toEqual([
                FIRST_HOST_BULLET,
                SECOND_HOST_BULLET,
                THIRD_HOST_BULLET,
                FIRST_HOST_BULLET,
                SECOND_HOST_BULLET,
            ]);
            expect(await markerLooksIn(section, NUMBERED_ITEMS)).toEqual([
                FIRST_HOST_NUMBER,
                FONDUE_NUMBER_MARKERS[1],
                FONDUE_NUMBER_MARKERS[2],
                FIRST_HOST_NUMBER,
            ]);
        }
    });

    test('gives a list nested in the other kind the look of its depth, in the renderer and the editor', async ({
        mount,
    }) => {
        const component = await mount(<HostLooksPair value={MIXED_LISTS_DOCUMENT} />);

        for (const surface of SURFACES) {
            const section = component.getByTestId(surface);
            expect(await markerLooksIn(section, NUMBERED_FIRST_ITEMS)).toEqual([
                NUMBER_MARKER,
                FONDUE_BULLET_MARKERS[1],
                FONDUE_NUMBER_MARKERS[2],
            ]);
            expect(await markerLooksIn(section, BULLET_FIRST_ITEMS)).toEqual([
                BULLET_MARKER,
                FONDUE_NUMBER_MARKERS[1],
                FONDUE_BULLET_MARKERS[2],
            ]);
        }
    });

    test('applies the host look of its depth to a list nested in the other kind', async ({ mount }) => {
        const component = await mount(
            <HostLooksPair
                value={MIXED_LISTS_DOCUMENT}
                bulletLook={HOST_BULLET_LOOK}
                numberedLook={HOST_NUMBERED_LEVELS_LOOK}
            />,
        );

        for (const surface of SURFACES) {
            const section = component.getByTestId(surface);
            expect(await markerLooksIn(section, NUMBERED_FIRST_ITEMS)).toEqual([
                FIRST_HOST_NUMBER,
                SECOND_HOST_BULLET,
                THIRD_HOST_NUMBER,
            ]);
            expect(await markerLooksIn(section, BULLET_FIRST_ITEMS)).toEqual([
                FIRST_HOST_BULLET,
                SECOND_HOST_NUMBER,
                THIRD_HOST_BULLET,
            ]);
        }
    });

    test('counts a check list as a level of the lists around and inside it, in the renderer and the editor', async ({
        mount,
    }) => {
        const component = await mount(<HostLooksPair value={CHECK_NESTED_LISTS_DOCUMENT} />);

        for (const surface of SURFACES) {
            const section = component.getByTestId(surface);
            expect(await markerLooksIn(section, LISTS_IN_CHECK_ITEMS)).toEqual([
                FONDUE_BULLET_MARKERS[1],
                FONDUE_NUMBER_MARKERS[2],
            ]);
            expect(await markerLooksIn(section, LISTS_AROUND_CHECK_ITEMS)).toEqual([
                BULLET_MARKER,
                FONDUE_BULLET_MARKERS[2],
            ]);
        }
    });

    test('applies the host look of its depth to lists around and inside a check list, and none to the check items', async ({
        mount,
    }) => {
        const component = await mount(
            <HostLooksPair
                value={CHECK_NESTED_LISTS_DOCUMENT}
                bulletLook={HOST_BULLET_LOOK}
                numberedLook={HOST_NUMBERED_LEVELS_LOOK}
            />,
        );

        for (const surface of SURFACES) {
            const section = component.getByTestId(surface);
            expect(await markerLooksIn(section, LISTS_IN_CHECK_ITEMS)).toEqual([SECOND_HOST_BULLET, THIRD_HOST_NUMBER]);
            expect(await markerLooksIn(section, LISTS_AROUND_CHECK_ITEMS)).toEqual([
                FIRST_HOST_BULLET,
                THIRD_HOST_BULLET,
            ]);
            expect(await checkItemLookOf(section, CHECK_AROUND_TEXT)).toEqual(CHECK_ITEM);
            // Its checkbox offset is measured from another list, so only its own room is compared.
            expect(await checkItemLookOf(section, CHECK_IN_BULLET_TEXT)).toMatchObject({
                marker: CHECK_ITEM.marker,
                indent: CHECK_ITEM.indent,
                gap: CHECK_ITEM.gap,
            });
        }
    });

    test('keeps the look of check lists nested in check lists, in the renderer and the editor', async ({ mount }) => {
        const component = await mount(<HostLooksPair value={NESTED_CHECK_LISTS_DOCUMENT} />);

        for (const surface of SURFACES) {
            const section = component.getByTestId(surface);
            for (const text of NESTED_CHECK_ITEMS) {
                expect(await checkItemLookOf(section, text)).toEqual(CHECK_ITEM_LOOKS[text]);
            }
        }
    });

    test('keeps Fondue markers for values that resolve to an unset guideline variable', async ({ mount }) => {
        const component = await mount(
            <HostLooksPair
                value={NESTED_LISTS_DOCUMENT}
                bulletLook={[UNSET_BULLET_LEVEL, UNSET_BULLET_LEVEL, UNSET_BULLET_LEVEL]}
                numberedLook={[UNSET_NUMBERED_LEVEL, UNSET_NUMBERED_LEVEL, UNSET_NUMBERED_LEVEL]}
            />,
        );

        for (const surface of SURFACES) {
            const section = component.getByTestId(surface);
            expect(await markerLooksIn(section, BULLET_ITEMS)).toEqual(FONDUE_BULLET_MARKERS);
            expect(await markerLooksIn(section, NUMBERED_ITEMS)).toEqual(FONDUE_NUMBER_MARKERS);
        }
    });

    test('sizes a marker like its item text under a relative body size, at every depth', async ({ mount }) => {
        const component = await mount(<HostLooksPair value={NESTED_LISTS_DOCUMENT} body={{ fontSize: '1.2em' }} />);

        for (const surface of SURFACES) {
            const section = component.getByTestId(surface);
            for (const text of [...BULLET_ITEMS, ...NUMBERED_ITEMS]) {
                const item = section.getByText(text, { exact: true });
                const itemSize = await item.evaluate((paragraph) => getComputedStyle(paragraph).fontSize);
                const marker = await markerLookOf(section, text);
                expect(marker.size).toBe(itemSize);
            }
        }
    });

    test('draws markers in the body colour and size where the list sets none', async ({ mount }) => {
        const component = await mount(<HostLooksPair value={NESTED_LISTS_DOCUMENT} body={HOST_LOOK} />);
        const body = { color: HOST_COMPUTED_LOOK.color, size: HOST_COMPUTED_LOOK['font-size'] };

        for (const surface of SURFACES) {
            const section = component.getByTestId(surface);
            expect(await markerLookOf(section, BULLET_ITEMS[0])).toMatchObject(body);
            expect(await markerLookOf(section, NUMBERED_ITEMS[0])).toMatchObject(body);
        }
    });

    test('starts the text of a bullet item at Fondue indent when the host sets no look', async ({ mount }) => {
        const component = await mount(<HostLooksPair value={NESTED_LISTS_DOCUMENT} />);

        for (const surface of SURFACES) {
            const offset = await textOffsetOf(component.getByTestId(surface), BULLET_ITEMS[0]);
            expect(offset).toBeCloseTo(FONDUE_BULLET_TEXT_OFFSET, 1);
        }
    });

    test('starts the item text at the indent plus the gap', async ({ mount }) => {
        const component = await mount(
            <HostLooksPair
                value={NESTED_LISTS_DOCUMENT}
                bulletLook={[{ indent: `${TEXT_OFFSET_INDENT_PX}px`, gap: `${TEXT_OFFSET_GAP_PX}px` }]}
            />,
        );

        for (const surface of SURFACES) {
            const offset = await textOffsetOf(component.getByTestId(surface), BULLET_ITEMS[0]);
            expect(offset).toBeCloseTo(INDENT_AND_GAP_TEXT_OFFSET, 1);
        }
    });

    for (const direction of DIRECTIONS) {
        test(`draws the gap the host asks for between a marker and its text, in ${direction}`, async ({ mount }) => {
            const component = await mount(<HostLooksPair value={GAP_DOCUMENT} bulletLook={[GAP_MARKER_LOOK]} />);
            const gapsWithout = await drawnGapsIn(component, direction);
            await component.update(
                <HostLooksPair value={GAP_DOCUMENT} bulletLook={[{ ...GAP_MARKER_LOOK, gap: `${HOST_GAP_PX}px` }]} />,
            );
            // The editor applies a new look after the update returns, so wait for it before taking the pixels.
            for (const surface of SURFACES) {
                const item = component
                    .getByTestId(surface)
                    .getByText(GAP_ITEM_TEXT[direction], { exact: true })
                    .locator('xpath=..');
                await expect(item).toHaveCSS('padding-inline-start', `${HOST_GAP_PX}px`);
            }
            const gapsWith = await drawnGapsIn(component, direction);

            for (const surface of SURFACES) {
                expect(gapsWithout[surface]).toBeLessThan(FLUSH_MARKER_LIMIT_PX);
                expect(Math.abs(gapsWith[surface] - gapsWithout[surface] - HOST_GAP_PX)).toBeLessThanOrEqual(
                    GAP_TOLERANCE_PX,
                );
            }
        });
    }
});

const PADDING_START = '10px';
const PADDING_END = '24px';
const PADDING_LEFT = '13px';
const PADDING_RIGHT = '31px';

/** The padding a link computes on the sides a test names; a side left out is not checked. */
type SidePaddings = { left?: string; right?: string };

/** Puts the document of both surfaces in `direction`. */
const setDirection = async (component: Locator, direction: TextDirection): Promise<void> => {
    for (const surface of SURFACES) {
        await component
            .getByTestId(surface)
            .evaluate((element, value) => element.setAttribute('dir', value), direction);
    }
};

/** Makes both surfaces right-to-left through CSS `direction` alone, as a page does that sets no `dir` attribute. */
const setCssDirectionRightToLeft = async (component: Locator): Promise<void> => {
    for (const surface of SURFACES) {
        await component.getByTestId(surface).evaluate((element) => {
            element.style.direction = 'rtl';
        });
    }
};

const expectPaddings = async (component: Locator, linkName: string, expected: SidePaddings): Promise<void> => {
    for (const surface of SURFACES) {
        const link = component.getByTestId(surface).getByRole('link', { name: linkName, exact: true });

        if (expected.left !== undefined) {
            await expect(link).toHaveCSS('padding-left', expected.left);
        }
        if (expected.right !== undefined) {
            await expect(link).toHaveCSS('padding-right', expected.right);
        }
    }
};

/** Where the start and end padding land: the start is the left in left-to-right text and the right in right-to-left. */
const inlinePaddingsIn = (direction: TextDirection): Required<SidePaddings> => {
    if (direction === 'rtl') {
        return { left: PADDING_END, right: PADDING_START };
    }

    return { left: PADDING_START, right: PADDING_END };
};

/** A link's document and name; a paragraph follows its own text, so a right-to-left case needs right-to-left text. */
type LinkCase = { value: RteDocument; name: string };

const TEXT_LINK_CASES: Record<TextDirection, LinkCase> = {
    ltr: { value: BODY_QUOTE_LINK_DOCUMENT, name: LOOKED_TEXTS.link },
    rtl: { value: RTL_LINK_DOCUMENT, name: RTL_LINK_TEXT },
};

const BUTTON_LINK_CASES: Record<TextDirection, LinkCase> = {
    ltr: { value: BUTTON_LINKS_DOCUMENT, name: BUTTON_LINK_TEXT },
    rtl: { value: RTL_BUTTON_LINK_DOCUMENT, name: RTL_BUTTON_LINK_TEXT },
};

test.describe('host styling of link padding in both text directions', () => {
    for (const direction of DIRECTIONS) {
        test(`puts the start and end padding of a text link box on the sides they follow, in ${direction}`, async ({
            mount,
        }) => {
            const { value, name } = TEXT_LINK_CASES[direction];
            const component = await mount(
                <HostLooksPair
                    value={value}
                    link={{ paddingInlineStart: PADDING_START, paddingInlineEnd: PADDING_END }}
                />,
            );
            await setDirection(component, direction);

            await expectPaddings(component, name, inlinePaddingsIn(direction));
        });

        test(`puts the start and end padding of a button link on the sides they follow, in ${direction}`, async ({
            mount,
        }) => {
            const { value, name } = BUTTON_LINK_CASES[direction];
            const component = await mount(
                <HostLooksPair
                    value={value}
                    buttons={{ primary: { paddingInlineStart: PADDING_START, paddingInlineEnd: PADDING_END } }}
                />,
            );
            await setDirection(component, direction);

            await expectPaddings(component, name, inlinePaddingsIn(direction));
        });

        test(`keeps the left and right padding of a button link on their sides, in ${direction}`, async ({ mount }) => {
            const component = await mount(
                <HostLooksPair
                    value={BUTTON_LINKS_DOCUMENT}
                    buttons={{ primary: { paddingLeft: PADDING_LEFT, paddingRight: PADDING_RIGHT } }}
                />,
            );
            await setDirection(component, direction);

            await expectPaddings(component, BUTTON_LINK_TEXT, { left: PADDING_LEFT, right: PADDING_RIGHT });
        });
    }

    test('keeps the left and right padding of a button link on their sides under CSS direction with no dir attribute', async ({
        mount,
    }) => {
        const component = await mount(
            <HostLooksPair
                value={BUTTON_LINKS_DOCUMENT}
                buttons={{ primary: { paddingLeft: PADDING_LEFT, paddingRight: PADDING_RIGHT } }}
            />,
        );
        await setCssDirectionRightToLeft(component);

        await expectPaddings(component, BUTTON_LINK_TEXT, { left: PADDING_LEFT, right: PADDING_RIGHT });
    });

    test('lets the start padding win over the left padding of a button link in left-to-right text', async ({
        mount,
    }) => {
        const component = await mount(
            <HostLooksPair
                value={BUTTON_LINKS_DOCUMENT}
                buttons={{ primary: { paddingLeft: PADDING_LEFT, paddingInlineStart: PADDING_START } }}
            />,
        );
        await setDirection(component, 'ltr');

        await expectPaddings(component, BUTTON_LINK_TEXT, { left: PADDING_START });
    });

    test('lets the start padding win on the right and keeps the left padding on the left of a button link in right-to-left text', async ({
        mount,
    }) => {
        const { value, name } = BUTTON_LINK_CASES.rtl;
        const component = await mount(
            <HostLooksPair
                value={value}
                buttons={{ primary: { paddingLeft: PADDING_LEFT, paddingInlineStart: PADDING_START } }}
            />,
        );
        await setDirection(component, 'rtl');

        await expectPaddings(component, name, { left: PADDING_LEFT, right: PADDING_START });
    });
});

/** A button of its own colour and size, around a document that inherits them. */
const BUTTON_STYLE = { color: 'rgb(255, 255, 0)', fontSize: '20px' };

const BODY_LOOK_OVER_INHERITED = {
    fontFamily: 'Courier, monospace',
    fontSize: '24px',
    fontWeight: '700',
    lineHeight: '1.25',
    letterSpacing: '3px',
    color: 'rgb(1, 2, 3)',
} satisfies TextLook;
/** The body look's line height at its own font size. */
const BODY_LOOK_LINE_HEIGHT = '30px';
const QUOTE_LOOK_OVER_INHERITED = { color: 'rgb(4, 5, 6)', fontSize: '26px' } satisfies QuoteLook;

/** A colour of its own for each text style, so a look read under another name shows. */
const COLORED_STYLE_LOOKS = {
    heading1: { color: 'rgb(10, 0, 0)' },
    heading2: { color: 'rgb(20, 0, 0)' },
    heading3: { color: 'rgb(30, 0, 0)' },
    heading4: { color: 'rgb(40, 0, 0)' },
    custom1: { color: 'rgb(50, 0, 0)' },
    custom2: { color: 'rgb(60, 0, 0)' },
    custom3: { color: 'rgb(70, 0, 0)' },
    imageTitle: { color: 'rgb(80, 0, 0)' },
    imageCaption: { color: 'rgb(90, 0, 0)' },
} satisfies Record<TextStyleName, TextLook>;

const UNDEFINED_LOOK: TextLook = { color: 'var(--not-defined)', fontSize: 'var(--not-defined)' };

const TRANSPARENT = 'rgba(0, 0, 0, 0)';

/** How much of the text colour each tint keeps. */
const PAINT_SHARE = '12%';
const SELECTED_CELL_SHARE = '25%';
const PLACEHOLDER_SHARE = '60%';

/** What the browser computes for the tint of `color`, which each browser writes its own way. */
const tintOf = (surface: Locator, color: string, share: string): Promise<string> =>
    surface.evaluate((element, mix) => {
        const probe = document.createElement('div');
        probe.style.backgroundColor = mix;
        element.append(probe);
        const tint = getComputedStyle(probe).backgroundColor;
        probe.remove();
        return tint;
    }, `color-mix(in srgb, ${color} ${share}, transparent)`);

test.describe('host styling with inherited text', () => {
    test('takes the colour and font of the element around the document, in the renderer and the editor', async ({
        mount,
    }) => {
        const component = await mount(
            <div style={INHERITING_SECTION}>
                <HostLooksPair inheritText itemTextStyles value={INHERITED_TEXT_DOCUMENT} />
            </div>,
        );

        for (const surface of SURFACES) {
            const section = component.getByTestId(surface);
            const body = section.getByText('Body text', { exact: true });

            for (const [property, value] of Object.entries(INHERITED_BODY_COMPUTED)) {
                await expect(body).toHaveCSS(property, value);
            }

            for (const text of INHERITED_COLOR_TEXTS) {
                await expect(section.getByText(text, { exact: true })).toHaveCSS('color', INHERITED_COLOR);
            }

            await expect(section.getByText(DONE_ITEM, { exact: true })).toHaveCSS(
                'text-decoration-line',
                'line-through',
            );

            const heading = section.getByText('Heading 1', { exact: true });

            await expect(heading).toHaveCSS('font-size', FONDUE_LOOKS.heading1['font-size']);
            await expect(heading).toHaveCSS('font-weight', FONDUE_LOOKS.heading1['font-weight']);
        }
    });

    test('takes the colour and size of a button around the document, in the renderer and the editor', async ({
        mount,
    }) => {
        const component = await mount(
            <button type="button" style={BUTTON_STYLE}>
                <HostLooksPair inheritText value={LABEL_DOCUMENT} />
            </button>,
        );

        for (const surface of SURFACES) {
            const label = component.getByTestId(surface).getByText(LABEL_TEXT, { exact: true });

            await expect(label).toHaveCSS('color', BUTTON_STYLE.color);
            await expect(label).toHaveCSS('font-size', BUTTON_STYLE.fontSize);
        }
    });

    test('lets a body and a quote look win over what is inherited, a ticked to-do included', async ({ mount }) => {
        const component = await mount(
            <div style={INHERITING_SECTION}>
                <HostLooksPair
                    inheritText
                    body={BODY_LOOK_OVER_INHERITED}
                    quote={QUOTE_LOOK_OVER_INHERITED}
                    value={INHERITED_TEXT_DOCUMENT}
                />
            </div>,
        );

        for (const surface of SURFACES) {
            const section = component.getByTestId(surface);
            const body = section.getByText('Body text', { exact: true });
            const quote = section.getByText('A quote', { exact: true });
            const done = section.getByText(DONE_ITEM, { exact: true });

            await expect(body).toHaveCSS('color', BODY_LOOK_OVER_INHERITED.color);
            await expect(body).toHaveCSS('font-family', BODY_LOOK_OVER_INHERITED.fontFamily);
            await expect(body).toHaveCSS('font-size', BODY_LOOK_OVER_INHERITED.fontSize);
            await expect(body).toHaveCSS('font-weight', BODY_LOOK_OVER_INHERITED.fontWeight);
            await expect(body).toHaveCSS('line-height', BODY_LOOK_LINE_HEIGHT);
            await expect(body).toHaveCSS('letter-spacing', BODY_LOOK_OVER_INHERITED.letterSpacing);
            await expect(done).toHaveCSS('color', BODY_LOOK_OVER_INHERITED.color);
            await expect(quote).toHaveCSS('color', QUOTE_LOOK_OVER_INHERITED.color);
            await expect(quote).toHaveCSS('font-size', QUOTE_LOOK_OVER_INHERITED.fontSize);
        }
    });

    test('lets the colour of every text style look win over the inherited one, a ticked heading included', async ({
        mount,
    }) => {
        const component = await mount(
            <div style={INHERITING_SECTION}>
                <HostLooksPair
                    inheritText
                    itemTextStyles
                    look={COLORED_STYLE_LOOKS}
                    value={LOOKS_AND_TICKED_HEADING_DOCUMENT}
                />
            </div>,
        );

        for (const surface of SURFACES) {
            const section = component.getByTestId(surface);

            for (const name of STYLE_NAMES) {
                // The ticked heading is a second heading 2, after the plain one.
                const block = section.locator(BLOCK_SELECTORS[name]).first();

                await expect(block).toHaveCSS('color', COLORED_STYLE_LOOKS[name].color);
            }

            const done = section.getByText('Done heading', { exact: true });

            await expect(done).toHaveCSS('color', COLORED_STYLE_LOOKS.heading2.color);
            await expect(done).toHaveCSS('text-decoration-line', 'line-through');
        }
    });

    test('inherits where a look value is a variable nobody defines', async ({ mount }) => {
        const component = await mount(
            <div style={INHERITING_SECTION}>
                <HostLooksPair
                    inheritText
                    body={UNDEFINED_LOOK}
                    quote={UNDEFINED_LOOK}
                    value={INHERITED_TEXT_DOCUMENT}
                />
            </div>,
        );

        for (const surface of SURFACES) {
            const section = component.getByTestId(surface);

            for (const text of ['Body text', DONE_ITEM, 'A quote']) {
                const block = section.getByText(text, { exact: true });

                await expect(block).toHaveCSS('color', INHERITED_COLOR);
                await expect(block).toHaveCSS('font-size', INHERITED_BODY_COMPUTED['font-size']);
            }
        }
    });

    test('tints what is painted behind inline code, a code block and a table header with the text colour', async ({
        mount,
    }) => {
        const component = await mount(
            <div style={INHERITING_SECTION}>
                <HostLooksPair inheritText value={PAINTED_DOCUMENT} />
            </div>,
        );

        for (const surface of SURFACES) {
            const section = component.getByTestId(surface);
            const tint = await tintOf(section, INHERITED_COLOR, PAINT_SHARE);
            const inlineCode = section.locator('code', { hasText: 'Inline code' });
            const codeBlock = section.locator('pre');
            const header = section.locator('th');

            await expect(inlineCode).toHaveCSS('background-color', tint);
            await expect(codeBlock).toHaveCSS('background-color', tint);
            await expect(codeBlock.locator('code')).toHaveCSS('background-color', TRANSPARENT);
            await expect(header).toHaveCSS('background-color', tint);
        }
    });

    test('draws the placeholder in a fainter inherited colour, in the editor', async ({ mount }) => {
        const component = await mount(
            <div style={INHERITING_SECTION}>
                <HostLooksPair inheritText value={EMPTY_DOCUMENT} placeholder={PLACEHOLDER_TEXT} />
            </div>,
        );
        const editor = component.getByTestId('editor');
        const tint = await tintOf(editor, INHERITED_COLOR, PLACEHOLDER_SHARE);

        const color = await editor
            .locator('[data-placeholder]')
            .evaluate((element) => getComputedStyle(element, '::before').color);

        expect(color).toBe(tint);
    });

    test('tints selected table cells with the text colour, in the editor', async ({ mount }) => {
        const component = await mount(
            <div style={INHERITING_SECTION}>
                <HostLooksPair inheritText value={PAINTED_DOCUMENT} />
            </div>,
        );
        const editor = component.getByTestId('editor');
        const tint = await tintOf(editor, INHERITED_COLOR, SELECTED_CELL_SHARE);
        const header = editor.locator('th');
        const cell = editor.locator('td');

        await header.click();
        await cell.click({ modifiers: ['Shift'] });

        await expect(header).toHaveCSS('background-color', tint);
        await expect(cell).toHaveCSS('background-color', tint);
    });
});
