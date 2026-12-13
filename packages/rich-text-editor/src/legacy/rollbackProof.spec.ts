/* (c) Copyright Frontify Ltd., all rights reserved. */

// @vitest-environment happy-dom

import {
    BoldPlugin,
    EmojiPlugin,
    ItalicPlugin,
    LinkPlugin,
    MentionableCategory,
    MentionPlugin,
    PaddingSizes,
    ParagraphPlugin,
    PluginComposer,
    Position,
    RichTextEditor,
    type RichTextEditorProps,
    serializeRawToHtmlAsync,
    TextStylePlugin,
    UnorderedListPlugin,
} from '@frontify/fondue-rte';
import { act, render, waitFor } from '@testing-library/react';
import { createElement } from 'react';
import { describe, expect, it, type Mock, vi } from 'vitest';

import { type RteBlock } from '../documentFormat';

import { convertLegacyRichText } from './convertLegacyRichText';
import { isLegacyText } from './legacyNode';
import { toLegacyRichText } from './toLegacyRichText';
import {
    type ConvertLegacyRichTextResult,
    type LegacyElement,
    type LegacyNode,
    type LegacyRichTextTree,
    type ResolveMention,
    type ToLegacyRichTextResult,
} from './types';
import { LINE_BREAK } from './vocabulary';

const PROOF_CASE_PATH_PATTERN = /^\.\/(proofCases\/.+)\.json$/;

// The rule list lives outside this repository, so the ids of the proof rules are copied here.
const PROOF_RULE_IDS = ['proof-rollback-legacy-editor', 'proof-editor-probe-same-line-types'] as const;

type ProofCaseFile = { rule: (typeof PROOF_RULE_IDS)[number]; description: string };

type Mentionable = { id: string; name: string };

type ValueChanged = NonNullable<RichTextEditorProps['onValueChanged']>;

type RollbackProbeFile = ProofCaseFile & { stored: LegacyRichTextTree };
type ConvertOutcome = ConvertLegacyRichTextResult['outcome'];
/** A normalized case pins the legacy display markup it writes, because that markup differs from the original's. */
type StoredRollbackOutcome =
    | { convertOutcome: Exclude<ConvertOutcome, 'normalized'> }
    | { convertOutcome: 'normalized'; expectedDisplay: string };
type StoredRollbackFile = RollbackProbeFile &
    StoredRollbackOutcome & {
        toLegacyOutcome: ToLegacyRichTextResult['outcome'];
        mentionedUserIds: string[];
    };
/** A document of the new format and the legacy tree it writes, for content that never was a legacy tree. */
type DocumentRollbackFile = ProofCaseFile & {
    document: RteBlock[];
    written: LegacyRichTextTree;
    mentionedUserIds: string[];
};
type RollbackFile = StoredRollbackFile | DocumentRollbackFile;

const ADA: Mentionable = { id: 'user-1', name: 'Ada Lovelace' };
const GRACE: Mentionable = { id: 'user-2', name: 'Grace Hopper' };
const DESIGN_TEAM: Mentionable = { id: 'group-1', name: 'Design Team' };
const USERS = [ADA, GRACE];
const MENTIONABLES = [...USERS, DESIGN_TEAM];

const MENTION_TYPE = 'mention';
const COMMENT_FONT_SIZE = '13px';
const COMMENT_LINE_HEIGHT = '16px';
const PLAIN_TEXT_SEPARATOR = ' ';
const EDITOR_SETTLE_MS = 50;
const UNPADDED_MENTION_ID = 'unpadded-mention';
const LEAF_SPLIT_CASE_ID = 'proofCases/rollback/leaves-differing-by-body-text-style';
// Convert merges the leaves of that case, and the server joins leaves with a space, so its plain text loses one space.
const LEAF_SPLIT_ORIGINAL_PLAIN_TEXT = 'Lorem  ipsum';
const LEAF_SPLIT_ROLLBACK_PLAIN_TEXT = 'Lorem ipsum';

/** Gives each case the id of its path and checks that its rule is one of the proof rule ids. */
const readProofCases = <TFile extends ProofCaseFile>(files: Record<string, TFile>): ({ id: string } & TFile)[] => {
    return Object.entries(files).map(([path, file]) => {
        const id = PROOF_CASE_PATH_PATTERN.exec(path)?.[1];
        if (id === undefined) {
            throw new Error(`Proof case path ${path} does not match`);
        }

        if (!PROOF_RULE_IDS.includes(file.rule)) {
            throw new Error(`Proof case ${id}: the rule ${file.rule} is not one of the proof rule ids`);
        }

        return { id, ...file };
    });
};

