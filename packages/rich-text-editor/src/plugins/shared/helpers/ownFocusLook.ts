/* (c) Copyright Frontify Ltd., all rights reserved. */

/**
 * Marks a native control that draws its own focus look, so a host's global focus rule skips it as it skips Fondue's
 * inputs. The value stays `'false'`: with `'true'` Fondue draws a focus ring on the parent.
 */
export const OWN_FOCUS_LOOK = { 'data-show-focus-ring': 'false' } as const;
