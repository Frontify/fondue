/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type Node as PmNode, type ResolvedPos } from 'prosemirror-model';
import { AllSelection, NodeSelection, type Selection, TextSelection } from 'prosemirror-state';
import { CellSelection } from 'prosemirror-tables';
import { vi } from 'vitest';

import {
    buildPluginRegistry,
    defineBlock,
    defineContent,
    defineInline,
    defineMark,
    definePlugin,
    type PasteHandler,
    type RteBlockNode,
    type RteDocumentOf,
    type RteMarkPatternTrim,
    type RtePlugin,
} from '#/core';
import { type MountedDocument, type MountOptions } from '#/editor/port';
import { defaultPlugins } from '#/plugins';

import { mountEditorForTests } from '../editing';

/**
 * Test-only: the editor as `mountDocument` mounts it, with the view handed out
 * so a spec can place the selection and type as the engine's input handling
 * does. Portals go to a shell that renders none of them; node views have specs
 * of their own.
 */

const mounted: MountedDocument[] = [];

/** A selection of the grid slots from the one starting at `anchor` to the one starting at `head`. */
export const slotSelection = (doc: PmNode, anchor: number, head = anchor): Selection =>
    CellSelection.create(doc, anchor, head);

/** Destroy every editor `editorWith` mounted. Call it from `afterEach`. */
export const destroyEditors = (): void => {
    for (const editor of mounted.splice(0)) {
        editor.destroy();
    }
    window.document.body.replaceChildren();
};

/** Where a stretch of text sits in the engine's document. Inline atoms count as one character. */
const findText = (doc: PmNode, needle: string): { from: number; to: number } => {
    let found: { from: number; to: number } | null = null;
    doc.descendants((node, pos) => {
        if (found !== null) {
            return false;
        }
        if (!node.isTextblock) {
            return true;
        }
        const positions: number[] = [];
        let text = '';
        let start = pos + 1;
        for (let childIndex = 0; childIndex < node.childCount; childIndex++) {
            const child = node.child(childIndex);
            const content = child.isText ? (child.text ?? '') : '￼';
            for (let index = 0; index < content.length; index++) {
                text += content.charAt(index);
                positions.push(start + index);
            }
            start += child.nodeSize;
        }
        const index = text.indexOf(needle);
        const first = positions[index];
        const last = positions[index + needle.length - 1];
        if (index >= 0 && first !== undefined && last !== undefined) {
            found = { from: first, to: last + 1 };
        }
        return false;
    });
    if (found === null) {
        throw new Error(`"${needle}" is not in the document`);
    }
    return found;
};

/** The start of the first occurrence of `text`, resolved so the blocks around it can be read. */
const resolveTextStart = (doc: PmNode, text: string): ResolvedPos => doc.resolve(findText(doc, text).from);

/**
 * A block as a spec writes it: the plugin's own attributes sit flat on it, which
 * the open `RteBlockNode` cannot name.
 */
export type BlockInput = RteBlockNode | (Record<string, unknown> & { type: string });

/** Shipped plugins by id, taken from `defaultPlugins` — the one plugin import this folder may make. */
export const shipped = (...ids: string[]): RtePlugin[] => defaultPlugins.filter((plugin) => ids.includes(plugin.id));

