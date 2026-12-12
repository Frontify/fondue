/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type RteBlock, type RteDocument } from '../documentFormat';
import { validateDocument } from '../codecs/validateDocument';
import { describe, expect, it } from 'vitest';

import { convertLegacyRichText } from './convertLegacyRichText';
import { readAllRows } from './proofCases';
import { toLegacyPlainText } from './toLegacyPlainText';
import { toLegacyRichText } from './toLegacyRichText';
import {
    type Alignment,
    type LegacyElement,
    type LegacyNode,
    type LegacyRichTextDiagnostic,
    type LegacyRichTextTree,
    type LinkValue,
    type MentionInline,
    type MentionText,
    type OpenRichTextDocument,
    type ResolveMention,
    type RteText,
} from './types';
import { BASE_CHECK_INDENT, TEXT_MARK_KEYS, TEXT_STYLE_NAME_LIST, isReservedType } from './vocabulary';

type Random = () => number;
type ParagraphBlock = Extract<RteBlock, { type: 'paragraph' }>;
type OfficialInline = ParagraphBlock['children'][number];
type ListBlock = Extract<RteBlock, { type: 'bulletList' | 'numberedList' }>;
type ListItemBlock = ListBlock['children'][number];
type CheckListBlock = Extract<RteBlock, { type: 'checkList' }>;
type CheckItemBlock = CheckListBlock['children'][number];
type FormattedText = Omit<RteText, 'text'>;

const SEED_COUNT = 300;
// At least this many of the generated inputs must be exact, so the properties hold over more than a few of them.
const MIN_EXACT_COUNT = 60;
const UINT32_RANGE = 4_294_967_296;
const MULBERRY_INCREMENT = 0x6d_2b_79_f5;
const DOCUMENT_SEED_OFFSET = 10_000;
// Each generated input has fewer blocks than this, so every column break is an active one.
const COLUMNS_FOR_EVERY_BREAK = 8;

const WORDS = ['lorem', 'ipsum', 'dolor', 'sit', 'amet'];
const LEGACY_COLORS = [
    'rgb(255, 0, 0)',
    'rgba(0, 128, 255, 0.42)',
    'rgba(10, 20, 30, 1)',
    '#F00',
    '#00ff7f',
    '#11223380',
    '#AABBCC',
];
const LEGACY_ALIGNMENTS = ['left', 'center', 'right', 'justify'];
const ALIGNMENTS: Alignment[] = ['left', 'center', 'right', 'justify', 'start', 'end'];
const LEGACY_TARGETS = ['_blank', '_self', '_new', '_top', undefined];
const LEGACY_BUTTON_STYLES = ['primary', 'secondary', 'tertiary', undefined];
const LINK_APPEARANCES = ['primary', 'secondary', 'tertiary', undefined] as const;
const SAFE_URLS = ['https://example.com/a', '/relative/path', 'mailto:info@example.com', 'tel:+41445520222'];
const UNSAFE_SCHEME = 'javascript:';
const UNSAFE_URL = `${UNSAFE_SCHEME}alert(1)`;
const LEGACY_MENTION_CATEGORIES = ['user', 'group', 'all'];
const LEGACY_MENTION_IDS = ['user-1', 7, 'group-2'];
const LEGACY_MENTION_VALUE = 'Ada Lovelace';
const MENTION_IDS = ['user-1', 'user-2', 'group-1'];
// A person has no kind in a document read from legacy, so the generator leaves it out for a person.
const MENTION_KINDS: MentionInline['kind'][] = [undefined, 'group', 'all'];
const LEGACY_LIST_TYPES = ['ul', 'ol'];
const LIST_TYPES = ['bulletList', 'numberedList'] as const;
const COLUMN_BREAK_VALUES = ['active', 'inactive'];
const TEXT_SEPARATORS = [' ', ' ', '\n'];
const MAX_LIST_DEPTH = 2;
const MAX_INDENT = 3;
const MAX_BYTE = 255;
const HEX_COLOR_BYTES = 3;
const HEX_PREFIX = '#';
const EXCLUSIVE_MARKS = ['subscript', 'superscript'];

