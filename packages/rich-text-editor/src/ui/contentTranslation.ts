/* (c) Copyright Frontify Ltd., all rights reserved. */

import { createContext, useContext } from 'react';

import { enUSContent } from '#/locales/content/en-US';
import { type ContentStringKey, type ContentStrings } from '#/locales/types';

/** The shown string for `key`. */
export type ContentTranslate = (key: ContentStringKey) => string;

export const contentTranslatorFor =
    (strings: ContentStrings): ContentTranslate =>
    (key) =>
        strings[key];

/** English, for the code that runs with no editor or renderer around it, such as the exports. */
export const ENGLISH_CONTENT_TRANSLATE = contentTranslatorFor(enUSContent);

/** The translator of the editor or renderer around a content view; English outside one. */
export const ContentTranslationContext = createContext<ContentTranslate>(ENGLISH_CONTENT_TRANSLATE);
ContentTranslationContext.displayName = 'ContentTranslationContext';

/** The translator for the strings that rendered content shows, in the language of the editor or renderer around it. */
export const useContentTranslate = (): ContentTranslate => useContext(ContentTranslationContext);
