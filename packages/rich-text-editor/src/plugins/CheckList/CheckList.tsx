/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconListCheck } from '@frontify/fondue-icons';
import { type CSSProperties, type ReactNode, useId } from 'react';

import {
    ANY_LIST,
    type BlockDefinition,
    type ContentModel,
    defineBlock,
    defineContent,
    definePlugin,
    PARAGRAPH,
    type RteBlockNode,
    type RteContent,
    type RteDelimiterRule,
    type RteInputRule,
    type RtePlugin,
} from '#/core';
import { translatedLabel } from '#/ui/translation';

import styles from './checkList.module.scss';

/**
 * A to-do list item with a checkbox
 */
export type CheckItemBlock<TContent extends RteBlockNode = RteBlockNode> = {
    type: 'checkItem';
    /**
     * `true` when done, `'inProgress'` once started, `false` otherwise
     * @default false
     */
    checked?: boolean | 'inProgress';
    children: TContent[];
};

export type CheckListBlock<TItem extends RteBlockNode = RteBlockNode> = {
    type: 'checkList';
    children: TItem[];
};

type CheckValue = { checked: boolean | 'inProgress' };

export type CheckListPluginOptions = {
    /**
     * Whether an item can be marked in progress. With `false`, `[~] ` does not start an in-progress item and pasted
     * in-progress items come in as not done; a stored in-progress item still loads and shows as it is.
     * @default true
     */
    inProgress?: boolean;
    /**
     * Which lists a check item can be given: `'any'` for every list, `'sameKind'` for check lists only. Another
     * kind of list stored in an item still loads and shows as stored.
     * @default 'any'
     */
    nestedLists?: 'any' | 'sameKind';
};

type NestedLists = NonNullable<CheckListPluginOptions['nestedLists']>;

/** What `checked` holds for an item that is started but not finished. */
const IN_PROGRESS = 'inProgress';

/** One state of an item, with everything that depends on it. */
type CheckState = {
    value: CheckValue['checked'];
    /** What `data-checked` holds in exported HTML, which `parse` reads back. */
    data: string;
    /** The checkbox's name in exported HTML, where it has no visible text to point at. */
    label: string;
};

const DONE: CheckState = { value: true, data: 'true', label: 'Done' };
const STARTED: CheckState = { value: IN_PROGRESS, data: IN_PROGRESS, label: 'In progress' };
const NOT_DONE: CheckState = { value: false, data: 'false', label: 'Not done' };
const CHECK_STATES = [DONE, STARTED, NOT_DONE];

/** Anything stored but `true` and `'inProgress'` is not done: a stored `"false"` is truthy, and would draw a tick. */
const stateOfValue = (checked: unknown): CheckState =>
    CHECK_STATES.find((state) => state.value === checked) ?? NOT_DONE;

const stateOfData = (data: string | undefined): CheckState =>
    CHECK_STATES.find((state) => state.data === data) ?? NOT_DONE;

/** What a stored `data-checked` reads as: an item in progress reads as not done where items cannot be in progress. */
const parsedStateOf = (data: string | undefined, inProgress: boolean): CheckState => {
    const state = stateOfData(data);
    if (state === STARTED && !inProgress) {
        return NOT_DONE;
    }
    return state;
};

/** A click finishes an item, in progress or not, and reopens a finished one. */
const afterClick = (state: CheckState): CheckState => {
    if (state === DONE) {
        return NOT_DONE;
    }
    return DONE;
};

/** `indeterminate` is a DOM property with no attribute or React prop, so it is set on the element. */
const setIndeterminate = (input: HTMLInputElement | null, indeterminate: boolean): void => {
    if (input) {
        input.indeterminate = indeterminate;
    }
};

type ReadonlyCheckItemProps = {
    value: CheckValue;
    children?: ReactNode;
    style?: CSSProperties;
};

const ReadonlyCheckItem = ({ value, children, style }: ReadonlyCheckItemProps): ReactNode => {
    const labelId = useId();
    const state = stateOfValue(value.checked);
    return (
        <li data-checked={state.data} className={styles.item} style={style}>
            <input
                ref={(input) => setIndeterminate(input, state === STARTED)}
                type="checkbox"
                checked={state === DONE}
                readOnly
                aria-readonly="true"
                aria-labelledby={labelId}
                // Not `disabled`: that greys it out, and the state is what is
                // being shown. A click just does not change it.
                onClick={(event) => event.preventDefault()}
                className={styles.checkbox}
            />
            <div id={labelId} className={styles.label}>
                {children}
            </div>
        </li>
    );
};

/** The paragraph comes first: it is what a new item is filled with. */
const checkItemContentOf = (nestedLists: NestedLists): Extract<ContentModel, { blocks: readonly string[] }> => {
    switch (nestedLists) {
        case 'any': {
            return { blocks: [PARAGRAPH, ANY_LIST] };
        }
        case 'sameKind': {
            return { blocks: [PARAGRAPH, 'checkList'], kept: [ANY_LIST] };
        }
    }
};

const checkListBlock = defineBlock({
    content: { items: 'checkItem' },
    toHtml: () => ({ tag: 'ul', attrs: { 'data-check-list': '', class: styles.checkList }, children: true }),
    parse: [{ tag: 'ul[data-check-list]' }],
});