/** How often the generators take each optional branch. */
const ODDS = {
    mark: 0.15,
    unsetBold: 0.1,
    color: 0.15,
    generatedHexColor: 0.3,
    translucentColor: 0.5,
    unsafeUrl: 0.04,
    chosenLink: 0.2,
    newTab: 0.5,
    align: 0.3,
    emptyListItem: 0.08,
    indent: 0.6,
    checked: 0.4,
    checkItemAlign: 0.2,
    columnBreak: 0.25,
    link: 0.25,
} as const;

type Weighted<TKind extends string> = { kind: TKind; weight: number };

const WEIGHT_TOTAL = 100;

/** The chance in percent of each kind, in the order the roll walks them; each table adds up to WEIGHT_TOTAL. */
const LEGACY_INLINE_NODE_WEIGHTS = [
    { kind: 'leaf', weight: 62 },
    { kind: 'anchor', weight: 12 },
    { kind: 'button', weight: 12 },
    { kind: 'mention', weight: 9 },
    { kind: 'emptyLeaf', weight: 5 },
] as const;
const LEGACY_LIST_ITEM_WEIGHTS = [
    { kind: 'inline', weight: 20 },
    { kind: 'textBlock', weight: 30 },
    { kind: 'textBlockWithSublist', weight: 30 },
    { kind: 'textBlock', weight: 20 },
] as const;
const LEGACY_BLOCK_WEIGHTS = [
    { kind: 'emptyList', weight: 4 },
    { kind: 'paragraph', weight: 26 },
    { kind: 'textStyle', weight: 15 },
    { kind: 'quote', weight: 10 },
    { kind: 'list', weight: 25 },
    { kind: 'checkRun', weight: 20 },
] as const;
const INLINE_WEIGHTS = [
    { kind: 'break', weight: 15 },
    { kind: 'mention', weight: 15 },
    { kind: 'text', weight: 70 },
] as const;
const BLOCK_WEIGHTS = [
    { kind: 'paragraph', weight: 30 },
    { kind: 'textStyle', weight: 15 },
    { kind: 'quote', weight: 10 },
    { kind: 'list', weight: 25 },
    { kind: 'checkList', weight: 20 },
] as const;

const resolveEveryMention: ResolveMention = (_kind, id) => ({ status: 'resolved', username: `@${id}`, name: id });

const mentionText: MentionText = (kind, id) => `${kind}:${id}`;

const createRandom = (seed: number): Random => {
    let state = seed;

    return () => {
        state = (state + MULBERRY_INCREMENT) | 0;
        let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
        mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;

        return ((mixed ^ (mixed >>> 14)) >>> 0) / UINT32_RANGE;
    };
};

const chance = (random: Random, probability: number): boolean => random() < probability;

const pick = <TItem>(random: Random, items: readonly TItem[]): TItem => items[Math.floor(random() * items.length)]!;

const integer = (random: Random, min: number, max: number): number => min + Math.floor(random() * (max - min + 1));

const pickWeighted = <TKind extends string>(random: Random, weights: readonly Weighted<TKind>[]): TKind => {
    const roll = random() * WEIGHT_TOTAL;
    let upperBound = 0;

    for (const { kind, weight } of weights) {
        upperBound += weight;
        if (roll < upperBound) {
            return kind;
        }
    }

    throw new Error(`The weights do not add up to ${WEIGHT_TOTAL}`);
};

const createText = (random: Random, separators: readonly string[]): string => {
    const words = Array.from({ length: integer(random, 1, 3) }, () => pick(random, WORDS));

    return words.join(pick(random, separators));
};

const toHexByte = (byte: number): string => byte.toString(16).padStart(2, '0');

/** A colour in the form the reader gives: lowercase `#rrggbb`, or `#rrggbbaa` when translucent. */
const createHexColor = (random: Random): string => {
    const bytes = Array.from({ length: HEX_COLOR_BYTES }, () => integer(random, 0, MAX_BYTE));
    if (chance(random, ODDS.translucentColor)) {
        bytes.push(integer(random, 0, MAX_BYTE - 1));
    }

    return `${HEX_PREFIX}${bytes.map(toHexByte).join('')}`;
};

