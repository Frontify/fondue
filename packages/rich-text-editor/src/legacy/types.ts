/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type RteBlockNode } from '#/core/model';
import { type RteBlock, type RteDocument, type RteText } from '#/documentFormat';

export { type RteDocument, type RteText } from '#/documentFormat';
export { DOCUMENT_VERSION, LINK_SCHEMES, startsWithHostAndPort } from '#/core/model';

type ParagraphBlock = Extract<RteBlock, { type: 'paragraph' }>;
type TextStyleBlock = Extract<RteBlock, { type: 'textStyle' }>;
type OfficialInline = ParagraphBlock['children'][number];
export type MentionInline = Extract<OfficialInline, { type: 'mention' }>;
export type LinkValue = NonNullable<RteText['link']>;
export type LinkAppearance = Extract<LinkValue, { appearance: unknown }>['appearance'];
export type Alignment = NonNullable<ParagraphBlock['align']>;
export type TextStyleName = TextStyleBlock['style'];
type ListBlock = Extract<RteBlock, { type: 'bulletList' }>;
type CheckListBlock = Extract<RteBlock, { type: 'checkList' }>;
type TableBlock = Extract<RteBlock, { type: 'table' }>;
type TableRowBlock = TableBlock['children'][number];

type KeysOf<TUnion> = TUnion extends unknown ? keyof TUnion : never;

/** Every key a node of the new format declares: on its blocks, the blocks nested in lists and its inlines. */
export type NewFormatNodeKey = KeysOf<
    RteBlock | ListBlock['children'][number] | CheckListBlock['children'][number] | OfficialInline
>;

/** Every inline type of the new format that is not a text run. */
export type NewFormatInlineType = Extract<OfficialInline, { type: string }>['type'];

/** Every block type of the new format: the top-level ones and the ones nested in lists and tables. */
export type NewFormatBlockType =
    | RteBlock['type']
    | ListBlock['children'][number]['type']
    | CheckListBlock['children'][number]['type']
    | TableRowBlock['type']
    | TableRowBlock['children'][number]['type'];

export type OpenRichTextDocument = RteDocument<RteBlockNode>;
export type OpenBlock = OpenRichTextDocument['blocks'][number];
export type OpenInline = NonNullable<OpenBlock['children']>[number];

export type LegacyText = { text: string; [property: string]: unknown };
export type LegacyElement = { type: string; children: LegacyNode[]; [property: string]: unknown };
export type LegacyNode = LegacyElement | LegacyText;
export type LegacyRichTextTree = LegacyNode[];

/** Child indexes from the root array, the same shape as a Slate path. */
export type LegacyRichTextPath = readonly number[];

/**
 * What the reader kept without a mapping, so a person should check it:
 * - `list-item-style`: a list or check item's text has mixed text styles, or one the new format has no text style block for; each is kept on its text for a person to check.
 */
export type LegacyRichTextReviewCode = 'list-item-style';
/**
 * What the reader changed so the value fits the new format; the document stays editable and each diagnostic says what changed:
 * - `indent-jump`: a check item is more than one level deeper than the one before, or the first item is above level 0, so it sits one level below the one before, or at level 0.
 * - `link-unsafe`: an address is not safe, so it is dropped; a link's text stays without the link.
 * - `link-conflict`: an anchor's url or target differs from its chosen link, so the chosen link wins.
 * - `button-style-unknown`: a button style is not one the new format has, so the link has no appearance.
 * - `button-line-break`: a button's text holds a line break, which a button cannot draw, so each break reads as a space.
 * - `button-repeated`: two equal buttons sit side by side, so a space between them keeps them two buttons.
 * - `link-merged`: two equal links sit side by side, so they read as one link.
 * - `link-empty`: a link or button has no text to hold it, so it is dropped.
 * - `mention-unresolved`: a mention's names cannot be looked up, so it reads as its stored text, or keeps its stored name, or its id without one, and an empty username when the host looks mentions up; a mention with an unknown category always reads as its stored text.
 * - `excluded-marks`: a text leaf has subscript and superscript, so superscript is dropped.
 * - `color-unparsed`: a colour value cannot be read, so it is dropped.
 * - `unknown-element`: an element is not one the reader maps, so it is replaced by its content.
 * - `check-item-flattened`: a check item sits inside a list item, where the new format has no check list, so it reads as the item's paragraph without its checkbox.
 * - `heading-in-item`: a heading element sits directly in a list item with one text style, so it reads as a text style block and is written back as the item's paragraph.
 * - `column-break-moved`: an active column break inside a list moves to after the list, since a list does not split across columns.
 * - `list-empty`: a list with no items becomes an empty paragraph without the list's properties, since the new format has no empty list.
 * - `text-coerced`: a text leaf's text is a number, null or a boolean, so it reads as the text legacy showed: the number's digits, or nothing.
 * - `unknown-property`: an element or text leaf has a property the reader does not map; the property is kept and written back but not shown.
 * - `property-dropped`: a property has a key or value the new format reserves or cannot keep, so it is dropped.
 * - `paragraph-type`: an element has the type `paragraph`, which legacy draws as a paragraph, so it reads as one and is written back as `p`.
 * - `type-missing`: an element has no type, which legacy draws as a paragraph, so it reads as one and is written back as `p`.
 * - `node-dropped`: a node is neither text nor an element, which legacy could not draw, so it is dropped.
 */
