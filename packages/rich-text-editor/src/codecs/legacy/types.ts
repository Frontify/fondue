/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type RteBlockNode } from '#/core/model';
import { type RteBlock, type RteDocument, type RteText } from '#/documentFormat';

export { type RteDocument, type RteText } from '#/documentFormat';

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

export type LegacyRichTextReviewCode =
    | 'indent-jump'
    | 'link-unsafe'
    | 'link-conflict'
    | 'button-style-unknown'
    | 'mention-unresolved'
    | 'excluded-marks'
    | 'color-unparsed'
    | 'unknown-element'
    | 'unknown-property';
export type LegacyRichTextUnsupportedCode = 'limit-exceeded' | 'html-value' | 'reserved-type';
export type LegacyRichTextInvalidCode = 'invalid-value' | 'invalid-node';
export type LegacyRichTextLostCode =
    | 'lost-document'
    | 'lost-block'
    | 'lost-inline'
    | 'lost-mark'
    | 'lost-property'
    | 'lost-alignment';

/** Why a write gave no tree: the value is not a document, or the tree would exceed a limit of the reader. */
export type LegacyRichTextNotReversibleCode =
    | Extract<LegacyRichTextLostCode, 'lost-document'>
    | Extract<LegacyRichTextUnsupportedCode, 'limit-exceeded'>;

/** A finding about the input. It holds a code and a path only, never content from the source. */
export type LegacyRichTextDiagnostic<TCode> = { code: TCode; path: LegacyRichTextPath };
export type LegacyRichTextReviewDiagnostic = LegacyRichTextDiagnostic<LegacyRichTextReviewCode>;
/** A loss inside a written tree; `lost-document` comes only with `not-reversible`, which has no tree. */
export type LegacyRichTextLostDiagnostic = LegacyRichTextDiagnostic<Exclude<LegacyRichTextLostCode, 'lost-document'>>;

export type MentionLookup =
    | ({ status: 'resolved' } & Pick<MentionInline, 'username' | 'name'>)
    | { status: 'unresolved' };
export type ResolveMention = (kind: MentionInline['kind'], id: string) => MentionLookup;

export type ConvertLegacyRichTextOptions = {
    /**
     * Looks up a mention's display names.
     * Unresolved or absent: an empty username, the legacy `value` as the name and a mention-unresolved review.
     */
    resolveMention?: ResolveMention;
};

export type ConvertLegacyRichTextResult =
    | { outcome: 'exact'; document: RteDocument; diagnostics: [] }
    | {
          outcome: 'requires-review';
          document: OpenRichTextDocument;
          diagnostics: [LegacyRichTextReviewDiagnostic, ...LegacyRichTextReviewDiagnostic[]];
      }
    | {
          outcome: 'unsupported';
          document: null;
          diagnostics: LegacyRichTextDiagnostic<LegacyRichTextUnsupportedCode>[];
      }
    | { outcome: 'invalid'; document: null; diagnostics: LegacyRichTextDiagnostic<LegacyRichTextInvalidCode>[] };

export type ToLegacyRichTextOptions = {
    /**
     * Column count of the legacy editor; the first `columns - 1` column breaks are active and any later one is lost.
     * A host that lays text out in columns must pass its column count.
     * @default 1
     */
    columns?: number;
};

export type ToLegacyRichTextResult =
    | { outcome: 'exact'; value: LegacyRichTextTree; diagnostics: [] }
    | {
          outcome: 'lossy';
          value: LegacyRichTextTree;
          diagnostics: [LegacyRichTextLostDiagnostic, ...LegacyRichTextLostDiagnostic[]];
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