const createLegacyColor = (random: Random): string => {
    if (chance(random, ODDS.generatedHexColor)) {
        return createHexColor(random);
    }

    return pick(random, LEGACY_COLORS);
};

const createLegacyLeaf = (random: Random): LegacyNode => {
    const leaf: LegacyNode = { text: createText(random, TEXT_SEPARATORS) };

    for (const mark of TEXT_MARK_KEYS) {
        if (chance(random, ODDS.mark)) {
            leaf[mark] = true;
        }
    }

    if (chance(random, ODDS.unsetBold)) {
        leaf.bold = false;
    }

    if (chance(random, ODDS.color)) {
        leaf.color = createLegacyColor(random);
    }

    return leaf;
};

const createLegacyUrl = (random: Random): string => {
    if (chance(random, ODDS.unsafeUrl)) {
        return UNSAFE_URL;
    }

    return pick(random, SAFE_URLS);
};

const createLegacyLinkElement = (random: Random, type: string): LegacyElement => {
    const children = Array.from({ length: integer(random, 1, 2) }, () => createLegacyLeaf(random));
    const element: LegacyElement = { type, url: createLegacyUrl(random), children };
    const target = pick(random, LEGACY_TARGETS);
    if (target !== undefined) {
        element.target = target;
    }

    return element;
};

const createLegacyAnchor = (random: Random): LegacyElement => {
    const anchor = createLegacyLinkElement(random, 'a');
    if (chance(random, ODDS.chosenLink)) {
        anchor.chosenLink = {
            searchResult: { link: pick(random, SAFE_URLS) },
            openInNewTab: chance(random, ODDS.newTab),
        };
    }

    return anchor;
};

const createLegacyButton = (random: Random): LegacyElement => {
    const button = createLegacyLinkElement(random, 'button');
    const buttonStyle = pick(random, LEGACY_BUTTON_STYLES);
    if (buttonStyle !== undefined) {
        button.buttonStyle = buttonStyle;
    }

    return button;
};

const createLegacyMention = (random: Random): LegacyElement => ({
    id: pick(random, LEGACY_MENTION_IDS),
    type: 'mention',
    value: LEGACY_MENTION_VALUE,
    category: pick(random, LEGACY_MENTION_CATEGORIES),
    children: [{ text: '' }],
});

const createLegacyInlineNode = (random: Random): LegacyNode => {
    switch (pickWeighted(random, LEGACY_INLINE_NODE_WEIGHTS)) {
        case 'leaf': {
            return createLegacyLeaf(random);
        }
        case 'anchor': {
            return createLegacyAnchor(random);
        }
        case 'button': {
            return createLegacyButton(random);
        }
        case 'mention': {
            return createLegacyMention(random);
        }
        case 'emptyLeaf': {
            return { text: '' };
        }
    }
};

const createLegacyInline = (random: Random): LegacyNode[] => {
    return Array.from({ length: integer(random, 1, 3) }, () => createLegacyInlineNode(random));
};

const createLegacyTextBlock = (random: Random, type: string): LegacyElement => {
    const block: LegacyElement = { type, children: createLegacyInline(random) };
    if (chance(random, ODDS.align)) {
        block.align = pick(random, LEGACY_ALIGNMENTS);
    }

    return block;
};

const createLegacyList = (random: Random, depth: number): LegacyElement => {
    const items: LegacyElement[] = [];

    const count = integer(random, 1, 2);

    for (let index = 0; index < count; index++) {
        const children: LegacyNode[] = [];
        const kind = pickWeighted(random, LEGACY_LIST_ITEM_WEIGHTS);

        if (chance(random, ODDS.emptyListItem)) {
            items.push({ type: 'li', children });
            continue;
        }

        switch (kind) {
            case 'inline': {
                children.push(...createLegacyInline(random));
                break;
            }
            case 'textBlock': {
                children.push(createLegacyTextBlock(random, 'lic'));
                break;
            }
            case 'textBlockWithSublist': {
                children.push(createLegacyTextBlock(random, 'lic'));
                if (depth < MAX_LIST_DEPTH) {
                    children.push(createLegacyList(random, depth + 1));
                }

                break;
            }
        }

        items.push({ type: 'li', children });
    }

    return { type: pick(random, LEGACY_LIST_TYPES), children: items };
};

