/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type LinkDestination } from '../../../plugins';

// Apart from the frame, because a component test cannot import plain values from the file holding the components it mounts.

export const LINK_DESTINATION: LinkDestination = {
    id: 'brand',
    label: 'Brand guidelines',
    href: 'https://example.org/brand',
};
