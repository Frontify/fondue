/* (c) Copyright Frontify Ltd., all rights reserved. */

import { IconTextFormatItalic } from '@frontify/fondue-icons';

import { defineContent, defineMark, definePlugin } from '#/core';
import { translatedLabel } from '#/ui/translation';

import { isItalicStyle, isNormalStyle, markWhen } from '../shared/helpers/declaredStyle';

/**
 * The flag this plugin sets on text nodes
 */
export type ItalicMark = {
    /**
     * Whether the text is italic. Present means on, and `true` is the only value.
     */
    italic?: true;
};

/**
 * Italic text, written as `<em>`
 */
export const italicContent = defineContent({
    marks: {
        italic: defineMark({
            tag: 'em',
            // An element with the style is italic too: how Google Docs writes it.
            parse: [
                { tag: 'em' },
                { tag: 'i' },
                { style: 'font-style', value: markWhen(isItalicStyle) },
                { style: 'font-style', clears: isNormalStyle },
            ],
            markdown: { read: [{ token: 'em_open' }], write: () => ({ open: '*', close: '*' }) },
        }),
    },
});

/**
 * Italic text with the `Mod-i` shortcut, and `*text*` or `_text_` while typing
 */
export const italicPlugin = () =>
    definePlugin({
        content: italicContent,
        toolbarGroup: 'marks',
        toolbar: [{ label: translatedLabel('RichTextEditor_italic'), icon: IconTextFormatItalic, shortcut: 'Mod-i' }],
        // `_text_` is emphasis in markdown, as `*text*` is.
        inputRules: [{ delimiter: '*', wordBounded: true }, { delimiter: '_', wordBounded: true }],
    });