const createLegacyCheckRun = (random: Random): LegacyElement[] => {
    const length = integer(random, 1, 4);
    const items: LegacyElement[] = [];
    let previousIndent = BASE_CHECK_INDENT;

    for (let index = 0; index < length; index++) {
        const item: LegacyElement = { type: 'checkbox-item', children: createLegacyInline(random) };
        let indent = BASE_CHECK_INDENT;

        // The reader accepts an item at most one level deeper than the item before it, and the first at the base.
        if (index > 0 && chance(random, ODDS.indent)) {
            indent = integer(random, BASE_CHECK_INDENT, Math.min(previousIndent + 1, MAX_INDENT));
        }

        if (indent > BASE_CHECK_INDENT) {
            item.indent = indent;
        }

        if (chance(random, ODDS.checked)) {
            item.checked = true;
        }

        if (chance(random, ODDS.checkItemAlign)) {
            item.align = pick(random, LEGACY_ALIGNMENTS);
        }

        items.push(item);
        previousIndent = indent;
    }

    return items;
};

const createLegacyBlocks = (random: Random): LegacyElement[] => {
    switch (pickWeighted(random, LEGACY_BLOCK_WEIGHTS)) {
        case 'emptyList': {
            return [{ type: pick(random, LEGACY_LIST_TYPES), children: [] }];
        }
        case 'paragraph': {
            return [createLegacyTextBlock(random, 'p')];
        }
        case 'textStyle': {
            return [createLegacyTextBlock(random, pick(random, TEXT_STYLE_NAME_LIST))];
        }
        case 'quote': {
            return [createLegacyTextBlock(random, 'quote')];
        }
        case 'list': {
            return [createLegacyList(random, 0)];
        }
        case 'checkRun': {
            return createLegacyCheckRun(random);
        }
    }
};

const createLegacyTree = (random: Random): LegacyRichTextTree => {
    const tree: LegacyRichTextTree = [];

    const count = integer(random, 1, 4);

    for (let index = 0; index < count; index++) {
        const blocks = createLegacyBlocks(random);

        if (chance(random, ODDS.columnBreak)) {
            blocks[blocks.length - 1]!.breakAfterColumn = pick(random, COLUMN_BREAK_VALUES);
        }

        tree.push(...blocks);
    }

    return tree;
};

const createLink = (random: Random): LinkValue => {
    const appearance = pick(random, LINK_APPEARANCES);
    const href = pick(random, SAFE_URLS);
    let link: LinkValue;
    if (appearance === undefined) {
        link = { href };
    } else {
        link = { href, appearance };
    }

    if (chance(random, ODDS.newTab)) {
        link.openInNewTab = true;
    }

    return link;
};

const createFormatting = (random: Random): FormattedText => {
    const formatting: FormattedText = {};

    for (const mark of TEXT_MARK_KEYS) {
        const isExcluded = EXCLUSIVE_MARKS.includes(mark) && EXCLUSIVE_MARKS.some((other) => other in formatting);
        if (!isExcluded && chance(random, ODDS.mark)) {
            formatting[mark] = true;
        }
    }

    if (chance(random, ODDS.color)) {
        formatting.fontColor = { color: createHexColor(random) };
    }

    if (chance(random, ODDS.link)) {
        formatting.link = createLink(random);
    }

    return formatting;
};

const createMention = (random: Random): MentionInline => {
    const id = pick(random, MENTION_IDS);
    const mention: MentionInline = { type: 'mention', id, username: `@${id}`, name: id };
    const kind = pick(random, MENTION_KINDS);
    if (kind !== undefined) {
        mention.kind = kind;
    }

    return mention;
};

const toggleBold = (formatting: FormattedText): void => {
    if (formatting.bold === true) {
        delete formatting.bold;
    } else {
        formatting.bold = true;
    }
};