export type LegacyRichTextNormalizedCode =
    | 'indent-jump'
    | 'link-unsafe'
    | 'link-conflict'
    | 'button-style-unknown'
    | 'button-line-break'
    | 'button-repeated'
    | 'link-merged'
    | 'link-empty'
    | 'mention-unresolved'
    | 'excluded-marks'
    | 'color-unparsed'
    | 'unknown-element'
    | 'check-item-flattened'
    | 'heading-in-item'
    | 'column-break-moved'
    | 'list-empty'
    | 'text-coerced'
    | 'unknown-property'
    | 'property-dropped'
    | 'paragraph-type'
    | 'type-missing'
    | 'node-dropped';
/** Every code the reader reports for a value it converts. */
export type LegacyRichTextReaderCode = LegacyRichTextReviewCode | LegacyRichTextNormalizedCode;
/**
 * Why the value is left unconverted, though it is well formed:
 * - `limit-exceeded`: the value goes over a size, depth, node or copy limit.
 * - `html-value`: the stored value is not JSON, so it is legacy HTML; in a browser, open it with `parseHtml(storedHtml, { plugins })` from the package root.
 */
export type LegacyRichTextUnsupportedCode = 'limit-exceeded' | 'html-value';
/**
 * Why the value is not legacy rich text:
 * - `invalid-value`: the value is JSON but not an array or null.
 */
export type LegacyRichTextInvalidCode = 'invalid-value';
export type LegacyRichTextLostCode =
    | 'lost-document'
    | 'lost-block'
    | 'lost-inline'
    | 'lost-mark'
    | 'lost-property'
    | 'lost-alignment';

/**
 * What a write changed though the tree still keeps everything legacy can hold:
 * - `inactive-column-break`: a column break past the column count, written as an inactive break.
 * - `dropped-column-break`: a column break with no block before it or right after another column break, left out
 *   because legacy stores a break on the block before it and only one per block.
 */
export type LegacyRichTextParityCode = 'inactive-column-break' | 'dropped-column-break';

/** Why a write gave no tree: the value is not a document, or the tree would exceed a limit of the reader. */
export type LegacyRichTextNotReversibleCode =
    | Extract<LegacyRichTextLostCode, 'lost-document'>
    | Extract<LegacyRichTextUnsupportedCode, 'limit-exceeded'>;

/** A finding about the input. It holds a code and a path only, never content from the source. */
export type LegacyRichTextDiagnostic<TCode> = { code: TCode; path: LegacyRichTextPath };
export type LegacyRichTextNormalizedDiagnostic = LegacyRichTextDiagnostic<LegacyRichTextNormalizedCode>;
export type LegacyRichTextReaderDiagnostic = LegacyRichTextDiagnostic<LegacyRichTextReaderCode>;
/** A loss inside a written tree; `lost-document` comes only with `not-reversible`, which has no tree. */
export type LegacyRichTextLostDiagnostic = LegacyRichTextDiagnostic<Exclude<LegacyRichTextLostCode, 'lost-document'>>;
export type LegacyRichTextParityDiagnostic = LegacyRichTextDiagnostic<LegacyRichTextParityCode>;
export type LegacyRichTextWriteDiagnostic = LegacyRichTextLostDiagnostic | LegacyRichTextParityDiagnostic;