// The corpus files are this suite's own data, so a file that differs from its type fails the assertions that read it.
const ROLLBACK_FILES = readProofCases(
    import.meta.glob<RollbackFile>('./proofCases/rollback/*.json', { eager: true, import: 'default' }),
);
const ROLLBACK_CASES = ROLLBACK_FILES.filter((file) => 'stored' in file);
const DOCUMENT_ROLLBACK_CASES = ROLLBACK_FILES.filter((file) => 'document' in file);
const ROLLBACK_PROBE_CASES = readProofCases(
    import.meta.glob<RollbackProbeFile>('./proofCases/editor-probe/*.json', { eager: true, import: 'default' }),
);
const LEAF_SPLIT_CASE = ROLLBACK_CASES.find((rollbackCase) => rollbackCase.id === LEAF_SPLIT_CASE_ID);
// Replacing the editor content with an empty tree inserts nothing, so the editor reports no value.
const NON_EMPTY_CASES = ROLLBACK_CASES.filter((rollbackCase) => rollbackCase.stored.length > 0);
const EMPTY_CASES = ROLLBACK_CASES.filter((rollbackCase) => rollbackCase.stored.length === 0);
const SAME_LEAF_SPLIT_CASES = ROLLBACK_CASES.filter((rollbackCase) => rollbackCase.id !== LEAF_SPLIT_CASE_ID);

// The comment editor's plugin set, without the blur and focus behaviour that does not touch the value.
const createCommentPlugins = (): PluginComposer => {
    return new PluginComposer()
        .setPlugin([
            new MentionPlugin({
                mentionableItems: USERS.map((user) => ({
                    data: { id: user.id, category: MentionableCategory.USER },
                    key: user.id,
                    text: user.name,
                })),
            }),
        ])
        .setPlugin([new BoldPlugin(), new ItalicPlugin(), new UnorderedListPlugin({ isSoftBreak: true })])
        .setPlugin([new EmojiPlugin(), new LinkPlugin()])
        .setPlugin([
            new TextStylePlugin({
                showIn: [],
                textStyles: [
                    new ParagraphPlugin({ styles: { fontSize: COMMENT_FONT_SIZE, lineHeight: COMMENT_LINE_HEIGHT } }),
                ],
            }),
        ]);
};

const resolveFromDirectory: ResolveMention = (_kind, id) => {
    const mentionable = MENTIONABLES.find((candidate) => candidate.id === id);
    if (mentionable === undefined) {
        return { status: 'unresolved' };
    }

    return { status: 'resolved', username: mentionable.name, name: mentionable.name };
};

const mention = (mentionable: Mentionable, category: MentionableCategory): LegacyElement => ({
    id: mentionable.id,
    type: MENTION_TYPE,
    value: mentionable.name,
    category,
    children: [{ text: '' }],
});

// Positive control: a mention without Slate's empty leaves around it, which the editor pads.
const UNPADDED_MENTION_TREE: LegacyRichTextTree = [{ type: 'p', children: [mention(ADA, MentionableCategory.USER)] }];
const PADDED_MENTION_TREE: LegacyRichTextTree = [
    { type: 'p', children: [{ text: '' }, mention(ADA, MentionableCategory.USER), { text: '' }] },
];

const convertStored = (tree: LegacyRichTextTree): ConvertLegacyRichTextResult => {
    return convertLegacyRichText(JSON.stringify(tree), { resolveMention: resolveFromDirectory });
};

const writeBack = (converted: ConvertLegacyRichTextResult): ToLegacyRichTextResult => {
    if (converted.document === null) {
        throw new Error(`An ${converted.outcome} conversion has no document to write back`);
    }

    return toLegacyRichText(converted.document);
};

const writtenTree = (tree: LegacyRichTextTree): LegacyRichTextTree => {
    const written = writeBack(convertStored(tree));
    if (written.outcome !== 'exact') {
        throw new Error('The converted document has no exact legacy tree');
    }

    return written.value;
};

type MentionElement = LegacyElement & { type: typeof MENTION_TYPE };

const isMention = (node: LegacyNode): node is MentionElement => !isLegacyText(node) && node.type === MENTION_TYPE;

/** The nodes in document order, where a mention is one node and its empty leaf is left out. */
const flattenNodes = (tree: LegacyNode[]): LegacyNode[] => {
    return tree.flatMap((node) => {
        if (isLegacyText(node) || isMention(node)) {
            return [node];
        }

        return [node, ...flattenNodes(node.children)];
    });
};

