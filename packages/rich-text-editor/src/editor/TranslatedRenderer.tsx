/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type ReactNode, useMemo } from 'react';

import { type RteBlockNode } from '#/core';
import { type RendererProps, RichTextRenderer } from '#/renderer';
import { contentTranslatorFor, ContentTranslationContext } from '#/ui/contentTranslation';

import { useContentStrings } from './hooks/useContentStrings';

/** The renderer, with the strings its content shows in the language of the `ThemeProvider`'s `locale`. */
export const TranslatedRenderer = <TBlock extends RteBlockNode = RteBlockNode>(
    props: RendererProps<TBlock>,
): ReactNode => {
    const strings = useContentStrings();
    const translate = useMemo(() => contentTranslatorFor(strings), [strings]);

    return (
        <ContentTranslationContext.Provider value={translate}>
            <RichTextRenderer {...props} />
        </ContentTranslationContext.Provider>
    );
};
