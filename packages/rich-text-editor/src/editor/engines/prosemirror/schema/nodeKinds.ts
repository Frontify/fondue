/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type NodeType as PmNodeType } from 'prosemirror-model';

import { PARAGRAPH, type PluginRegistry } from '#/core';

/** Whether the node type holds code: text as written, with no marks or inline elements. `schema.ts` sets the flag. */
export const isCodeType = (nodeType: PmNodeType): boolean => nodeType.spec.code === true;

const PARAGRAPH_INDEX = 0;
const NESTED_LIST_INDEX = 1;
const LABEL_AND_LIST_LENGTH = 2;

export const attributedItemList = (type: string, registry: PluginRegistry): string | null => {
    const definition = registry.blocks.get(type);
    const content = definition?.content;
    if (typeof content !== 'object' || !('blocks' in content)) {
        return null;
    }

    const nestedList = content.blocks[NESTED_LIST_INDEX];
    if (
        content.blocks.length !== LABEL_AND_LIST_LENGTH ||
        content.blocks[PARAGRAPH_INDEX] !== PARAGRAPH ||
        nestedList === undefined ||
        registry.itemTypeByList.get(nestedList) !== type ||
        Object.keys(definition?.defaults ?? {}).length === 0
    ) {
        return null;
    }

    return nestedList;
};
