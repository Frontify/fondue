/* (c) Copyright Frontify Ltd., all rights reserved. */

import { definePlugin, type RtePlugin } from '#/core';
import { translatedLabel } from '#/ui/translation';

import { EmojiDraft, TRIGGER } from './components/EmojiDraft';
import { EmojiToolbarButton } from './components/EmojiToolbarButton';
import { defaultEmojis } from './helpers/emojis';
import { type EmojiItem } from './types';

export type EmojiPluginOptions = {
    /**
     * The emoji offered, in picker order. `defaultEmojis` (a curated few
     * hundred) unless given; spread it into a list of your own to add more.
     */
    emojis?: readonly EmojiItem[];
};

/**
 * Emoji inserted as plain text, from a toolbar picker or by typing `:` and a shortcode
 * (`:smi` lists matches, `:smile:` inserts it outright)
 */
export const emojiPlugin = (options: EmojiPluginOptions = {}): RtePlugin => {
    const { emojis = defaultEmojis } = options;
    return definePlugin({
        id: 'emoji',
        toolbarGroup: 'insert',
        toolbar: [
            {
                label: translatedLabel('RichTextEditor_emoji'),
                render: (props) => <EmojiToolbarButton {...props} emojis={emojis} />,
            },
        ],
        drafts: {
            emojiDraft: ({ isFocused, remove, api }) => (
                <EmojiDraft
                    emojis={emojis}
                    focused={isFocused}
                    onChoose={(item) => {
                        remove();
                        api.focus();
                        api.insertText(item.emoji);
                    }}
                    onCancel={(text) => {
                        remove();
                        api.focus();
                        api.insertText(text);
                    }}
                    onRemove={() => {
                        remove();
                        api.focus();
                    }}
                />
            ),
        },
        hotkeys: {
            // Inserts an empty draft that the `drafts` view takes over. The editor
            // fires it only at a word start, so `10:30` and `https:` stay as typed.
            [TRIGGER]: { label: 'Insert an emoji', run: (api) => api.insert('emojiDraft') },
        },
    });
};