// Mirrors the server, which notifies the users a comment mentions.
const extractMentionedUserIds = (tree: LegacyNode[]): unknown[] => {
    return flattenNodes(tree)
        .filter(isMention)
        .filter((node) => node.category === MentionableCategory.USER)
        .map((node) => node.id);
};

// Mirrors the server, which writes the plain text of a comment into notifications.
const serializeToPlainText = (tree: LegacyNode[]): string => {
    const parts = flattenNodes(tree).flatMap((node) => {
        if (isLegacyText(node)) {
            return [node.text];
        }

        if (isMention(node)) {
            return [`@${String(node.value)}`];
        }

        return [];
    });

    return parts.join(PLAIN_TEXT_SEPARATOR).trim();
};

/** The values of the mentions, which the display shows as their text. */
const collectMentionValues = (tree: LegacyNode[]): unknown[] => {
    return flattenNodes(tree)
        .filter(isMention)
        .map((node) => node.value);
};

/** The lines of the text leaves outside mentions, which the display shows as written. */
const collectShownLines = (tree: LegacyNode[]): string[] => {
    return flattenNodes(tree)
        .filter(isLegacyText)
        .flatMap((node) => node.text.split(LINE_BREAK))
        .filter((line) => line !== '');
};

const toLegacyHtml = (tree: LegacyRichTextTree): Promise<string> => {
    return serializeRawToHtmlAsync(JSON.stringify(tree), createCommentPlugins());
};

const renderCommentEditor = (id: string, tree: LegacyRichTextTree): Mock<ValueChanged> => {
    const onValueChanged = vi.fn<ValueChanged>();

    render(
        createElement(RichTextEditor, {
            id,
            value: JSON.stringify(tree),
            onValueChanged,
            plugins: createCommentPlugins(),
            padding: PaddingSizes.Small,
            position: Position.BOTTOM,
            updateValueOnChange: true,
        }),
    );

    return onValueChanged;
};

const expectSettledValue = async (onValueChanged: Mock<ValueChanged>, expected: LegacyRichTextTree): Promise<void> => {
    await waitFor(() => {
        expect(onValueChanged).toHaveBeenLastCalledWith(expected);
    });
    const settledCallCount = onValueChanged.mock.calls.length;

    await act(() => new Promise((resolve) => setTimeout(resolve, EDITOR_SETTLE_MS)));

    expect(onValueChanged).toHaveBeenCalledTimes(settledCallCount);
};