export const editorWith = (
    plugins: readonly RtePlugin[],
    blocks: BlockInput[],
    options: Partial<Pick<MountOptions, 'placeholder' | 'attributes'>> = {},
) => {
    const container = window.document.createElement('div');
    window.document.body.append(container);
    const onDocChange = vi.fn<(doc: RteDocumentOf) => void>();

    const { mounted: editor, view } = mountEditorForTests({
        container,
        initialDoc: { version: 1, blocks: blocks as RteBlockNode[] },
        registry: buildPluginRegistry(plugins),
        placeholder: options.placeholder ?? '',
        attributes: options.attributes ?? {},
        placeholderClassName: 'placeholder',
        onDocChange,
        onDocApplied: () => {},
        onStateChange: () => {},
        viewPortals: { set: () => {}, delete: () => {} },
    });
    mounted.push(editor);
    const { api } = editor.handle;

    const setSelection = (from: number, to = from): void => {
        view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, from, to)));
    };

    const selectNodeAt = (pos: number): void => {
        view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, pos)));
    };

    const typeInOneInput = (text: string): void => {
        const { from, to } = view.state.selection;
        const insert = () => view.state.tr.insertText(text, from, to);
        const handled = view.someProp('handleTextInput', (handle) => handle(view, from, to, text, insert));
        if (handled !== true) {
            view.dispatch(insert());
        }
    };

    return {
        api,
        view,
        editor,
        onDocChange,
        /** The blocks of the document last reported to the host, or null when nothing was. */
        stored: (): RteBlockNode[] | null => onDocChange.mock.lastCall?.[0].blocks ?? null,
        /** Select the first occurrence of `text`. */
        select: (text: string): void => {
            const { from, to } = findText(view.state.doc, text);
            setSelection(from, to);
        },
        /** Select from the start of `first` to the end of `last`, across blocks. */
        selectBetween: (first: string, last: string): void => {
            setSelection(findText(view.state.doc, first).from, findText(view.state.doc, last).to);
        },
        /** Select the whole document, as Select All does. */
        selectAll: (): void => {
            view.dispatch(view.state.tr.setSelection(new AllSelection(view.state.doc)));
        },
        /** Select from the end of `last` back to the start of `first`, so the anchor is after the head. */
        selectBackwards: (first: string, last: string): void => {
            setSelection(findText(view.state.doc, last).to, findText(view.state.doc, first).from);
        },
        /** Select the text block (a paragraph, a heading) holding the first occurrence of `text`, as a node. */
        selectBlock: (text: string): void => {
            selectNodeAt(resolveTextStart(view.state.doc, text).before());
        },
        /** Select, as a node, the innermost ancestor of type `type` around the first occurrence of `text`. */
        selectEnclosing: (text: string, type: string): void => {
            const $text = resolveTextStart(view.state.doc, text);

            for (let depth = $text.depth; depth > 0; depth--) {
                if ($text.node(depth).type.name === type) {
                    selectNodeAt($text.before(depth));
                    return;
                }
            }

            throw new Error(`"${text}" is not inside a ${type}`);
        },
        /** Select, as a node, the outermost ancestor of type `type` around the first occurrence of `text`. */
        selectOutermost: (text: string, type: string): void => {
            const $text = resolveTextStart(view.state.doc, text);

            for (let depth = 1; depth <= $text.depth; depth++) {
                if ($text.node(depth).type.name === type) {
                    selectNodeAt($text.before(depth));
                    return;
                }
            }

            throw new Error(`"${text}" is not inside a ${type}`);
        },
        /** Select, as a node, the block at `index` of the document, counted from 0. */
        selectDocumentBlock: (index: number): void => {
            let pos = 0;

            for (let child = 0; child < index; child++) {
                pos += view.state.doc.child(child).nodeSize;
            }

            selectNodeAt(pos);
        },
        /** Select, as a node, the inline element that directly follows the first occurrence of `text`. */
        selectNodeAfter: (text: string): void => {
            selectNodeAt(findText(view.state.doc, text).to);
        },
        caretBefore: (text: string): void => setSelection(findText(view.state.doc, text).from),
        caretAfter: (text: string): void => setSelection(findText(view.state.doc, text).to),
        /** Type character by character, through the engine's text-input handling as a keypress would. */
        type: (text: string): void => {
            for (const character of text) {
                typeInOneInput(character);
            }
        },
        /** Type `text` as one input, as a browser reports batched typing, dictation or autocorrect. */
        typeInOneInput,
        /** Paste HTML, as the engine reads a paste from the clipboard. */
        pasteHTML: (html: string): boolean => view.pasteHTML(html),
        /** Paste text (and HTML, when given) with a clipboard that holds them, as a paste event carries it. */
        paste: (plain: string, html: string | null = null): boolean => {
            const data: Record<string, string> = { 'text/plain': plain, 'text/html': html ?? '' };
            const event = {
                clipboardData: { getData: (type: string) => data[type] ?? '' },
                preventDefault: () => {},
            } as unknown as ClipboardEvent;
            return html === null ? view.pasteText(plain, event) : view.pasteHTML(html, event);
        },
    };
};

export const paragraph = (...children: Record<string, unknown>[]): RteBlockNode =>
    ({ type: 'paragraph', children }) as RteBlockNode;

export const text = (value: string, marks: Record<string, unknown> = {}): Record<string, unknown> => ({
    text: value,
    ...marks,
});

const TOKEN_PATTERN = /tok:[^\s]+/;

export const TOKEN_TRIM: RteMarkPatternTrim = {
    punctuation: /[.,;:!?"'”’]+/,
    pairs: { ')': '(', ']': '[', '}': '{', '>': '<' },
};

export type TokenValue = { id: string };

export const token = (value: string, id = value): Record<string, unknown> => text(value, { token: { id } });

export type TokenPluginOptions = {
    /** Leave out for a rule that trims nothing. */
    trim?: RteMarkPatternTrim;
    pattern?: RegExp;
    /** Tokens the rule refuses, which stay as typed. */
    refuses?: (value: string) => boolean;
    onPaste?: PasteHandler;
};

/** Stands in for a shipped feature, so engine specs go through the contract alone. */
export const tokenPlugin = ({
    trim,
    pattern = TOKEN_PATTERN,
    refuses = () => false,
    onPaste,
}: TokenPluginOptions = {}): RtePlugin =>
    definePlugin({
        id: 'token',
        content: defineContent({
            marks: {
                token: defineMark<TokenValue>({
                    inclusive: false,
                    toHtml: ({ id }) => ({ tag: 'a', attrs: { 'data-token': id }, children: true }),
                    parse: [
                        {
                            tag: 'a[data-token]',
                            value: (element) => ({ id: element.dataset.token ?? '' }),
                        },
                    ],
                }),
            },
        }),
        inputRules: [
            {
                kind: 'markPattern',
                pattern,
                mark: 'token',
                trim,
                value: (value) => {
                    if (refuses(value)) {
                        return null;
                    }
                    return { id: value };
                },
            },
        ],
        onPaste,
    });

/** An inline element like a mention, which the shipped one needs options for. */
export const tagPlugin: RtePlugin = definePlugin({
    id: 'tag',
    content: defineContent({
        inlines: {
            tag: defineInline<{ name: string }>({
                toHtml: ({ name }) => ({ tag: 'span', children: name }),
                parse: [],
            }),
        },
    }),
});

/** A block of code typed with a fence of three backticks: the engine reads the `code` content, not which plugin declares it. */
export const preformattedPlugin: RtePlugin = definePlugin({
    id: 'preformatted',
    content: defineContent({
        blocks: {
            preformatted: defineBlock({
                content: 'code',
                toHtml: () => ({ tag: 'pre', children: true }),
                parse: [{ tag: 'pre' }],
            }),
        },
    }),
    inputRules: [{ kind: 'block', match: '``` ', block: 'preformatted' }],
});
