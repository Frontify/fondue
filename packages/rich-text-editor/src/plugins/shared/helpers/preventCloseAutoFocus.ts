/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type Flyout } from '@frontify/fondue-components';
import { type ComponentProps } from 'react';

/**
 * Radix focuses after a delay once a flyout or menu closes, which would override what was typed since,
 * so it is always prevented. Callers return focus to the text themselves when they end it from inside.
 */
export const PREVENT_CLOSE_AUTO_FOCUS: Pick<ComponentProps<typeof Flyout.Content>, 'onCloseAutoFocus'> = {
    onCloseAutoFocus: (event) => event.preventDefault(),
};
