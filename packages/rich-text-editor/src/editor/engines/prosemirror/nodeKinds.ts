/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type NodeType as PmNodeType } from 'prosemirror-model';

/** Whether the node type holds code: text as written, with no marks or inline elements. `schema.ts` sets the flag. */
export const isCodeType = (nodeType: PmNodeType): boolean => nodeType.spec.code === true;
