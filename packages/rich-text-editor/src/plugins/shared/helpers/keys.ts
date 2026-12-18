/* (c) Copyright Frontify Ltd., all rights reserved. */

import { type KeyboardEvent } from 'react';

/**
 * The keyCode some browsers report for every key pressed during an input-method composition.
 */
const IME_KEY_CODE = 229;

export const isCompositionKey = (event: KeyboardEvent): boolean =>
    // oxlint-disable-next-line typescript/no-deprecated -- only `keyCode` reports the keydowns `isComposing` misses
    event.nativeEvent.isComposing || event.keyCode === IME_KEY_CODE;
