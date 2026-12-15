/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type BlockDefinition, type ContentModel, PARAGRAPH, type RtePlugin } from '#/core';

import { checkListContent } from './CheckList/CheckList';
import { readLegacyCheckItem } from './CheckList/legacyCheckItem';
import { bulletListContent } from './List/List';

const CHECK_LIST_ID = 'check-list';
const BULLET_LIST_ID = 'bullet-list';
const NUMBERED_LIST_ID = 'numbered-list';
const LIST_ITEM = 'listItem';
const CHECK_ITEM = 'checkItem';
const BULLET_LIST = 'bulletList';
const NUMBERED_LIST = 'numberedList';
const CHECK_LIST = 'checkList';
const IN_PROGRESS = 'inProgress';
const CHECK_ITEM_SELECTOR = 'li[data-checked]';

const limitedItem = (block: BlockDefinition | undefined, content: ContentModel): BlockDefinition => {
    if (block === undefined) {
        throw new Error('The shipped list content must declare its item block');
    }

    return { ...block, content };
};

const listItem = limitedItem(bulletListContent().blocks?.listItem, {
    blocks: [PARAGRAPH, BULLET_LIST, NUMBERED_LIST],
});
const checkItem: BlockDefinition = {
    ...limitedItem(checkListContent.blocks?.checkItem, { blocks: [PARAGRAPH, CHECK_LIST] }),
    parse: [{ tag: CHECK_ITEM_SELECTOR, value: readLegacyCheckItem }],
};

const limitedForLegacy = (plugin: RtePlugin): RtePlugin => {
    let itemType: typeof LIST_ITEM | typeof CHECK_ITEM;
    let item: BlockDefinition;

    switch (plugin.id) {
        case CHECK_LIST_ID: {
            itemType = CHECK_ITEM;
            item = checkItem;
            break;
        }
        case BULLET_LIST_ID:
        case NUMBERED_LIST_ID: {
            itemType = LIST_ITEM;
            item = listItem;
            break;
        }
        default: {
            // Plugin IDs are host-defined strings; unrelated plugins keep their identity.
            return plugin;
        }
    }

    const { content } = plugin;
    if (content?.blocks?.[itemType] === undefined) {
        return plugin;
    }

    const limited = { ...plugin, content: { ...content, blocks: { ...content.blocks, [itemType]: item } } };
    if (itemType === CHECK_ITEM && plugin.inputRules !== undefined) {
        limited.inputRules = plugin.inputRules.filter((rule) => {
            if (rule.kind === 'list') {
                return rule.itemAttributes?.checked !== IN_PROGRESS;
            }

            return true;
        });
    }

    return limited;
};

/**
 * Limits list editing to nesting and checkbox states the legacy format supports.
 * @example
 * const plugins = withLegacyRichTextLimits(defaultPlugins);
 * <RichTextEditor plugins={plugins} />;
 */
export const withLegacyRichTextLimits = (plugins: readonly RtePlugin[]): RtePlugin[] => plugins.map(limitedForLegacy);
