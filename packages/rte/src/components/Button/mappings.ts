/* (c) Copyright Frontify Ltd., all rights reserved. */

import { ButtonSize, ButtonType } from './ButtonTypes';

export const buttonIconSizeMap: Record<ButtonSize, 16 | 20 | 24> = {
    [ButtonSize.Small]: 16,
    [ButtonSize.Medium]: 20,
    [ButtonSize.Large]: 24,
};

export const buttonTypeMap: Record<ButtonType, 'button' | 'submit' | 'reset'> = {
    [ButtonType.Button]: 'button',
    [ButtonType.Submit]: 'submit',
    [ButtonType.Reset]: 'reset',
};
