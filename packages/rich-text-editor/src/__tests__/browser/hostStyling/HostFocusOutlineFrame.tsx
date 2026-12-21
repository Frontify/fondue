/* (c) Copyright Frontify Ltd., all rights reserved. */

// Mounted by hostFocusOutline.ct.tsx: the editor with every plugin that draws a native control of its own.

import { type ReactNode } from 'react';

import { RichTextEditor } from '../../../index';
import { emojiPlugin, fontColorPlugin, linkPlugin, mentionPlugin } from '../../../plugins';

import { LINK_DESTINATION } from './hostFocusOutlineValues';

const plugins = [
    fontColorPlugin(),
    linkPlugin({ search: () => Promise.resolve([LINK_DESTINATION]) }),
    emojiPlugin(),
    mentionPlugin({ items: [{ id: 'jane', username: 'jane', name: 'Jane Doe' }], href: ({ id }) => `#/people/${id}` }),
];

export const HostFocusOutlineFrame = (): ReactNode => <RichTextEditor plugins={plugins} />;
