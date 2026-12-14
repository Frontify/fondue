/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type ReactNode, useMemo } from 'react';

import { type RteBlockNode } from '#/core';
import { type RendererProps, RichTextRenderer } from '#/renderer';
import { TranslationContext, translatorFor } from '#/ui/translation';

import { useEditorStrings } from './hooks/useEditorStrings';

/** The renderer, with the shipped plugins' content in the language of the `ThemeProvider`'s `locale`. */
export const TranslatedRenderer = <TBlock extends RteBlockNode = RteBlockNode>(
    props: RendererProps<TBlock>,
): ReactNode => {
    const { strings } = useEditorStrings();
    const translate = useMemo(() => translatorFor(strings), [strings]);

    return (
        <TranslationContext.Provider value={translate}>
            <RichTextRenderer {...props} />
        </TranslationContext.Provider>
    );
};
