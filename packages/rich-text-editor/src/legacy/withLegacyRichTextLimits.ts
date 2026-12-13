/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type RtePlugin } from '#/core';
import { type CheckListPluginOptions, withCheckListOptions } from '#/plugins/CheckList/CheckList';
import { withNestedLists } from '#/plugins/List/List';

const CHECK_LIST_ID = 'check-list';
const BULLET_LIST_ID = 'bullet-list';
const NUMBERED_LIST_ID = 'numbered-list';

const CHECK_LIST_LIMITS: CheckListPluginOptions = { inProgress: false, nestedLists: 'sameKind' };
const LIST_NESTED_LISTS = 'sameKind';

const limitedForLegacy = (plugin: RtePlugin): RtePlugin => {
    switch (plugin.id) {
        case CHECK_LIST_ID: {
            return withCheckListOptions(plugin, CHECK_LIST_LIMITS);
        }
        case BULLET_LIST_ID:
        case NUMBERED_LIST_ID: {
            return withNestedLists(plugin, LIST_NESTED_LISTS);
        }
        default: {
            // A plugin id is any string, not a union, so every other plugin passes through as it is.
            return plugin;
        }
    }
};

/**
 * The host's plugins, with the list plugins limited to what the legacy rich text format holds: no list inside a
 * check item that is not a check list, no check list inside a bulleted or numbered item, and no item in progress.
 * Stored content with these shapes still loads and shows as stored.
 *
 * @example
 * import { RichTextEditor, withLegacyRichTextLimits } from "@frontify/fondue-rich-text-editor";
 * const plugins = withLegacyRichTextLimits(hostPlugins);
 * <RichTextEditor plugins={plugins} />;
 */
export const withLegacyRichTextLimits = (plugins: readonly RtePlugin[]): RtePlugin[] => plugins.map(limitedForLegacy);