/** What a host's lookup returns for a mention; a lookup that throws or returns anything else counts as unresolved. */
export type MentionLookup =
    | ({ status: 'resolved' } & Pick<MentionInline, 'username' | 'name'>)
    | { status: 'unresolved' };
export type ResolveMention = (kind: MentionInline['kind'], id: string) => MentionLookup;

/** Pass the host's column count in `columns` to read and save alike, so a document saves back as it was stored. */
export type ConvertLegacyRichTextOptions = Pick<ToLegacyRichTextOptions, 'columns'> & {
    /**
     * Looks up a mention's display names.
     * Unresolved: an empty username, the legacy `value` as the name, or the mention id without one, and a mention-unresolved diagnostic.
     * Left out: the host has no mentions, so a mention reads as its legacy `value` text, or is dropped without one, with a mention-unresolved diagnostic.
     */
    resolveMention?: ResolveMention;
};

/**
 * The result of converting a legacy value. Each outcome tells a host what to do:
 * - `exact`: `document` has the closed format's shape; undeclared keys the reader kept ride along so the writer can write them back, and the editor keeps them. Save it.
 * - `normalized`: `document` has the closed format's shape; undeclared keys the reader kept ride along so the writer can write them back, and the editor keeps them. The diagnostics say what the reader changed.
 * - `requires-review`: `document` is the open document, with at least one review diagnostic. Show it for a person to check.
 * - `unsupported`: no document. Keep the legacy value.
 * - `invalid`: no document. Keep the legacy value.
 */
export type ConvertLegacyRichTextResult =
    | { outcome: 'exact'; document: RteDocument; diagnostics: [] }
    | {
          outcome: 'normalized';
          document: RteDocument;
          diagnostics: [LegacyRichTextNormalizedDiagnostic, ...LegacyRichTextNormalizedDiagnostic[]];
      }
    | {
          outcome: 'requires-review';
          document: OpenRichTextDocument;
          diagnostics: [LegacyRichTextReaderDiagnostic, ...LegacyRichTextReaderDiagnostic[]];
      }
    | {
          outcome: 'unsupported';
          document: null;
          diagnostics: LegacyRichTextDiagnostic<LegacyRichTextUnsupportedCode>[];
      }
    | { outcome: 'invalid'; document: null; diagnostics: LegacyRichTextDiagnostic<LegacyRichTextInvalidCode>[] };

/** Pass the same `columns` as when reading, so a document saves back as it was stored. */
export type ToLegacyRichTextOptions = {
    /**
     * Column count of the legacy editor; the first `columns - 1` column breaks are active and any later one is inactive.
     * A host that lays text out in columns must pass its column count, to read and to save alike.
     * @default 1
     */
    columns?: number;
};

/**
 * The result of writing a document. Each outcome tells a host what to do:
 * - `exact`: `value` keeps everything legacy can keep, with a parity diagnostic for each column break that was written
 *   inactive or left out. Save it.
 * - `lossy`: `value` lost what at least one lost diagnostic names.
 * - `not-reversible`: no tree.
 */
export type ToLegacyRichTextResult =
    | { outcome: 'exact'; value: LegacyRichTextTree; diagnostics: LegacyRichTextParityDiagnostic[] }
    | {
          outcome: 'lossy';
          value: LegacyRichTextTree;
          diagnostics: [LegacyRichTextWriteDiagnostic, ...LegacyRichTextWriteDiagnostic[]];
      }
    | {
          outcome: 'not-reversible';
          diagnostics: [LegacyRichTextDiagnostic<LegacyRichTextNotReversibleCode>];
      };

export type MentionText = (...parameters: Parameters<ResolveMention>) => string;

export type ToLegacyPlainTextOptions = {
    /** Gives the text a mention reads as. It has no default, so the caller decides how a mention shows. */
    mentionText: MentionText;
};

/** The text of a legacy tree; `no-legacy-tree` when the value is not JSON (legacy HTML), is JSON but not an array, or is nested too deep. */
export type ToLegacyPlainTextResult = { status: 'text'; text: string } | { status: 'no-legacy-tree' };