/** Text runs, breaks and mentions as the reader gives them: no empty run and no two neighbouring runs alike. */
const createInline = (random: Random): OfficialInline[] => {
    const inline: OfficialInline[] = [];
    let previousFormatting: string | undefined;

    const count = integer(random, 0, 4);

    for (let index = 0; index < count; index++) {
        switch (pickWeighted(random, INLINE_WEIGHTS)) {
            case 'break': {
                inline.push({ type: 'break' });
                previousFormatting = undefined;
                break;
            }
            case 'mention': {
                inline.push(createMention(random));
                previousFormatting = undefined;
                break;
            }
            case 'text': {
                const formatting = createFormatting(random);
                const repeatsPrevious = JSON.stringify(formatting) === previousFormatting;
                if (repeatsPrevious) {
                    toggleBold(formatting);
                }

                inline.push({ text: createText(random, [' ']), ...formatting });
                previousFormatting = JSON.stringify(formatting);
                break;
            }
        }
    }

    return inline;
};

const createParagraph = (random: Random): ParagraphBlock => {
    const paragraph: ParagraphBlock = { type: 'paragraph', children: createInline(random) };
    if (chance(random, ODDS.align)) {
        paragraph.align = pick(random, ALIGNMENTS);
    }

    return paragraph;
};

const createList = (random: Random, depth: number): ListBlock => {
    const items = Array.from({ length: integer(random, 1, 2) }, (): ListItemBlock => {
        const item: ListItemBlock = { type: 'listItem', children: [createParagraph(random)] };
        if (depth < MAX_LIST_DEPTH && chance(random, ODDS.indent)) {
            item.children.push(createList(random, depth + 1));
        }

        return item;
    });

    return { type: pick(random, LIST_TYPES), children: items };
};

const createCheckList = (random: Random, depth: number): CheckListBlock => {
    const items = Array.from({ length: integer(random, 1, 2) }, (): CheckItemBlock => {
        const item: CheckItemBlock = { type: 'checkItem', children: [createParagraph(random)] };
        if (chance(random, ODDS.checked)) {
            item.checked = true;
        }

        if (depth < MAX_INDENT && chance(random, ODDS.indent)) {
            item.children.push(createCheckList(random, depth + 1));
        }

        return item;
    });

    return { type: 'checkList', children: items };
};

const createBlock = (random: Random): RteBlock => {
    switch (pickWeighted(random, BLOCK_WEIGHTS)) {
        case 'paragraph': {
            return createParagraph(random);
        }
        case 'textStyle': {
            return { ...createParagraph(random), type: 'textStyle', style: pick(random, TEXT_STYLE_NAME_LIST) };
        }
        case 'quote': {
            return { ...createParagraph(random), type: 'quote' };
        }
        case 'list': {
            return createList(random, 0);
        }
        case 'checkList': {
            return createCheckList(random, 0);
        }
    }
};

/** A document in the form the reader gives: no two check lists in a row, a column break only between blocks. */
const createDocument = (random: Random): RteDocument => {
    const blocks: RteBlock[] = [];

    const count = integer(random, 1, 4);

    for (let index = 0; index < count; index++) {
        const block = createBlock(random);
        const previous: RteBlock | undefined = blocks[blocks.length - 1];
        if (previous?.type === 'checkList' && block.type === 'checkList') {
            continue;
        }

        if (previous !== undefined && previous.type !== 'columnBreak' && chance(random, ODDS.columnBreak)) {
            blocks.push({ type: 'columnBreak' });
        }

        blocks.push(block);
    }

    return { version: 1, blocks };
};

const collectTypes = (value: unknown): unknown[] => {
    const types: unknown[] = [];
    JSON.stringify(value, (key, nested: unknown) => {
        if (key === 'type') {
            types.push(nested);
        }

        return nested;
    });

    return types;
};

const expectValidDocument = (document: unknown): void => {
    const unknownTypes = collectTypes(document).filter((type) => typeof type !== 'string' || !isReservedType(type));

    expect(validateDocument(document)).toMatchObject({ valid: true });
    expect(unknownTypes).toEqual([]);
};