const checkItemOf = (inProgress: boolean, nestedLists: NestedLists): BlockDefinition =>
    defineBlock<CheckValue>({
        content: checkItemContentOf(nestedLists),
        defaults: { checked: false },
        // Exported HTML cannot be interacted with, so its checkbox is a
        // disabled one, named by its state.
        toHtml: (value) => {
            const state = stateOfValue(value.checked);
            return {
                tag: 'li',
                attrs: { 'data-checked': state.data, class: styles.item },
                children: [
                    {
                        tag: 'input',
                        attrs: {
                            type: 'checkbox',
                            checked: state === DONE,
                            disabled: true,
                            'aria-label': state.label,
                            class: styles.checkbox,
                        },
                    },
                    { tag: 'div', attrs: { class: styles.label }, children: true },
                ],
            };
        },
        // Read from the attribute, not the checkbox, so it comes back as the stored value.
        parse: [
            {
                tag: 'li[data-checked]',
                value: (element) => ({ checked: parsedStateOf(element.dataset.checked, inProgress).value }),
            },
        ],
        render: { component: ReadonlyCheckItem },
    });

type CheckItemVariants = { withInProgress: BlockDefinition; withoutInProgress: BlockDefinition };

/** Built once: the registry accepts two declarations of one type only when they are the same object. */
const CHECK_ITEMS: Record<NestedLists, CheckItemVariants> = {
    any: { withInProgress: checkItemOf(true, 'any'), withoutInProgress: checkItemOf(false, 'any') },
    sameKind: { withInProgress: checkItemOf(true, 'sameKind'), withoutInProgress: checkItemOf(false, 'sameKind') },
};

/**
 * A to-do list whose items each have a checkbox
 */
export const checkListContent = ({
    inProgress = true,
    nestedLists = 'any',
}: CheckListPluginOptions = {}): RteContent => {
    const variants = CHECK_ITEMS[nestedLists];
    let checkItem = variants.withInProgress;
    if (!inProgress) {
        checkItem = variants.withoutInProgress;
    }

    return defineContent({ blocks: { checkList: checkListBlock, checkItem } });
};

type EditCheckItemProps = {
    value: CheckValue;
    setValue: (value: CheckValue) => void;
    children?: ReactNode;
};

const EditCheckItem = ({ value, setValue, children }: EditCheckItemProps): ReactNode => {
    const labelId = useId();
    const state = stateOfValue(value.checked);
    return (
        <>
            <input
                ref={(input) => setIndeterminate(input, state === STARTED)}
                type="checkbox"
                checked={state === DONE}
                contentEditable={false}
                aria-labelledby={labelId}
                // Keeps focus (and the caret) in the text, so checking an
                // item is not the editor losing focus (and firing `onBlur`).
                onMouseDown={(event) => event.preventDefault()}
                onChange={() => setValue({ checked: afterClick(state).value })}
                className={styles.checkbox}
            />
            <div id={labelId} className={styles.label}>
                {children}
            </div>
        </>
    );
};

// `[] ` and `[ ] ` both start one, the two ways a to-do is written in markdown; `[x] ` starts it done.
const CHECK_LIST_INPUT_RULES: readonly RteInputRule[] = [
    { kind: 'list', match: '[] ', list: 'checkList' },
    { kind: 'list', match: '[ ] ', list: 'checkList' },
    { kind: 'list', match: '[x] ', list: 'checkList', itemAttributes: { checked: true } },
    { kind: 'list', match: '[X] ', list: 'checkList', itemAttributes: { checked: true } },
];

const IN_PROGRESS_INPUT_RULE: RteInputRule = {
    kind: 'list',
    match: '[~] ',
    list: 'checkList',
    itemAttributes: { checked: IN_PROGRESS },
};

const inputRulesOf = (inProgress: boolean): readonly RteInputRule[] => {
    if (inProgress) {
        return [...CHECK_LIST_INPUT_RULES, IN_PROGRESS_INPUT_RULE];
    }

    return CHECK_LIST_INPUT_RULES;
};

/**
 * A to-do list with a toolbar button and `/` entry, and `[] ` while typing starts one
 */
export const checkListPlugin = ({ inProgress = true, nestedLists = 'any' }: CheckListPluginOptions = {}) =>
    definePlugin({
        id: 'check-list',
        content: checkListContent({ inProgress, nestedLists }),
        toolbarGroup: 'lists',
        toolbar: [
            {
                toggles: 'checkList',
                label: translatedLabel('RichTextEditor_todoList'),
                icon: IconListCheck,
                menu: { keywords: ['todo', 'task', 'checkbox', 'checklist'] },
                floating: 'inline',
            },
        ],
        // Only what is inside: the item keeps the `<li>` from `toHtml`.
        edit: { checkItem: EditCheckItem },
        inputRules: inputRulesOf(inProgress),
    });

/** Whether a typing rule starts an item in progress. */
const startsInProgress = (rule: RteInputRule | RteDelimiterRule): boolean =>
    'kind' in rule && rule.kind === 'list' && rule.itemAttributes?.checked === IN_PROGRESS;

/**
 * The check list plugin with `options` applied, so a host can limit a plugin it already built. What the host changed,
 * such as its toolbar or typing rules, stays; with `inProgress: false` the rule that starts an item in progress goes.
 */
export const withCheckListOptions = (
    plugin: RtePlugin,
    { inProgress = true, nestedLists = 'any' }: CheckListPluginOptions,
): RtePlugin => {
    let { inputRules } = plugin;
    if (!inProgress && inputRules !== undefined) {
        inputRules = inputRules.filter((rule) => !startsInProgress(rule));
    }

    return { ...plugin, content: checkListContent({ inProgress, nestedLists }), inputRules };
};
