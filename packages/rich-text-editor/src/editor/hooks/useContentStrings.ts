/* (c) Copyright Frontify Ltd., all rights reserved. */

import { useFondueTheme } from '@frontify/fondue-components';
import { useEffect } from 'react';

import { CONTENT_STRINGS_BY_LANG } from '#/locales/content';
import { enUSContent } from '#/locales/content/en-US';
import { type ContentStrings } from '#/locales/types';

import { warnUnknownLanguage } from '../warnings';

/** The strings of a language, or `undefined` for one the editor does not speak; no language at all reads as English. */
const contentStringsOf = (lang: string | undefined): ContentStrings | undefined => {
    if (lang === undefined) {
        return enUSContent;
    }

    return CONTENT_STRINGS_BY_LANG.get(lang);
};

/**
 * The strings that rendered content shows, in the language of the `ThemeProvider`'s `locale`.
 * A language the editor does not speak shows English, with a warning.
 */
export const useContentStrings = (): ContentStrings => {
    const { lang } = useFondueTheme().locale;
    const strings = contentStringsOf(lang);

    useEffect(() => {
        if (strings === undefined && lang !== undefined) {
            warnUnknownLanguage(lang);
        }
    }, [lang, strings]);

    if (strings === undefined) {
        return enUSContent;
    }

    return strings;
};