const read = (value: string) => convertLegacyRichText(value, { resolveMention: resolveEveryMention });

const write = (document: OpenRichTextDocument) => toLegacyRichText(document, { columns: COLUMNS_FOR_EVERY_BREAK });

const expectNumericPaths = (diagnostics: LegacyRichTextDiagnostic<string>[]): void => {
    for (const diagnostic of diagnostics) {
        for (const element of diagnostic.path) {
            expect(typeof element).toBe('number');
        }
    }
};

const SEEDS = Array.from({ length: SEED_COUNT }, (_, index) => index + 1);
const LEGACY_VALUES = SEEDS.map((seed) => JSON.stringify(createLegacyTree(createRandom(seed))));
const DOCUMENTS = SEEDS.map((seed) => createDocument(createRandom(seed + DOCUMENT_SEED_OFFSET)));
const EXACT_READ_SEEDS = SEEDS.filter((seed) => read(LEGACY_VALUES[seed - 1]!).outcome === 'exact');
const EXACT_WRITE_SEEDS = SEEDS.filter((seed) => write(DOCUMENTS[seed - 1]!).outcome === 'exact');
const EXACT_ROW_DOCUMENTS = readAllRows()
    .filter((row) => 'legacy' in row && row.legacy !== undefined && row.outcome === undefined)
    .map((row) => ({ id: row.id, document: { version: 1, blocks: row.document } }));

describe('legacy rich text properties over generated legacy trees', () => {
    it.each(SEEDS)('should give the same results twice for the tree of seed %i', (seed) => {
        const value = LEGACY_VALUES[seed - 1]!;
        const converted = read(value);

        expect(JSON.stringify(read(value))).toBe(JSON.stringify(converted));
        expect(JSON.stringify(toLegacyPlainText(value, { mentionText }))).toBe(
            JSON.stringify(toLegacyPlainText(value, { mentionText })),
        );
        if (converted.document !== null) {
            expect(JSON.stringify(write(converted.document))).toBe(JSON.stringify(write(converted.document)));
        }
    });

    it.each(EXACT_READ_SEEDS)(
        'should write the exact read of seed %i in a normal form that reads and writes to itself',
        (seed) => {
            const converted = read(LEGACY_VALUES[seed - 1]!);
            if (converted.outcome !== 'exact') {
                expect.unreachable(`The read of seed ${seed} is ${converted.outcome}`);
            }

            const written = write(converted.document);
            if (written.outcome !== 'exact') {
                expect.unreachable(`The write of the read of seed ${seed} is ${written.outcome}`);
            }

            const reread = read(JSON.stringify(written.value));
            if (reread.outcome !== 'exact') {
                expect.unreachable(`The read of the write of seed ${seed} is ${reread.outcome}`);
            }

            expect(write(reread.document)).toStrictEqual(written);
        },
    );

    it.each(EXACT_READ_SEEDS)('should read the tree of seed %i as a valid document of known types', (seed) => {
        const converted = read(LEGACY_VALUES[seed - 1]!);
        if (converted.outcome !== 'exact') {
            expect.unreachable(`The read of seed ${seed} is ${converted.outcome}`);
        }

        expectValidDocument(converted.document);
    });

    it.each(SEEDS)('should leave the unsafe scheme out of the read of the tree of seed %i', (seed) => {
        expect(JSON.stringify(read(LEGACY_VALUES[seed - 1]!))).not.toContain(UNSAFE_SCHEME);
    });

    it.each(SEEDS)('should leave the unsafe scheme out of the write of the read of the tree of seed %i', (seed) => {
        const converted = read(LEGACY_VALUES[seed - 1]!);
        if (converted.document === null) {
            return;
        }

        expect(JSON.stringify(write(converted.document))).not.toContain(UNSAFE_SCHEME);
    });

    it.each(SEEDS)('should give only numbers in the diagnostic paths of the read and write of seed %i', (seed) => {
        const converted = read(LEGACY_VALUES[seed - 1]!);

        expectNumericPaths(converted.diagnostics);
        if (converted.document !== null) {
            expectNumericPaths(write(converted.document).diagnostics);
        }
    });

    it('should read enough generated trees exactly for the properties to hold over many of them', () => {
        expect(EXACT_READ_SEEDS.length).toBeGreaterThanOrEqual(MIN_EXACT_COUNT);
    });
});

