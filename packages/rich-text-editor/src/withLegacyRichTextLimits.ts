/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type BlockDefinition, type ContentModel, PARAGRAPH, type RtePlugin } from '#/core';

import { REQUIRED_LIST_ITEM_LABEL } from './editor/port';
import { checkListContent } from './plugins/CheckList/CheckList';
import { readLegacyCheckItem } from './plugins/CheckList/legacyCheckItem';
import { bulletListContent } from './plugins/List/List';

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
const TEXT_STYLE = 'textStyle';

type ListItemDefinition = Exclude<BlockDefinition, { content: 'code' }>;
type LabelledListItemDefinition = ListItemDefinition & { [REQUIRED_LIST_ITEM_LABEL]: true };
type ListItemContent = Extract<ContentModel, { blocks: readonly string[] }>;

const limitedItem = (block: BlockDefinition | undefined, content: ListItemContent): ListItemDefinition => {
    if (block === undefined || block.content === 'code') {
        throw new Error('The shipped list content must declare a non-code item block');
    }

    return { ...block, content };
};

const listItem = limitedItem(bulletListContent().blocks?.listItem, {
    blocks: [PARAGRAPH, BULLET_LIST, NUMBERED_LIST],
});
const listItemWithTextStyle = limitedItem(bulletListContent().blocks?.listItem, {
    blocks: [PARAGRAPH, TEXT_STYLE, BULLET_LIST, NUMBERED_LIST],
});
const checkItemWith = (content: ListItemContent): LabelledListItemDefinition => ({
    [REQUIRED_LIST_ITEM_LABEL]: true,
    ...limitedItem(checkListContent.blocks?.checkItem, content),
    parse: [{ tag: CHECK_ITEM_SELECTOR, value: readLegacyCheckItem }],
});
const checkItem = checkItemWith({ blocks: [PARAGRAPH, CHECK_LIST] });
const checkItemWithTextStyle = checkItemWith({ blocks: [PARAGRAPH, TEXT_STYLE, CHECK_LIST] });

const limitedForLegacy = (plugin: RtePlugin, withTextStyle: boolean): RtePlugin => {
    let itemType: typeof LIST_ITEM | typeof CHECK_ITEM;
    let item: BlockDefinition;
    let originalItem: BlockDefinition | undefined;

    switch (plugin.id) {
        case CHECK_LIST_ID: {
            itemType = CHECK_ITEM;
            item = checkItem;
            if (withTextStyle) {
                item = checkItemWithTextStyle;
            }
            originalItem = checkListContent.blocks?.checkItem;
            break;
        }
        case BULLET_LIST_ID:
        case NUMBERED_LIST_ID: {
            itemType = LIST_ITEM;
            item = listItem;
            if (withTextStyle) {
                item = listItemWithTextStyle;
            }
            originalItem = bulletListContent().blocks?.listItem;
            break;
        }
        default: {
            // Plugin IDs are host-defined strings; unrelated plugins keep their identity.
            return plugin;
        }
    }

    const { content } = plugin;
    if (content?.blocks?.[itemType] === undefined || content.blocks[itemType] !== originalItem) {
        return plugin;
    }

    const limited = { ...plugin, content: { ...content, blocks: { ...content.blocks, [itemType]: item } } };
    if (itemType === CHECK_ITEM && plugin.inputRules !== undefined) {
        limited.inputRules = plugin.inputRules.filter((rule) => {
            if ('kind' in rule && rule.kind === 'list') {
                return rule.itemAttributes?.checked !== IN_PROGRESS;
            }

            return true;
        });
    }

    return limited;
};

/**
 * Fits the editor to what the legacy format holds: no nested lists beyond it and no check states it lacks. A list or
 * check item may hold a text style when a plugin in `plugins` declares one. Customized items are returned unchanged.
 * @example
 * const plugins = withLegacyRichTextLimits(defaultPlugins);
 * <RichTextEditor plugins={plugins} />;
 */
export const withLegacyRichTextLimits = (plugins: readonly RtePlugin[]): RtePlugin[] => {
    const withTextStyle = plugins.some((plugin) => plugin.content?.blocks?.[TEXT_STYLE] !== undefined);

    return plugins.map((plugin) => limitedForLegacy(plugin, withTextStyle));
};