describe('rollback of comments to the legacy editor', () => {
    it('should find the rollback cases', () => {
        expect(ROLLBACK_CASES.length).toBeGreaterThan(0);
        expect(NON_EMPTY_CASES.length).toBeGreaterThan(0);
        expect(EMPTY_CASES.length).toBeGreaterThan(0);
        expect(SAME_LEAF_SPLIT_CASES.length).toBeGreaterThan(0);
        expect(DOCUMENT_ROLLBACK_CASES.length).toBeGreaterThan(0);
        expect(ROLLBACK_PROBE_CASES.length).toBeGreaterThan(0);
        expect(LEAF_SPLIT_CASE).toBeDefined();
    });

    describe('convert and write outcomes', () => {
        for (const { id, description, stored, convertOutcome, toLegacyOutcome } of ROLLBACK_CASES) {
            it(`should convert ${description} as ${convertOutcome} and write it back as ${toLegacyOutcome} (${id})`, () => {
                const converted = convertStored(stored);

                expect(converted.outcome).toBe(convertOutcome);
                expect(writeBack(converted).outcome).toBe(toLegacyOutcome);
            });
        }

        for (const { id, document, written } of DOCUMENT_ROLLBACK_CASES) {
            it(`should write the document exactly as the written tree and read that back as the document (${id})`, () => {
                expect(toLegacyRichText({ version: 1, blocks: document })).toStrictEqual({
                    outcome: 'exact',
                    value: written,
                    diagnostics: [],
                });
                expect(convertStored(written)).toStrictEqual({
                    outcome: 'exact',
                    document: { version: 1, blocks: document },
                    diagnostics: [],
                });
            });
        }
    });

    describe('legacy display', () => {
        for (const rollbackCase of NON_EMPTY_CASES) {
            const { id, description, stored } = rollbackCase;

            if (rollbackCase.convertOutcome === 'normalized') {
                const { expectedDisplay } = rollbackCase;
                it(`should show ${description} in the legacy display with the pinned markup and every original line (${id})`, async () => {
                    const writtenHtml = await toLegacyHtml(writtenTree(stored));

                    expect(writtenHtml).not.toBe('');
                    expect(writtenHtml).toBe(expectedDisplay);
                    for (const line of collectShownLines(stored)) {
                        expect(writtenHtml).toContain(line);
                    }
                });
                continue;
            }

            it(`should show ${description} in the legacy display as the original does (${id})`, async () => {
                const originalHtml = await toLegacyHtml(stored);
                const writtenHtml = await toLegacyHtml(writtenTree(stored));

                expect(writtenHtml).not.toBe('');
                expect(writtenHtml).toBe(originalHtml);
                for (const line of collectShownLines(stored)) {
                    expect(writtenHtml).toContain(line);
                }
            });
        }

        for (const { id, description, stored } of EMPTY_CASES) {
            it(`should show ${description} in the legacy display as nothing, as the original does (${id})`, async () => {
                const originalHtml = await toLegacyHtml(stored);
                const writtenHtml = await toLegacyHtml(writtenTree(stored));

                expect(originalHtml).toBe('');
                expect(writtenHtml).toBe(originalHtml);
            });
        }

        for (const { id, written } of DOCUMENT_ROLLBACK_CASES) {
            it(`should show the written tree in the legacy display with its text and mentions (${id})`, async () => {
                const writtenHtml = await toLegacyHtml(written);
                const mentionValues = collectMentionValues(written);

                expect(writtenHtml).not.toBe('');
                expect(mentionValues).not.toEqual([]);
                for (const shown of [...collectShownLines(written), ...mentionValues]) {
                    expect(writtenHtml).toContain(shown);
                }
            });
        }
    });

    describe('legacy comment editor', () => {
        it('should report the padded tree for a mention without empty leaves in the legacy comment editor', async () => {
            const onValueChanged = renderCommentEditor(UNPADDED_MENTION_ID, UNPADDED_MENTION_TREE);

            await expectSettledValue(onValueChanged, PADDED_MENTION_TREE);
        });

        for (const { id, description, stored } of NON_EMPTY_CASES) {
            it(`should report the written tree of ${description} unchanged in the legacy comment editor (${id})`, async () => {
                const written = writtenTree(stored);
                const onValueChanged = renderCommentEditor(id, written);

                await expectSettledValue(onValueChanged, written);
            });
        }

        for (const { id, description, stored } of ROLLBACK_PROBE_CASES) {
            it(`should keep ${description} without empty leaves around it in the legacy comment editor (${id})`, async () => {
                const onValueChanged = renderCommentEditor(id, stored);

                await expectSettledValue(onValueChanged, stored);
            });
        }
    });

    describe('server mirror', () => {
        for (const { id, description, stored, mentionedUserIds } of ROLLBACK_CASES) {
            it(`should extract the mentioned user ids ${JSON.stringify(mentionedUserIds)} of ${description} from the stored and the written tree with the mirror of the server (${id})`, () => {
                expect(extractMentionedUserIds(stored)).toEqual(mentionedUserIds);
                expect(extractMentionedUserIds(writtenTree(stored))).toEqual(mentionedUserIds);
            });
        }

        for (const { id, written, mentionedUserIds } of DOCUMENT_ROLLBACK_CASES) {
            it(`should extract the mentioned user ids ${JSON.stringify(mentionedUserIds)} from the written tree with the mirror of the server (${id})`, () => {
                expect(extractMentionedUserIds(written)).toEqual(mentionedUserIds);
            });
        }

        for (const { id, description, stored } of SAME_LEAF_SPLIT_CASES) {
            it(`should give the written tree of ${description} the plain text of the stored tree with the mirror of the server (${id})`, () => {
                expect(serializeToPlainText(writtenTree(stored))).toEqual(serializeToPlainText(stored));
            });
        }

        it('should give the mirror of the plain text of the server one space fewer for the written tree of the leaves that differ by text style', async () => {
            if (LEAF_SPLIT_CASE === undefined) {
                expect.unreachable(`The case ${LEAF_SPLIT_CASE_ID} is missing`);
            }

            const { stored } = LEAF_SPLIT_CASE;
            const written = writtenTree(stored);
            const originalHtml = await toLegacyHtml(stored);
            const writtenHtml = await toLegacyHtml(written);

            expect(serializeToPlainText(stored)).toBe(LEAF_SPLIT_ORIGINAL_PLAIN_TEXT);
            expect(serializeToPlainText(written)).toBe(LEAF_SPLIT_ROLLBACK_PLAIN_TEXT);
            expect(writtenHtml).toBe(originalHtml);
            expect(writtenHtml).toContain(LEAF_SPLIT_ROLLBACK_PLAIN_TEXT);
        });
    });
});
