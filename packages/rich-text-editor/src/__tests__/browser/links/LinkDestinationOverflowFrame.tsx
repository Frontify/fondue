/* (c) Copyright Frontify Ltd., all rights reserved. */

import { useState } from 'react';

import { RichTextEditor, type RteDocument } from '../../../index';
import { linkPlugin, type LinkDestination } from '../../../plugins';

const LONG_DESTINATION_HREF = `https://example.com/${'longunbrokendestination'.repeat(16)}`;
const DESTINATIONS: readonly LinkDestination[] = [
    { id: 'long', label: 'Long destination', href: LONG_DESTINATION_HREF },
    { id: 'ordinary', label: 'Ordinary destination', href: 'https://example.com/page' },
    { id: 'third', label: 'Third destination', href: 'https://example.com/third' },
    { id: 'fourth', label: 'Fourth destination', href: 'https://example.com/fourth' },
];
const INITIAL_DOCUMENT: RteDocument = {
    version: 1,
    blocks: [{ type: 'paragraph', children: [{ text: 'Select this text' }] }],
};
const searchDestinations = (): Promise<readonly LinkDestination[]> => Promise.resolve(DESTINATIONS);

export const LinkDestinationOverflowFrame = () => {
    const [document, setDocument] = useState(INITIAL_DOCUMENT);
    const plugins = [linkPlugin({ search: searchDestinations })];

    return (
        <div>
            <RichTextEditor value={document} onChange={setDocument} plugins={plugins} />
            <output aria-label="Saved destination">{JSON.stringify(document)}</output>
        </div>
    );
};
