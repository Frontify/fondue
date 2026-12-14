/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type ReactNode } from 'react';

import { useTranslate } from '#/ui/translation';

import { mentionDisplay } from '../helpers/display';
import { type MentionHref, type MentionValue } from '../types';

import { MentionLink } from './MentionLink';

type MentionRenderedProps = {
    value: MentionValue;
    href: MentionHref | undefined;
    trigger: string;
};

/** A mention in the reading view, in the language of the editor or renderer that shows it. */
export const MentionRendered = ({ value, href, trigger }: MentionRenderedProps): ReactNode => {
    const translate = useTranslate();

    return (
        <MentionLink value={value} display={mentionDisplay(value, { href, trigger, translate })} placesCaret={false} />
    );
};
