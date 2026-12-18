/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type NodeType as PmNodeType } from 'prosemirror-model';

import { type PluginRegistry } from '#/core';
import { REQUIRED_LIST_ITEM_LABEL } from '#/editor/port';

/** Whether the node type holds code: text as written, with no marks or inline elements. `schema.ts` sets the flag. */
export const isCodeType = (nodeType: PmNodeType): boolean => nodeType.spec.code === true;

export const labelledItemList = (type: string, registry: PluginRegistry): string | null => {
    const definition = registry.blocks.get(type);
    if (
        definition === undefined ||
        !(REQUIRED_LIST_ITEM_LABEL in definition) ||
        definition[REQUIRED_LIST_ITEM_LABEL] !== true
    ) {
        return null;
    }

    for (const [list, item] of registry.itemTypeByList) {
        if (item === type) {
            return list;
        }
    }

    return null;
};
