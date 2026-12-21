/* (c) Copyright Frontify Ltd., all rights reserved. */

import { TextInput } from '@frontify/fondue-components';
import { type ReactNode, type Ref, useEffect, useMemo, useState } from 'react';

import { type Translate, useTranslate } from '#/ui/translation';

import { isCompositionKey } from '../../shared/helpers/keys';
import { OWN_FOCUS_LOOK } from '../../shared/helpers/ownFocusLook';
import styles from '../emoji.module.scss';
import { byCategory, searchEmojis } from '../helpers/search';
import { type EmojiItem } from '../types';

/** How long typing must pause before the count is announced, so a burst of keys is announced once. */
export const ANNOUNCE_DELAY_MS = 300;

const useSettledQuery = (query: string): string => {
    const [settled, setSettled] = useState(query);

    useEffect(() => {
        const timer = setTimeout(() => setSettled(query), ANNOUNCE_DELAY_MS);
        return () => clearTimeout(timer);
    }, [query]);

    return settled;
};

const statusOf = (translate: Translate, query: string, count: number): string => {
    if (query.trim() === '') {
        return '';
    }
    if (count === 0) {
        return translate('RichTextEditor_noResults');
    }
    return translate('RichTextEditor_results', { count: String(count) });
};

/** One emoji to click: the glyph, named for screen readers and on hover with its shortcode. */
const EmojiButton = ({ item, onPick }: { item: EmojiItem; onPick: (item: EmojiItem) => void }): ReactNode => (
    <button
        type="button"
        aria-label={item.name}
        title={item.shortcodes[0] === undefined ? item.name : `${item.name} (:${item.shortcodes[0]}:)`}
        className={styles.cell}
        onClick={() => onPick(item)}
        {...OWN_FOCUS_LOOK}
    >
        {item.emoji}
    </button>
);

/**
 * The toolbar's picker: a search field over every emoji, by section. Typing
 * narrows it to the matches, best first, and Enter picks the first of them.
 */
export const EmojiPicker = ({
    emojis,
    onPick,
    searchRef,
}: {
    emojis: readonly EmojiItem[];
    onPick: (item: EmojiItem) => void;
    /** The search field, which the flyout focuses as it opens. */
    searchRef?: Ref<HTMLInputElement>;
}): ReactNode => {
    const translate = useTranslate();
    const [query, setQuery] = useState('');
    const sections = useMemo(() => byCategory(emojis), [emojis]);
    const matches = useMemo(() => searchEmojis(emojis, query), [emojis, query]);
    const searching = query.trim() !== '';
    const settledQuery = useSettledQuery(query);
    const settledMatches = useMemo(() => searchEmojis(emojis, settledQuery), [emojis, settledQuery]);

    return (
        <div className={styles.picker}>
            <TextInput
                ref={searchRef}
                type="search"
                aria-label={translate('RichTextEditor_emojiSearch')}
                placeholder={translate('RichTextEditor_emojiSearch')}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                    if (isCompositionKey(event)) {
                        return;
                    }

                    const first = matches[0];
                    if (event.key === 'Enter' && first) {
                        event.preventDefault();
                        onPick(first);
                    }
                }}
            />
            <output className={styles.visuallyHidden}>
                {statusOf(translate, settledQuery, settledMatches.length)}
            </output>
            <div className={styles.sections}>
                {searching ? (
                    matches.length === 0 ? (
                        <div className={styles.empty}>{translate('RichTextEditor_noResults')}</div>
                    ) : (
                        <fieldset className={styles.grid}>
                            <legend className={styles.visuallyHidden}>
                                {translate('RichTextEditor_searchResults')}
                            </legend>
                            {matches.map((item) => (
                                <EmojiButton key={item.emoji} item={item} onPick={onPick} />
                            ))}
                        </fieldset>
                    )
                ) : (
                    sections.map(([category, items]) => (
                        <section key={category} aria-label={category}>
                            <div aria-hidden className={styles.sectionTitle}>
                                {category}
                            </div>
                            <div className={styles.grid}>
                                {items.map((item) => (
                                    <EmojiButton key={item.emoji} item={item} onPick={onPick} />
                                ))}
                            </div>
                        </section>
                    ))
                )}
            </div>
        </div>
    );
};