describe('legacy rich text properties over generated documents', () => {
    it.each(EXACT_WRITE_SEEDS)(
        'should read the exact write of the document of seed %i back as the document',
        (seed) => {
            const document = DOCUMENTS[seed - 1]!;
            const written = write(document);
            if (written.outcome !== 'exact') {
                expect.unreachable(`The write of the document of seed ${seed} is ${written.outcome}`);
            }

            expect(read(JSON.stringify(written.value))).toStrictEqual({ outcome: 'exact', document, diagnostics: [] });
        },
    );

    it.each(SEEDS)(
        'should give only numbers in the diagnostic paths of the write of the document of seed %i',
        (seed) => {
            expectNumericPaths(write(DOCUMENTS[seed - 1]!).diagnostics);
        },
    );

    it('should write enough generated documents exactly for the properties to hold over many of them', () => {
        expect(EXACT_WRITE_SEEDS.length).toBeGreaterThanOrEqual(MIN_EXACT_COUNT);
    });
});

describe('legacy rich text exact rows', () => {
    it.each(EXACT_ROW_DOCUMENTS)(
        'should state a valid document of known types in the exact row $id',
        ({ document }) => {
            expectValidDocument(document);
        },
    );
});

describe('inactive column break across edits', () => {
    const INACTIVE_BREAK_STORED: LegacyRichTextTree = [
        { type: 'p', breakAfterColumn: 'inactive', children: [{ text: 'Lorem' }] },
        { type: 'p', children: [{ text: 'ipsum' }] },
    ];
    const FIRST_EDIT_TEXT = 'Lorem dolor';
    const SECOND_EDIT_TEXT = 'ipsum sit';

    const reopen = (tree: LegacyRichTextTree): RteDocument => {
        const result = read(JSON.stringify(tree));
        if (result.outcome !== 'exact') {
            throw new Error(`Expected an exact read, got ${result.outcome}`);
        }

        expectValidDocument(result.document);

        return result.document;
    };

    const save = (document: RteDocument): LegacyRichTextTree => {
        const result = toLegacyRichText(document);
        if (result.outcome !== 'exact') {
            throw new Error(`Expected an exact write, got ${result.outcome}`);
        }

        return result.value;
    };

    const setBlockText = (document: RteDocument, blockIndex: number, text: string): RteDocument => {
        const blocks = document.blocks.map((block, index) => {
            if (index !== blockIndex || block.type !== 'paragraph') {
                return block;
            }

            return { ...block, children: [{ text }] };
        });

        return { ...document, blocks };
    };

    it('should keep an inactive column break exact and editable through save, reopen and a second edit', () => {
        const opened = reopen(INACTIVE_BREAK_STORED);
        const firstSave = save(setBlockText(opened, 0, FIRST_EDIT_TEXT));
        const reopened = reopen(firstSave);
        const secondSave = save(setBlockText(reopened, 1, SECOND_EDIT_TEXT));

        expect(opened.blocks[0]).toMatchObject({ type: 'paragraph', breakAfterColumn: 'inactive' });
        expect(firstSave).toEqual([
            { type: 'p', breakAfterColumn: 'inactive', children: [{ text: FIRST_EDIT_TEXT }] },
            { type: 'p', children: [{ text: 'ipsum' }] },
        ]);
        expect(reopened.blocks[0]).toMatchObject({ type: 'paragraph', breakAfterColumn: 'inactive' });
        expect(secondSave).toEqual([
            { type: 'p', breakAfterColumn: 'inactive', children: [{ text: FIRST_EDIT_TEXT }] },
            { type: 'p', children: [{ text: SECOND_EDIT_TEXT }] },
        ]);
        expect(reopen(secondSave)).toEqual(setBlockText(reopened, 1, SECOND_EDIT_TEXT));
    });
});
